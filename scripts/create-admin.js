// Create (or fix) an admin account from the terminal.
//   npm run create-admin
// It asks for a name, username and password. The password is hidden while you type
// and only its hash is saved in MongoDB.
const readline = require("readline");
const mongoose = require("mongoose");
const User = require("../models/User");
const { hashPassword, validatePassword, validateUsername } = require("../lib/passwords");

if (!process.env.MONGODB_URI) {
  console.log("MONGODB_URI is missing. Put it in the .env file first (see .env.example).");
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
let hidden = false;
rl._writeToOutput = (s) => {
  if (!hidden) rl.output.write(s);
  else if (s.includes("\n") || s.includes("\r")) rl.output.write("\n");
  else rl.output.write("*".repeat(s.length));
};
const ask = (q, secret = false) =>
  new Promise((resolve) => {
    hidden = false;
    rl.output.write(q);
    hidden = secret;
    rl.question("", (a) => {
      hidden = false;
      resolve(a);
    });
  });

(async () => {
  console.log("\nCreate an admin account for MERN Practice\n");
  const name = (await ask("Your name: ")).trim() || "Admin";

  let username;
  for (;;) {
    username = (await ask("Username (lowercase, e.g. anurag): ")).trim().toLowerCase();
    const err = validateUsername(username);
    if (!err) break;
    console.log("  " + err);
  }

  let password;
  for (;;) {
    password = await ask("Password (hidden): ", true);
    const err = validatePassword(password);
    if (err) { console.log("  " + err); continue; }
    const again = await ask("Password again: ", true);
    if (again === password) break;
    console.log("  The passwords don't match. Try again.");
  }

  console.log("\nConnecting to MongoDB…");
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  const existing = await User.findOne({ username });
  if (existing) {
    const yes = (await ask(`"${username}" already exists. Reset its password and make it an admin? (y/n): `)).trim().toLowerCase();
    if (yes !== "y") {
      console.log("Nothing changed.");
    } else {
      existing.passwordHash = hashPassword(password);
      existing.role = "admin";
      existing.disabled = false;
      existing.name = name;
      existing.tokenVersion = (existing.tokenVersion || 0) + 1;
      await existing.save();
      console.log(`\nDone. "${username}" is an admin with the new password.`);
    }
  } else {
    await User.create({ username, name, role: "admin", passwordHash: hashPassword(password) });
    console.log(`\nDone! Admin "${username}" created. Start the site with npm start and log in.`);
  }
  await mongoose.disconnect();
  rl.close();
})().catch(async (e) => {
  console.log("\nSomething went wrong: " + e.message);
  try { await mongoose.disconnect(); } catch { /* ignore */ }
  rl.close();
  process.exit(1);
});
