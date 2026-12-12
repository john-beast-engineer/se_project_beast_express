const router = require("express").Router();
const {
  getEntries,
  createEntry,
  deleteEntry,
} = require("../controllers/wellnessEntries");

router.get("/", getEntries);
router.post("/", createEntry);
router.delete("/:entryId", deleteEntry);

module.exports = router;
