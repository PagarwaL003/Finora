const mongoose = require("mongoose");

const IncomeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    icon: { type: String },
    source: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, maxlength: 200, default: "" },
    // pass the function (not Date.now()) so the default is evaluated per document
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

IncomeSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Income", IncomeSchema);
