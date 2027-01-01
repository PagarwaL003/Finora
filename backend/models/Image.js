const mongoose = require("mongoose");

// Profile photos are stored in MongoDB so they survive restarts on hosts
// with ephemeral disks (e.g. Render's free tier).
const ImageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Image", ImageSchema);
