const mongoose = require("mongoose");

/* A habit the user is trying to keep. The icon is stored as a key, not
   markup or a URL: the client owns the drawing, so the art can change
   without a migration. */
const habitSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    maxlength: 60,
  },
  icon: {
    type: String,
    enum: ["water", "bedtime", "journal", "exercise", "sun", "leaf", "star"],
    default: "star",
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  order: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("habit", habitSchema);
