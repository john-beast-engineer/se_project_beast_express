const mongoose = require("mongoose");

/* One tick: this habit was kept on this day.

   `date` is a plain "YYYY-MM-DD" string supplied by the client, not a
   Date. A habit day has to end at the user's midnight, not the
   server's — storing a timestamp and bucketing it server-side would
   roll the day over at 7pm for an Eastern user on a UTC box, so the
   client sends the day it is where the user is standing. */
const habitCheckinSchema = new mongoose.Schema({
  habitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "habit",
    required: true,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
  },
  date: {
    type: String,
    required: true,
    match: /^\d{4}-\d{2}-\d{2}$/,
  },
});

/* One tick per habit per day, enforced by the database rather than by
   the controller — a double-tap on a slow connection fires two
   requests, and only an index reliably settles that race. */
habitCheckinSchema.index(
  { owner: 1, habitId: 1, date: 1 },
  { unique: true },
);

module.exports = mongoose.model("habitCheckin", habitCheckinSchema);
