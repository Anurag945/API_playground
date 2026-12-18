// A Mongoose MODEL = the blueprint for documents in the "students" collection.
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true }, // our simple number id
    name: { type: String, required: true },
    age: { type: Number, required: true },
    course: { type: String, required: true },
  },
  {
    versionKey: false, // don't add the "__v" field
    toJSON: {
      // hide MongoDB's own _id when we send JSON, so the API looks clean
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.models.Student || mongoose.model("Student", studentSchema);
