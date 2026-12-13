const User = require("../models/user");
const Habit = require("../models/habit");
const HabitCheckin = require("../models/habitCheckin");
const WorkoutCompletion = require("../models/workoutCompletion");
const WellnessCompletion = require("../models/wellnessCompletion");
const Message = require("../models/message");
const CheckIn = require("../models/checkIn");

/* Enough history for the client to draw a month and judge a trailing
   week, with a few days of slack so a timezone difference between
   this box and the user cannot clip the edge of the window. */
const HISTORY_DAYS = 35;

function cutoffKey(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const countBy = (rows) =>
  rows.reduce((map, row) => map.set(String(row._id), row), new Map());

/* One request for the whole roster rather than one per client.

   What this deliberately does NOT return: which wellness activities
   anyone ran. The counts are here, because "has this person been
   doing the mental work" is a coaching question. Which tool they
   chose is not — that list includes urge surfing and chain analysis,
   and a name on a screen would say more about somebody's week than a
   trainer needs in order to help with it.

   Habit names are free text and are returned, because adherence is
   the thing being asked for and it is meaningless without them. */
const getClients = (req, res, next) => {
  const since = cutoffKey(HISTORY_DAYS);

  Promise.all([
    User.find({}).select("name email createdAt").sort({ createdAt: 1 }),
    WorkoutCompletion.aggregate([
      { $group: { _id: "$owner", n: { $sum: 1 }, last: { $max: "$completedAt" } } },
    ]),
    WellnessCompletion.aggregate([
      { $group: { _id: "$owner", n: { $sum: 1 }, last: { $max: "$completedAt" } } },
    ]),
    /* Grouped by habit as well as owner, because a tick on a
       required habit is worth more than one on an optional habit and
       the client cannot weight a single lump count. Habits per person
       are a handful, so this stays small. */
    HabitCheckin.aggregate([
      {
        $group: {
          _id: { owner: "$owner", habitId: "$habitId" },
          n: { $sum: 1 },
          last: { $max: "$date" },
        },
      },
    ]),
    Habit.find({}).select("name icon required timesPerWeek owner order").sort({ order: 1 }),
    HabitCheckin.find({ date: { $gte: since } }).select("habitId owner date"),
    /* Unread from the client's side only: what is waiting on a reply,
       not what the trainer has sent and nobody has opened. */
    Message.aggregate([
      { $match: { fromAdmin: false, readAt: null } },
      { $group: { _id: "$client", n: { $sum: 1 } } },
    ]),
    Message.aggregate([
      { $group: { _id: "$client", last: { $max: "$createdAt" } } },
    ]),
    /* The most recent check-in per client: how their last week
       actually felt, which is the thing a column of counts cannot
       say. */
    CheckIn.aggregate([
      { $sort: { weekStart: -1 } },
      {
        $group: {
          _id: "$owner",
          weekStart: { $first: "$weekStart" },
          energy: { $first: "$energy" },
          hunger: { $first: "$hunger" },
          sleep: { $first: "$sleep" },
          note: { $first: "$note" },
        },
      },
    ]),
  ])
    .then(([users, workouts, wellness, ticks, habits, recent, unread, lastMsg, checkIns]) => {
      const workoutBy = countBy(workouts);
      const wellnessBy = countBy(wellness);
      const unreadBy = countBy(unread);
      const lastMsgBy = countBy(lastMsg);
      const checkInBy = countBy(checkIns);

      /* Flatten the owner/habit groups into a per-owner total, a last
         date, and the per-habit counts the client needs to weight. */
      const tickBy = new Map();
      ticks.forEach((row) => {
        const key = String(row._id.owner);
        if (!tickBy.has(key)) tickBy.set(key, { n: 0, last: null, byHabit: {} });
        const entry = tickBy.get(key);
        entry.n += row.n;
        entry.byHabit[String(row._id.habitId)] = row.n;
        if (!entry.last || row.last > entry.last) entry.last = row.last;
      });

      const habitsBy = new Map();
      habits.forEach((h) => {
        const key = String(h.owner);
        if (!habitsBy.has(key)) habitsBy.set(key, []);
        habitsBy.get(key).push({
          _id: h._id,
          name: h.name,
          icon: h.icon,
          required: h.required,
          timesPerWeek: h.timesPerWeek,
        });
      });

      const checkinsBy = new Map();
      recent.forEach((c) => {
        const key = String(c.owner);
        if (!checkinsBy.has(key)) checkinsBy.set(key, []);
        checkinsBy.get(key).push({ habitId: c.habitId, date: c.date });
      });

      const clients = users.map((user) => {
        const key = String(user._id);
        const w = workoutBy.get(key);
        const wl = wellnessBy.get(key);
        const t = tickBy.get(key);

        /* Latest of anything they have done. A tick is a day string
           and the completions are timestamps, so both are reduced to
           a day before being compared. */
        const dates = [
          w?.last && new Date(w.last).toISOString().slice(0, 10),
          wl?.last && new Date(wl.last).toISOString().slice(0, 10),
          t?.last,
        ].filter(Boolean);

        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          createdAt: user.createdAt,
          workoutCount: w?.n ?? 0,
          wellnessCount: wl?.n ?? 0,
          habitTickCount: t?.n ?? 0,
          tickCountsByHabit: t?.byHabit ?? {},
          unreadFromClient: unreadBy.get(key)?.n ?? 0,
          lastMessageAt: lastMsgBy.get(key)?.last ?? null,
          lastCheckIn: checkInBy.get(key) ?? null,
          lastActiveOn: dates.length ? dates.sort().at(-1) : null,
          habits: habitsBy.get(key) ?? [],
          recentCheckins: checkinsBy.get(key) ?? [],
        };
      });

      return res.send({ clients, historyDays: HISTORY_DAYS });
    })
    .catch(next);
};

module.exports = { getClients };
