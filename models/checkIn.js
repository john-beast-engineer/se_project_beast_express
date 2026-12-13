const mongoose = require("mongoose");

/* One check-in per person per week.

   weekStart is a local day string for the Monday of that week, not a
   timestamp, for the same reason habit check-ins are day strings: a
   week has to mean the week where the user is standing, and a Date
   converted through UTC puts Sunday evening in the wrong one.

   The three scales are the soft data: how the week felt, which is
   the part a habit tick cannot carry and the part the coaching
   material treats as mattering as much as the numbers. */
const checkInSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
    index: true,
  },
  weekStart: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/,
  },
  energy: { type: Number, required: true, min: 1, max: 5 },
  hunger: { type: Number, required: true, min: 1, max: 5 },
  sleep: { type: Number, required: true, min: 1, max: 5 },

  /* Optional, and deliberately so. Somebody who should not be
     watching a number every week must be able to use the rest of
     this without one. */
  weight: { type: Number, min: 0, max: 1500, default: null },

  /* One line, optional. "What got in the way" is the question a
     coach actually acts on, but nobody should be blocked from
     finishing a check-in because they could not phrase it. */
  note: { type: String, maxlength: 500, trim: true, default: "" },

  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

/* One per week, enforced by the database rather than by a check in
   the controller: two taps on a slow connection would otherwise race
   past any read-then-write. */
checkInSchema.index({ owner: 1, weekStart: 1 }, { unique: true });

module.exports = mongoose.model("checkIn", checkInSchema);
