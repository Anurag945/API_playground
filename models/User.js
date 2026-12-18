// People who are allowed to log in. Only an admin can create them.
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true }, // never the real password
    role: { type: String, enum: ["admin", "student"], default: "student" },
    disabled: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 }, // bump it to log the user out everywhere
    lastLoginAt: { type: Date, default: null },
    loginCount: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.models.User || mongoose.model("User", userSchema);
