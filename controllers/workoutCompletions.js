const WorkoutCompletion = require("../models/workoutCompletion");
const Workout = require("../models/workout");
const BadRequestError = require("../errors/BadRequestError");
const NotFoundError = require("../errors/NotFoundError");

/* The workout is looked up rather than trusting a name from the client,
   so a completion can only ever point at a workout the caller owns. */
const createCompletion = (req, res, next) => {
  const { workoutId, durationSeconds } = req.body;

  Workout.findOne({ _id: workoutId, owner: req.user._id })
    .orFail(() => new NotFoundError("Workout not found"))
    .then((workout) =>
      WorkoutCompletion.create({
        workoutId: workout._id,
        workoutName: workout.name,
        exercises: workout.exercises,
        durationSeconds,
        owner: req.user._id,
      }),
    )
    .then((completion) => res.status(201).send(completion))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid completion data"));
      }
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid workout id"));
      }
      return next(err);
    });
};

const getCompletions = (req, res, next) => {
  WorkoutCompletion.find({ owner: req.user._id })
    .sort({ completedAt: -1 })
    .then((completions) => res.send(completions))
    .catch(next);
};

const deleteCompletion = (req, res, next) => {
  const { completionId } = req.params;

  WorkoutCompletion.findOneAndDelete({
    _id: completionId,
    owner: req.user._id,
  })
    .orFail(() => new NotFoundError("Completion not found"))
    .then(() => res.send({ message: "Completion deleted" }))
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid completion id"));
      }
      return next(err);
    });
};

module.exports = { createCompletion, getCompletions, deleteCompletion };
