/* Diagnostic: who owns the workouts and completions in the database.
   Read-only. Run from the repo root: node scripts/auditOwners.js

   Useful whenever the app shows fewer records than you expect — every
   list endpoint filters by owner, so "missing" data is usually data
   belonging to another account. */

require("dotenv").config();
const mongoose = require("mongoose");
const Workout = require("../models/workout");
const WorkoutCompletion = require("../models/workoutCompletion");
const WellnessCompletion = require("../models/wellnessCompletion");
const User = require("../models/user");

const { MONGO_URL = "mongodb://127.0.0.1:27017/beast_db" } = process.env;

async function audit() {
  await mongoose.connect(MONGO_URL);

  const users = await User.find({}, "email");
  const byId = Object.fromEntries(users.map((u) => [String(u._id), u.email]));

  const tally = async (Model, label) => {
    const docs = await Model.find({}, "owner");
    const counts = {};
    docs.forEach((d) => {
      const k = String(d.owner);
      counts[k] = (counts[k] || 0) + 1;
    });
    console.log(`\n${label} (${docs.length} total):`);
    Object.entries(counts).forEach(([id, n]) => {
      console.log(
        `  ${n.toString().padStart(3)}  ${byId[id] || "UNKNOWN USER"}  ${id}`,
      );
    });
  };

  console.log(`\nAccounts: ${users.length}`);
  users.forEach((u) => console.log(`  ${u.email}  ${u._id}`));

  await tally(Workout, "Workouts");
  await tally(WorkoutCompletion, "Workout completions");
  await tally(WellnessCompletion, "Wellness completions");

  await mongoose.disconnect();
}

audit().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
