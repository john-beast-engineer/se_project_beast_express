const router = require("express").Router();
const { createUser, login } = require("../controllers/users");
const auth = require("../middlewares/auth");
const userRouter = require("./users");
const workoutRouter = require("./workouts");
const wellnessRouter = require("./wellnessCompletions");
const workoutCompletionRouter = require("./workoutCompletions");
const customExerciseRouter = require("./customExercises");
const habitRouter = require("./habits");
const savedExerciseRouter = require("./savedExercises");
const NotFoundError = require("../errors/NotFoundError");

router.post("/signup", createUser);
router.post("/signin", login);

router.use(auth);
router.use("/users", userRouter);
router.use("/custom-exercises", customExerciseRouter);
router.use("/workouts", workoutRouter);
router.use("/workout-completions", workoutCompletionRouter);
router.use("/wellness-completions", wellnessRouter);
router.use("/habits", habitRouter);
router.use("/saved-exercises", savedExerciseRouter);

router.use((req, res, next) => {
  next(new NotFoundError("Requested resource not found"));
});

module.exports = router;
