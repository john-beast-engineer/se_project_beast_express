const mongoose = require("mongoose");

/* What someone wrote during a written wellness activity — a reframe, a
   chain analysis, an if–then plan.

   This is the most personal data in the app by a distance. Workout
   records are reps; these are someone writing down the thought they
   can't shake or walking back through a relapse. Three things follow
   from that:

   - Every query is scoped to owner, with no admin read path in the
     API. Nothing here is listed, searched or aggregated across users.
   - Entries are deletable by the person who wrote them, permanently,
     without deleting anything else.
   - The prompt label is stored alongside the answer, so an entry
     still makes sense if the activity's wording changes later. An
     answer without its question is close to useless a month on. */
const wellnessEntrySchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  activityId: {
    type: String,
    required: true,
  },
  activityName: {
    type: String,
    required: true,
  },
  answers: [
    {
      _id: false,
      promptId: { type: String, required: true },
      label: { type: String, default: "" },
      text: { type: String, default: "" },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/* Newest-first per activity is the only way these are ever read. */
wellnessEntrySchema.index({ owner: 1, activityId: 1, createdAt: -1 });

module.exports = mongoose.model("wellnessEntry", wellnessEntrySchema);
