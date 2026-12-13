const router = require("express").Router();
const {
  getMyThread,
  sendFromClient,
  getMyUnreadCount,
} = require("../controllers/messages");

router.get("/", getMyThread);
router.get("/unread", getMyUnreadCount);
router.post("/", sendFromClient);

module.exports = router;
