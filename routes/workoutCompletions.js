const router = require("express").Router();
const {
  createCompletion,
  getCompletions,
  deleteCompletion,
} = require("../controllers/workoutCompletions");

router.get("/", getCompletions);
router.post("/", createCompletion);
router.delete("/:completionId", deleteCompletion);

module.exports = router;
