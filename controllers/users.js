const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { JWT_SECRET } = require("../utils/config");
const BadRequestError = require("../errors/BadRequestError");
const ConflictError = require("../errors/ConflictError");
const NotFoundError = require("../errors/NotFoundError");
const { sendEmail } = require("../utils/mailer");
const { buildWelcomeEmail } = require("../utils/emails/welcome");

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

const getCurrentUser = (req, res, next) => {
  User.findById(req.user._id)
    .orFail(() => new NotFoundError("User not found"))
    .then((user) => res.send(user))
    .catch(next);
};

module.exports = { createUser, login, getCurrentUser };
