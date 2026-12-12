const { rateLimit } = require("express-rate-limit");

/* Sign-in and sign-up only, not the whole API.

   The admin address is in a public repo, so for that account the
   password is the only thing between an attacker and the ability to
   publish exercises to every user. Unlimited guesses against a known
   address is the cheapest attack there is, and the one thing that
   makes it expensive is a limit per address per window.

   The ceiling is deliberately generous. Someone mistyping their own
   password on a phone keyboard should never meet it; a script trying
   the top thousand passwords should meet it almost immediately. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many attempts. Wait a few minutes and try again.",
  },
});

module.exports = { authLimiter };
