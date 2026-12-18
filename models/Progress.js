// What each person has completed: one document per user.
const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    done: { type: [String], default: [] }, // ids of finished activities (exercises, challenges, tasks)
    quiz: { type: [String], default: [] }, // ids of quiz questions answered correctly
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.models.Progress || mongoose.model("Progress", progressSchema);
