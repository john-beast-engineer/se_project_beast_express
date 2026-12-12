/* The fallback below is committed to a public repository, so it is a
   published password, not a default. Anything running on it can have
   tokens minted for any user id by anyone who reads this file. Treat a
   true from isUsingDefaultSecret as a live incident. */
const DEFAULT_JWT_SECRET = "dev-secret-key";

const { JWT_SECRET = DEFAULT_JWT_SECRET } = process.env;
const isUsingDefaultSecret = JWT_SECRET === DEFAULT_JWT_SECRET;

/* Overridable from the environment so the admin address does not have
   to stay published in source. The fallback keeps existing deploys
   working unchanged. */
const { ADMIN_EMAIL = "john@bethebeast.ai" } = process.env;

module.exports = { JWT_SECRET, ADMIN_EMAIL, isUsingDefaultSecret };
