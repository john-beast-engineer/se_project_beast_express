const Message = require("../models/message");
const BadRequestError = require("../errors/BadRequestError");

const MAX_BODY = 4000;

function cleanBody(raw) {
  const body = typeof raw === "string" ? raw.trim() : "";
  if (!body) return null;
  return body.slice(0, MAX_BODY);
}

/* The client's own thread. The id comes from the token, so there is
   no shape of this request that reads somebody else's conversation;
   there is no client id to pass and none is accepted. */
const getMyThread = (req, res, next) =>
  Message.find({ client: req.user._id })
    .sort({ createdAt: 1 })
    .then((messages) => {
      /* Reading the thread marks the trainer's half as read. Doing it
         here rather than in a separate call means a client cannot end
         up with a badge for messages already on their screen. */
      Message.updateMany(
        { client: req.user._id, fromAdmin: true, readAt: null },
        { readAt: new Date() },
      ).catch((err) => console.error("[messages] mark read failed", err));

      return res.send(messages);
    })
    .catch(next);

const sendFromClient = (req, res, next) => {
  const body = cleanBody(req.body.body);
  if (!body) return next(new BadRequestError("Message cannot be empty"));

  return Message.create({ client: req.user._id, fromAdmin: false, body })
    .then((message) => res.status(201).send(message))
    .catch(next);
};

/* Just the number, for the badge. Cheap enough to poll. */
const getMyUnreadCount = (req, res, next) =>
  Message.countDocuments({
    client: req.user._id,
    fromAdmin: true,
    readAt: null,
  })
    .then((unread) => res.send({ unread }))
    .catch(next);

/* ---- trainer side ---- */

const getClientThread = (req, res, next) =>
  Message.find({ client: req.params.clientId })
    .sort({ createdAt: 1 })
    .then((messages) => {
      Message.updateMany(
        { client: req.params.clientId, fromAdmin: false, readAt: null },
        { readAt: new Date() },
      ).catch((err) => console.error("[messages] mark read failed", err));

      return res.send(messages);
    })
    .catch(next);

const sendFromAdmin = (req, res, next) => {
  const body = cleanBody(req.body.body);
  if (!body) return next(new BadRequestError("Message cannot be empty"));

  return Message.create({
    client: req.params.clientId,
    fromAdmin: true,
    body,
  })
    .then((message) => res.status(201).send(message))
    .catch(next);
};

module.exports = {
  getMyThread,
  sendFromClient,
  getMyUnreadCount,
  getClientThread,
  sendFromAdmin,
};
