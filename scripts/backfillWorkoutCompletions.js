/* One-time backfill: create a workoutCompletion for every workout that
   is already flagged completed, so XP and history survive the move from
   the boolean to the completions collection.

   Run once, from the repo root:   node scripts/backfillWorkoutCompletions.js

   Idempotent — a workout that already has a backfilled completion is
   skipped, so running it twice does not double anyone's XP.

   Caveat worth knowing: old workouts never stored when they were
   completed, only when they were created. completedAt is therefore set
   from createdAt, which is the best evidence available. Those dates are
   approximate; every completion recorded from here on is exact. */

require("dotenv").config();
const mongoose = require("mongoose");
const Workout = require("../models/workout");
const WorkoutCompletion = require("../models/workoutCompletion");

const { MONGO_URL = "mongodb://127.0.0.1:27017/beast_db" } = process.env;

async function backfill() {
  await mongoose.connect(MONGO_URL);
  console.log("Connected.");

  const completed = await Workout.find({ completed: true });
  console.log(`Found ${completed.length} completed workout(s).`);

  let created = 0;
  let skipped = 0;

  for (const workout of completed) {
    const existing = await WorkoutCompletion.findOne({
      workoutId: workout._id,
    });

    if (existing) {
      skipped += 1;
      console.log(`  skip  ${workout.name} — already has a completion`);
      continue;
    }

    await WorkoutCompletion.create({
      workoutId: workout._id,
      workoutName: workout.name,
      owner: workout.owner,
      completedAt: workout.createdAt || new Date(),
      durationSeconds: workout.durationSeconds ?? null,
    });

    created += 1;
    console.log(`  add   ${workout.name}`);
  }

  console.log(`\nDone. ${created} created, ${skipped} skipped.`);
  await mongoose.disconnect();
}

backfill().catch(async (err) => {
  console.error("Backfill failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
