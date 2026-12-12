require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const routes = require("./routes/index");
const errorHandler = require("./middlewares/error-handler");

const { PORT = 3001, MONGO_URL = "mongodb://127.0.0.1:27017/beast_db" } =
  process.env;

const { isUsingDefaultSecret } = require("./utils/config");

const app = express();

/* Render terminates TLS at its proxy, so every request arrives from
   the same address unless Express is told to read X-Forwarded-For.
   Without this the rate limiter counts the whole internet as one
   client and locks out every user at once. */
app.set("trust proxy", 1);

if (isUsingDefaultSecret) {
  console.error(
    "\n*** JWT_SECRET is not set. Tokens are being signed with the " +
      "default value committed to this public repository, which means " +
      "anyone can forge a session for any account. Set JWT_SECRET and " +
      "redeploy. ***\n",
  );
}

mongoose
  .connect(MONGO_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

app.use(cors());
app.use(express.json());

app.use("/", routes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
