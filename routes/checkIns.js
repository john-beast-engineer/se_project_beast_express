const router = require("express").Router();
const { saveCheckIn, getMyCheckIns } = require("../controllers/checkIns");

router.get("/", getMyCheckIns);
router.put("/", saveCheckIn);

module.exports = router;
