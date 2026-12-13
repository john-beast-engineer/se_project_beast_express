const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { JWT_SECRET, ADMIN_EMAIL } = require("../utils/config");
const BadRequestError = require("../errors/BadRequestError");
const ConflictError = require("../errors/ConflictError");
const NotFoundError = require("../errors/NotFoundError");
const { sendEmail } = require("../utils/mailer");
const { buildWelcomeEmail } = require("../utils/emails/welcome");
const Workout = require("../models/workout");
const WorkoutCompletion = require("../models/workoutCompletion");
const WellnessCompletion = require("../models/wellnessCompletion");
const Habit = require("../models/habit");
const HabitCheckin = require("../models/habitCheckin");
const CustomExercise = require("../models/customExercise");

const createUser = (req, res, next) => {
  const { name, email, password } = req.body;

  return bcrypt
    .hash(password, 10)
    .then((hash) => User.create({ name, email, password: hash }))
    .then((user) => {
      res.status(201).send({
        name: user.name,
        email: user.email,
        _id: user._id,
      });

      /* Deliberately after the response and deliberately not awaited.
         The account is what the person is waiting on; the welcome note
         is not worth a second of their time at the form, let alone a
         failed signup if the mail provider is slow or down. sendEmail
         never rejects, so there is nothing here that can become an
         unhandled rejection. */
      const { subject, html, text } = buildWelcomeEmail(user.name);
      sendEmail({ to: user.email, subject, html, text }).then((result) => {
        if (!result.sent && result.reason !== "unconfigured") {
          console.warn(
            `[signup] welcome email not delivered to ${user.email}: ${result.reason}`,
          );
        }
      });
    })
    .catch((err) => {
      if (err.code === 11000) {
        return next(new ConflictError("Email already in use"));
      }
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid data passed to create user"));
      }
      return next(err);
    });
};

const login = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new BadRequestError("Email and password are required"));
  }

  return User.findUserByCredentials(email, password)
    .then((user) => {
      const token = jwt.sign({ _id: user._id }, JWT_SECRET, {
        expiresIn: "7d",
      });
      res.send({ token });
    })
    .catch(next);
};

/* isAdmin rides along so the client knows whether to offer the admin
   view at all. It is derived here, never stored and never sent by the
   client: the UI uses it to decide what to show, and the server
   decides what to serve. */
const getCurrentUser = (req, res, next) => {
  User.findById(req.user._id)
    .orFail(() => new NotFoundError("User not found"))
    .then((user) =>
      res.send({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.email === ADMIN_EMAIL,
      }),
    )
    .catch(next);
};

/* Deletes the signed-in account and everything it owns.

   The id comes from req.user._id, which the auth middleware read out
   of a verified token. It is never taken from the URL or the body, so
   there is no shape of this request that deletes somebody else.

   Children go first and the user last. If a deleteMany fails partway
   the account still exists and the request can simply be retried;
   deleting the user first would strand every remaining record with no
   key left to find it by. */
const deleteCurrentUser = (req, res, next) => {
  const owner = req.user._id;

  return Promise.all([
    Workout.deleteMany({ owner }),
    WorkoutCompletion.deleteMany({ owner }),
    WellnessCompletion.deleteMany({ owner }),
    Habit.deleteMany({ owner }),
    HabitCheckin.deleteMany({ owner }),
    CustomExercise.deleteMany({ owner }),
  ])
    .then((results) => {
      const removed = results.reduce((sum, r) => sum + (r.deletedCount || 0), 0);
      return User.findByIdAndDelete(owner)
        .orFail(() => new NotFoundError("User not found"))
        .then(() => removed);
    })
    .then((removed) => {
      console.log(`[account] deleted ${owner} and ${removed} owned records`);
      res.send({ message: "Account deleted." });
    })
    .catch(next);
};

module.exports = { createUser, login, getCurrentUser, deleteCurrentUser };
