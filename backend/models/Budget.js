const mongoose = require("mongoose");

// A monthly spending limit for one expense category.
const BudgetSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: { type: String, required: true, trim: true },
    limit: { type: Number, required: true, min: 1 },
    icon: { type: String },
  },
  { timestamps: true }
);

// one budget per category per user (case-insensitive)
BudgetSchema.index(
  { userId: 1, category: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

module.exports = mongoose.model("Budget", BudgetSchema);
