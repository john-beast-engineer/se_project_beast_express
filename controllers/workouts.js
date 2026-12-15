const Workout = require("../models/workout");
const BadRequestError = require("../errors/BadRequestError");
const NotFoundError = require("../errors/NotFoundError");

const getWorkouts = (req, res, next) => {
  Workout.find({ owner: req.user._id })
    .then((workouts) => res.send(workouts))
    .catch(next);
};

const createWorkout = (req, res, next) => {
  const { name, exercises, inProgram } = req.body;

  /* Saving straight into the program is one step rather than save
     then add: the workout lands in Saved either way, and inProgram
     only decides whether it also shows up in the program. */
  Workout.create({
    name,
    exercises,
    inProgram: Boolean(inProgram),
    owner: req.user._id,
  })
    .then((workout) => res.status(201).send(workout))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid workout data"));
      }
      return next(err);
    });
};

const updateWorkout = (req, res, next) => {
  const { workoutId } = req.params;
  const { completed, exercises, durationSeconds, inProgram } = req.body;

  const update = {};
  if (completed !== undefined) update.completed = completed;
  if (exercises !== undefined) update.exercises = exercises;
  if (durationSeconds !== undefined) update.durationSeconds = durationSeconds;
  if (inProgram !== undefined) update.inProgram = Boolean(inProgram);

  Workout.findOneAndUpdate({ _id: workoutId, owner: req.user._id }, update, {
    new: true,
    runValidators: true,
  })
    .orFail(() => new NotFoundError("Workout not found"))
    .then((workout) => res.send(workout))
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid workout id"));
      }
      return next(err);
    });
};

const deleteWorkout = (req, res, next) => {
  const { workoutId } = req.params;

  Workout.findOneAndDelete({ _id: workoutId, owner: req.user._id })
    .orFail(() => new NotFoundError("Workout not found"))
    .then(() => res.send({ message: "Workout deleted" }))
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid workout id"));
      }
      return next(err);
    });
};

module.exports = { getWorkouts, createWorkout, updateWorkout, deleteWorkout };
