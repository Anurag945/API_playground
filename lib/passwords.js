// Password hashing with Node's built-in scrypt.
// We store "scrypt$salt$hash", never the password itself, so even someone who reads
// the database can't see anyone's password.
const crypto = require("crypto");

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

function checkPassword(password, stored) {
  const [alg, saltHex, hashHex] = String(stored || "").split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const hash = crypto.scryptSync(String(password), Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  return expected.length === hash.length && crypto.timingSafeEqual(hash, expected);
}

function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 200) return "Password is too long";
  return null;
}

function validateUsername(username) {
  if (typeof username !== "string" || !/^[a-z0-9_.-]{3,30}$/.test(username)) {
    return "Username must be 3 to 30 characters: lowercase letters, numbers, dot, dash or underscore";
  }
  return null;
}

module.exports = { hashPassword, checkPassword, validatePassword, validateUsername };
