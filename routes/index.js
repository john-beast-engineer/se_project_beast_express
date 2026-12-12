const router = require("express").Router();
const { createUser, login } = require("../controllers/users");
const auth = require("../middlewares/auth");
const userRouter = require("./users");
const workoutRouter = require("./workouts");
const wellnessRouter = require("./wellnessCompletions");
const workoutCompletionRouter = require("./workoutCompletions");
const customExerciseRouter = require("./customExercises");
const habitRouter = require("./habits");
const NotFoundError = require("../errors/NotFoundError");
const { isConfigured } = require("../utils/mailer");

/* Public on purpose, and above the auth middleware: the point is to be
   able to check a deploy from a browser address bar without a token.

   It reports only booleans and a short commit hash. No key, no address,
   no counts, nothing that is worth anything to anyone who finds it.
   commit is the SHA Render builds from, which is the fastest way to
   answer "did my last push actually ship" after an auto-deploy that
   silently stopped firing once already. */
router.get("/health", (req, res) => {
  res.send({
    ok: true,
    emailConfigured: isConfigured(),
    commit: (process.env.RENDER_GIT_COMMIT || "unknown").slice(0, 7),
    uptimeSeconds: Math.round(process.uptime()),
  });
});

router.post("/signup", createUser);
router.post("/signin", login);

router.use(auth);
router.use("/users", userRouter);
router.use("/custom-exercises", customExerciseRouter);
router.use("/workouts", workoutRouter);
router.use("/workout-completions", workoutCompletionRouter);
router.use("/wellness-completions", wellnessRouter);
router.use("/habits", habitRouter);

router.use((req, res, next) => {
  next(new NotFoundError("Requested resource not found"));
});

module.exports = router;
