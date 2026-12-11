const router = require("express").Router();
const {
  getSavedExercises,
  saveExercise,
  unsaveExercise,
} = require("../controllers/savedExercises");

router.get("/", getSavedExercises);
router.post("/", saveExercise);
router.delete("/:exerciseId", unsaveExercise);

module.exports = router;
