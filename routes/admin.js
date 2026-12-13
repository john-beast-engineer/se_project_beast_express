const router = require("express").Router();
const adminOnly = require("../middlewares/admin");
const { getClients } = require("../controllers/admin");

/* Applied to the router rather than to each route, so a handler added
   later cannot ship without the check by accident. */
router.use(adminOnly);
router.get("/clients", getClients);

module.exports = router;
