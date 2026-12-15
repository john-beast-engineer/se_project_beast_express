const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  exercises: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  completed: {
    type: Boolean,
    default: false,
  },
  /* Whether this workout is in the user's current program. The
     program is a selection over saved workouts rather than a
     collection of its own: a workout in the program is still a saved
     workout, and taking it out of the program does not delete it. */
  inProgram: {
    type: Boolean,
    default: false,
  },
  durationSeconds: {
    type: Number,
    default: null,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("workout", workoutSchema);
