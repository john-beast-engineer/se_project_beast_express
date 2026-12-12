const Habit = require("../models/habit");
const HabitCheckin = require("../models/habitCheckin");
const BadRequestError = require("../errors/BadRequestError");
const NotFoundError = require("../errors/NotFoundError");

const DEFAULT_HABITS = [
  { name: "Drink water", icon: "water", order: 0 },
  { name: "Make bedtime", icon: "bedtime", order: 1 },
  { name: "Journal", icon: "journal", order: 2 },
  { name: "Exercise", icon: "exercise", order: 3 },
];

/* Seeds the four defaults the first time someone opens the tracker, so
   there is no empty state to stare at and no onboarding step to build.
   A user who deletes all four and comes back gets them again — the
   alternative is a flag on the user document, which is more state than
   this is worth. */
const getHabits = (req, res, next) => {
  Habit.find({ owner: req.user._id })
    .sort({ order: 1, createdAt: 1 })
    .then((habits) => {
      if (habits.length > 0) return habits;

      return Habit.insertMany(
        DEFAULT_HABITS.map((h) => ({ ...h, owner: req.user._id })),
      );
    })
    .then((habits) => res.send(habits))
    .catch(next);
};

const createHabit = (req, res, next) => {
  const { name, icon, required, timesPerWeek } = req.body;

  Habit.countDocuments({ owner: req.user._id })
    .then((count) =>
      Habit.create({
        name,
        icon,
        required: Boolean(required),
        timesPerWeek: normaliseTimesPerWeek(timesPerWeek),
        order: count,
        owner: req.user._id,
      }),
    )
    .then((habit) => res.status(201).send(habit))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid habit data"));
      }
      return next(err);
    });
};

/* Clamped rather than rejected. The field only ever comes from a
   picker with seven options, so a value outside the range is a bug on
   the way in, not a user telling us something; failing the whole save
   over it would lose the rest of their edit. */
function normaliseTimesPerWeek(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 7;
  return Math.min(7, Math.max(1, Math.round(n)));
}

/* Lets the user change what a habit demands of them without losing its
   history: the ticks belong to the habit, not to the standard it was
   held to when they were made. */
const updateHabit = (req, res, next) => {
  const { habitId } = req.params;
  const { name, icon, required, timesPerWeek } = req.body;

  const updates = {};
  if (name !== undefined) updates.name = name;
  if (icon !== undefined) updates.icon = icon;
  if (required !== undefined) updates.required = Boolean(required);
  if (timesPerWeek !== undefined) {
    updates.timesPerWeek = normaliseTimesPerWeek(timesPerWeek);
  }

  return Habit.findOneAndUpdate(
    { _id: habitId, owner: req.user._id },
    updates,
    { new: true, runValidators: true },
  )
    .orFail(() => new NotFoundError("Habit not found"))
    .then((habit) => res.send(habit))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid habit data"));
      }
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid habit id"));
      }
      return next(err);
    });
};

/* Deleting a habit takes its history with it: a tick is meaningless
   once the thing it was tracking is gone, and leaving orphans behind
   would quietly inflate future queries. */
const deleteHabit = (req, res, next) => {
  const { habitId } = req.params;

  Habit.findOneAndDelete({ _id: habitId, owner: req.user._id })
    .orFail(() => new NotFoundError("Habit not found"))
    .then(() => HabitCheckin.deleteMany({ habitId, owner: req.user._id }))
    .then(() => res.send({ message: "Habit deleted" }))
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid habit id"));
      }
      return next(err);
    });
};

/* Check-ins are fetched for a window the client names, so the tracker
   can ask for the fortnight it draws rather than every tick ever. */
const getCheckins = (req, res, next) => {
  const { from, to } = req.query;

  const query = { owner: req.user._id };
  if (from || to) {
    query.date = {};
    if (from) query.date.$gte = from;
    if (to) query.date.$lte = to;
  }

  HabitCheckin.find(query)
    .then((checkins) => res.send(checkins))
    .catch(next);
};

/* One endpoint for both directions: tapping a day that is already
   ticked clears it. The client doesn't have to know which way it's
   going, which keeps the optimistic update on the front end simple. */
const toggleCheckin = (req, res, next) => {
  const { habitId, date } = req.body;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) {
    return next(new BadRequestError("date must be YYYY-MM-DD"));
  }

  return Habit.findOne({ _id: habitId, owner: req.user._id })
    .orFail(() => new NotFoundError("Habit not found"))
    .then(() =>
      HabitCheckin.findOneAndDelete({ habitId, date, owner: req.user._id }),
    )
    .then((removed) => {
      if (removed) return res.send({ checked: false, habitId, date });

      return HabitCheckin.create({
        habitId,
        date,
        owner: req.user._id,
      }).then((created) =>
        res.status(201).send({ checked: true, habitId, date, _id: created._id }),
      );
    })
    .catch((err) => {
      if (err.name === "CastError") {
        return next(new BadRequestError("Invalid habit id"));
      }
      /* The unique index rejected a duplicate, which means two taps
         raced. The day is ticked either way, so report success. */
      if (err.code === 11000) {
        return res.send({ checked: true, habitId, date });
      }
      return next(err);
    });
};

module.exports = {
  updateHabit,
  getHabits,
  createHabit,
  deleteHabit,
  getCheckins,
  toggleCheckin,
};
