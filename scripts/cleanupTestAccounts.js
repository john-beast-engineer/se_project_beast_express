/* Removes test accounts and everything they own: workouts, workout and
   wellness completions, and custom exercises.

   DRY RUN BY DEFAULT. It prints what it would delete and changes
   nothing. Add --delete to actually do it:

     node scripts/cleanupTestAccounts.js            # report only
     node scripts/cleanupTestAccounts.js --delete   # really delete

   Deletions are permanent — Atlas has no undo for this. Read the dry
   run before you pass --delete.

   KEEP_EMAILS is a safety floor, not the selection: an account is only
   touched if it is named in DELETE_EMAILS below, so a typo there
   deletes nothing rather than the wrong thing. */

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/user");
const Workout = require("../models/workout");
const WorkoutCompletion = require("../models/workoutCompletion");
const WellnessCompletion = require("../models/wellnessCompletion");
const CustomExercise = require("../models/customExercise");

const { MONGO_URL = "mongodb://127.0.0.1:27017/beast_db" } = process.env;

/* Edit this list to change what gets removed. */
const DELETE_EMAILS = [
  "cicle@ice.com",
  "jack-new2@mail.ru",
  "john@john.com",
  "jessuca@jessica.com",
];

/* Never removed, whatever else is listed above. */
const KEEP_EMAILS = ["john@bethebeast.ai"];

const COMMIT = process.argv.includes("--delete");

async function cleanup() {
  await mongoose.connect(MONGO_URL);

  const targets = DELETE_EMAILS.filter((e) => !KEEP_EMAILS.includes(e));
  const users = await User.find({ email: { $in: targets } }, "email");

  if (users.length === 0) {
    console.log("No matching accounts found. Nothing to do.");
    return mongoose.disconnect();
  }

  const ids = users.map((u) => u._id);
  const owned = { owner: { $in: ids } };

  console.log(
    COMMIT ? "\n=== DELETING ===" : "\n=== DRY RUN — nothing will change ===",
  );
  console.log(`\nAccounts matched (${users.length}):`);
  users.forEach((u) => console.log(`  ${u.email}  ${u._id}`));

  /* Global exercises are shared with every user, so one owned by a test
     account would still be visible to the real account. Those are left
     alone and reported rather than silently removed. */
  const globals = await CustomExercise.find(
    { ...owned, isGlobal: true },
    "name",
  );

  const counts = {
    workouts: await Workout.countDocuments(owned),
    workoutCompletions: await WorkoutCompletion.countDocuments(owned),
    wellnessCompletions: await WellnessCompletion.countDocuments(owned),
    customExercises: await CustomExercise.countDocuments({
      ...owned,
      isGlobal: { $ne: true },
    }),
  };

  console.log("\nWould remove:");
  Object.entries(counts).forEach(([k, n]) =>
    console.log(`  ${n.toString().padStart(4)}  ${k}`),
  );
  console.log(`  ${users.length.toString().padStart(4)}  users`);

  if (globals.length > 0) {
    console.log(
      `\nKeeping ${globals.length} global exercise(s) owned by these accounts,`,
    );
    console.log("since globals are shared and still visible to you:");
    globals.forEach((g) => console.log(`  ${g.name}`));
  }

  if (!COMMIT) {
    console.log("\nDry run complete. Re-run with --delete to apply.\n");
    return mongoose.disconnect();
  }

  await Workout.deleteMany(owned);
  await WorkoutCompletion.deleteMany(owned);
  await WellnessCompletion.deleteMany(owned);
  await CustomExercise.deleteMany({ ...owned, isGlobal: { $ne: true } });
  await User.deleteMany({ _id: { $in: ids } });

  console.log("\nDone.\n");
  return mongoose.disconnect();
}

cleanup().catch(async (err) => {
  console.error("Cleanup failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
