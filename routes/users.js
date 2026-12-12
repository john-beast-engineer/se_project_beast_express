const router = require("express").Router();
const { getCurrentUser, deleteCurrentUser } = require("../controllers/users");

router.get("/me", getCurrentUser);
router.delete("/me", deleteCurrentUser);

module.exports = router;
