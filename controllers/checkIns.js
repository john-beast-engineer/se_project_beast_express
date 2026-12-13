const CheckIn = require("../models/checkIn");
const BadRequestError = require("../errors/BadRequestError");

const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;

const scale = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
};

/* Upserted rather than created. A week has one check-in, and somebody
   revisiting theirs on Thursday to correct Monday's answer is editing
   that week rather than starting another. */
const saveCheckIn = (req, res, next) => {
  const { weekStart, energy, hunger, sleep, weight, note } = req.body;

  if (!WEEK_KEY.test(String(weekStart ?? ""))) {
    return next(new BadRequestError("A valid week is required"));
  }
  const scales = { energy: scale(energy), hunger: scale(hunger), sleep: scale(sleep) };
  if (Object.values(scales).some((v) => v === null)) {
    return next(new BadRequestError("Energy, hunger and sleep are required"));
  }

  const parsedWeight = weight === null || weight === undefined || weight === ""
    ? null
    : Number(weight);
  if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight <= 0)) {
    return next(new BadRequestError("Weight must be a number"));
  }

  return CheckIn.findOneAndUpdate(
    { owner: req.user._id, weekStart },
    {
      ...scales,
      weight: parsedWeight,
      note: typeof note === "string" ? note.slice(0, 500) : "",
      owner: req.user._id,
      weekStart,
      updatedAt: new Date(),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )
    .then((checkIn) => res.send(checkIn))
    .catch((err) => {
      if (err.name === "ValidationError") {
        return next(new BadRequestError("Invalid check-in"));
      }
      return next(err);
    });
};

/* Newest first, and capped. A trend needs months, not years, and an
   uncapped read grows quietly forever. */
const getMyCheckIns = (req, res, next) =>
  CheckIn.find({ owner: req.user._id })
    .sort({ weekStart: -1 })
    .limit(26)
    .then((checkIns) => res.send(checkIns))
    .catch(next);

module.exports = { saveCheckIn, getMyCheckIns };
