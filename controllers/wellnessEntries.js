const WellnessEntry = require("../models/wellnessEntry");
const BadRequestError = require("../errors/BadRequestError");
const NotFoundError = require("../errors/NotFoundError");

/* Every handler filters on req.user._id. There is deliberately no
   route that reads another user's entries, and no listing endpoint
   that isn't owner-scoped — see the note on the model. */

const getEntries = (req, res, next) => {
  const { activityId } = req.query;

  const query = { owner: req.user._id };
  if (activityId) query.activityId = activityId;

  WellnessEntry.find(query)
    .sort({ createdAt: -1 })
    .limit(50)
    .then((entries) => res.send(entries))
    .catch(next);
};

const createEntry = (req, res, next) => {
  const { activityId, activityName, answers } = req.body;

  /* An entry where every box was left blank is not worth keeping —
     it's the user backing out, not writing nothing on purpose. */
  const hasContent =
    Array.isArray(answers) && answers.some((a) => (a.text || "").trim());

  if (!hasContent) {
    return next(new BadRequestError("Nothing written to save"));
  }

  return WellnessEntry.create({
    activityId,
    activityName,
    answers: answers.map((a) => ({
      promptId: a.promptId,
      label: a.label,
      text: a.text,
    })),
    owner: req.user._id,
  })
    .then((entry) => res.status(201).send(entry))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid entry data"));
      }
      return next(err);
    });
};

const deleteEntry = (req, res, next) => {
  const { entryId } = req.params;

  WellnessEntry.findOneAndDelete({ _id: entryId, owner: req.user._id })
    .orFail(() => new NotFoundError("Entry not found"))
    .then(() => res.send({ message: "Entry deleted" }))
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid entry id"));
      }
      return next(err);
    });
};

module.exports = { getEntries, createEntry, deleteEntry };
