const SavedExercise = require("../models/savedExercise");
const BadRequestError = require("../errors/BadRequestError");
const NotFoundError = require("../errors/NotFoundError");

const getSavedExercises = (req, res, next) => {
  SavedExercise.find({ owner: req.user._id })
    .sort({ savedAt: -1 })
    .then((exercises) => res.send(exercises))
    .catch(next);
};

const saveExercise = (req, res, next) => {
  const {
    exerciseId,
    name,
    category,
    imageUrl,
    videoUrl,
    description,
    source,
  } = req.body;

  SavedExercise.create({
    exerciseId,
    name,
    category,
    imageUrl,
    videoUrl,
    description,
    source,
    owner: req.user._id,
  })
    .then((saved) => res.status(201).send(saved))
    .catch((err) => {
      /* Already starred. Starring twice is not an error from the
         user's point of view — the exercise is saved either way — so
         return the existing record rather than a 409. */
      if (err.code === 11000) {
        return SavedExercise.findOne({
          owner: req.user._id,
          exerciseId,
        }).then((existing) => res.send(existing));
      }
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid exercise data"));
      }
      return next(err);
    });
};

/* Keyed by the normalized exerciseId, not the record's _id: the client
   is holding an exercise, not a bookmark, when it un-stars one. */
const unsaveExercise = (req, res, next) => {
  const { exerciseId } = req.params;

  SavedExercise.findOneAndDelete({ exerciseId, owner: req.user._id })
    .orFail(() => new NotFoundError("Saved exercise not found"))
    .then(() => res.send({ message: "Exercise unsaved" }))
    .catch(next);
};

module.exports = { getSavedExercises, saveExercise, unsaveExercise };
