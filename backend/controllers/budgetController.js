const Budget = require("../models/Budget");
const { parseAmount, cleanText } = require("../utils/validate");

exports.getBudgets = async (req, res, next) => {
  try {
    const budgets = await Budget.find({ userId: req.user._id }).sort({ category: 1 }).lean();
    res.json(budgets);
  } catch (err) {
    next(err);
  }
};

// create or update the budget for a category
exports.upsertBudget = async (req, res, next) => {
  try {
    const category = cleanText(req.body?.category);
    const limit = parseAmount(req.body?.limit);
    if (!category || limit === null) {
      return res.status(400).json({ message: "Category and a positive limit are required" });
    }
    const update = { category, limit };
    if (req.body.icon !== undefined) update.icon = cleanText(req.body.icon, 500);

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, category },
      { $set: update, $setOnInsert: { userId: req.user._id } },
      { new: true, upsert: true, runValidators: true, collation: { locale: "en", strength: 2 } }
    );
    res.status(200).json(budget);
  } catch (err) {
    next(err);
  }
};

exports.deleteBudget = async (req, res, next) => {
  try {
    const doc = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ message: "Budget not found" });
    res.json({ message: "Budget deleted successfully" });
  } catch (err) {
    next(err);
  }
};
