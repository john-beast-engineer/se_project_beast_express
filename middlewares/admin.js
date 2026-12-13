const User = require("../models/user");
const { ADMIN_EMAIL } = require("../utils/config");
const ForbiddenError = require("../errors/ForbiddenError");
const NotFoundError = require("../errors/NotFoundError");

/* Admin is still "is this the one address in config", which is what
   the rest of the app already uses. It is checked here rather than
   inside each handler so that adding an admin route cannot
   accidentally ship without the check.

   The address is read from the database by id, never from anything
   the request carries: a token proves who you are, and the question
   of whether that person is the admin is answered by the user
   document, not by a claim in the token. When this becomes a role on
   the user, only this file changes. */
module.exports = (req, res, next) => {
  User.findById(req.user._id)
    .orFail(() => new NotFoundError("User not found"))
    .then((user) => {
      if (user.email !== ADMIN_EMAIL) {
        return next(new ForbiddenError("Admins only"));
      }
      req.adminUser = user;
      return next();
    })
    .catch(next);
};
