const router = require("express").Router();
const { createUser, login } = require("../controllers/users");
const auth = require("../middlewares/auth");
const userRouter = require("./users");
const workoutRouter = require("./workouts");
const wellnessRouter = require("./wellnessCompletions");
const workoutCompletionRouter = require("./workoutCompletions");
const customExerciseRouter = require("./customExercises");
const habitRouter = require("./habits");
const adminRouter = require("./admin");
const messageRouter = require("./messages");
const checkInRouter = require("./checkIns");
const NotFoundError = require("../errors/NotFoundError");
const { isConfigured, getLastSend } = require("../utils/mailer");
const { isUsingDefaultSecret } = require("../utils/config");
const { authLimiter } = require("../middlewares/rate-limit");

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
    /* true means JWT_SECRET is unset and the service is signing tokens
       with the value published in this repo. Reported because the
       failure is completely silent otherwise: everything works, and
       anyone can forge a session for any account. */
    authSecretIsDefault: isUsingDefaultSecret,
    /* Outcome of the most recent send attempt since this instance
       started. "none" means nothing has tried yet, which on a free
       instance usually just means it restarted after the last signup. */
    lastEmail: getLastSend(),
    commit: (process.env.RENDER_GIT_COMMIT || "unknown").slice(0, 7),
    uptimeSeconds: Math.round(process.uptime()),
  });
});

router.post("/signup", authLimiter, createUser);
router.post("/signin", authLimiter, login);

router.use(auth);
router.use("/users", userRouter);
router.use("/custom-exercises", customExerciseRouter);
router.use("/workouts", workoutRouter);
router.use("/workout-completions", workoutCompletionRouter);
router.use("/wellness-completions", wellnessRouter);
router.use("/habits", habitRouter);
router.use("/messages", messageRouter);
router.use("/check-ins", checkInRouter);
router.use("/admin", adminRouter);

router.use((req, res, next) => {
  next(new NotFoundError("Requested resource not found"));
});

module.exports = router;
