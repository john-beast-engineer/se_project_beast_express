const mongoose = require("mongoose");

/* One thread per client, always with the trainer.

   The thread is identified by the client rather than by a pair of
   user ids, and who wrote a given line is a boolean. That is honest
   about the app as it stands: there is one trainer, and every
   conversation has them on one side of it. A sender id would imply a
   generality that does not exist and would quietly break the day the
   admin address changes, since admin here is an email match rather
   than a role on the user.

   If this ever becomes more than one trainer, this is the migration:
   fromAdmin becomes a sender reference. Worth knowing before that
   day rather than after it. */
const messageSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true,
    index: true,
  },
  fromAdmin: {
    type: Boolean,
    required: true,
  },
  body: {
    type: String,
    required: true,
    maxlength: 4000,
    trim: true,
  },
  /* Set when the other party has seen it. Null means unread, which is
     what the badge counts. */
  readAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

/* Threads are always read newest-last for one client, and unread
   counts filter on readAt. */
messageSchema.index({ client: 1, createdAt: 1 });

module.exports = mongoose.model("message", messageSchema);
