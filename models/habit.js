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
  /* Must stay in step with HABIT_ICON_KEYS on the client: a key in one
     list and not the other is a habit that silently fails to save. */
  icon: {
    type: String,
    enum: [
      "water",
      "bedtime",
      "journal",
      "exercise",
      "family",
      "wife",
      "gaming",
      "computer",
      "sun",
      "leaf",
      "star",
    ],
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
