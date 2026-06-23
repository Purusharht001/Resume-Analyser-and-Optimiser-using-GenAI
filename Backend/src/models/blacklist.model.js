const mongoose = require("mongoose");

const blacklistSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 2592000, // 30 days in seconds (to match JWT's 30d lifespan)
  },
});

const BlacklistModel = mongoose.model("Blacklist", blacklistSchema);

module.exports = BlacklistModel;
