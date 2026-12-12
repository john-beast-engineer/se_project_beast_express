const router = require("express").Router();
const {
  getHabits,
  createHabit,
  updateHabit,
  deleteHabit,
  getCheckins,
  toggleCheckin,
} = require("../controllers/habits");

router.get("/", getHabits);
router.post("/", createHabit);
router.patch("/:habitId", updateHabit);
router.delete("/:habitId", deleteHabit);

/* Check-ins live under habits rather than at their own top-level path:
   they have no meaning apart from the habit they belong to. */
router.get("/checkins/all", getCheckins);
router.post("/checkins/toggle", toggleCheckin);

module.exports = router;
