const mongoose = require("mongoose");

/* A record that a workout was performed, mirroring wellnessCompletion.
   Workouts become reusable templates; this collection is the history.

   workoutName is denormalized on purpose: a completion is a fact about
   something that happened, so deleting the template must not erase the
   record or leave it unlabelled. Same reasoning as embedding exercises
   inside a workout. */
const workoutCompletionSchema = new mongoose.Schema({
  workoutId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "workout",
    required: true,
  },
  workoutName: {
    type: String,
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  durationSeconds: {
    type: Number,
    default: null,
  },
});

module.exports = mongoose.model("workoutCompletion", workoutCompletionSchema);
