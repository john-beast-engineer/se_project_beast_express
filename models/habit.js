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
      "car",
      "shirt",
      "money",
      "sofa",
      "mower",
      "groceries",
      "broom",
    ],
    default: "star",
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  /* Whether missing this habit should hold the user's rank.

     Off by default, and deliberately so: the user decides which of
     their habits they consider non-negotiable. Seeding the four
     defaults as required would be the app making that call for them,
     and a standard you did not set is one you resent rather than
     keep. */
  required: {
    type: Boolean,
    default: false,
  },
  /* How many days out of any seven this habit has to be kept. 7 means
     every day. One number rather than a mode plus a count, because
     "every day" and "seven times a week" are the same rule and two
     fields that can disagree is a bug waiting to happen. */
  timesPerWeek: {
    type: Number,
    min: 1,
    max: 7,
    default: 7,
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
