const mongoose = require("mongoose");

/* An exercise the user has starred, so building the same workout again
   doesn't mean hunting through the whole catalogue each time.

   The exercise is stored as a copy rather than a reference. Saved
   exercises come from two places — the wger API and the user's own
   custom exercises — and those have no common collection to point at.
   A copy also means a starred exercise survives wger changing or
   dropping it. exerciseId is the normalized key ("wger-203",
   "custom-<id>") the client already uses everywhere. */
const savedExerciseSchema = new mongoose.Schema({
  exerciseId: {
    type: String,
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  category: { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  videoUrl: { type: String, default: null },
  description: { type: String, default: "" },
  source: { type: String, default: "wger" },
  savedAt: {
    type: Date,
    default: Date.now,
  },
});

/* One star per exercise per user, enforced here rather than in the
   controller so a double-tap can't create two. */
savedExerciseSchema.index({ owner: 1, exerciseId: 1 }, { unique: true });

module.exports = mongoose.model("savedExercise", savedExerciseSchema);
