/**
 * Creates (or resets) a test account with ~6 months of sample data.
 *
 *   npm run seed
 *
 * Test credentials (override with SEED_EMAIL / SEED_PASSWORD):
 *   email:    test@finora.test
 *   password: FinoraTest@123
 *
 * Running it again deletes the test user's existing data and recreates it.
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const User = require("../models/User");
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const Budget = require("../models/Budget");

const EMAIL = (process.env.SEED_EMAIL || "test@finora.test").toLowerCase();
const PASSWORD = process.env.SEED_PASSWORD || "FinoraTest@123";

// deterministic pseudo-random so the data looks the same on every run
let seed = 42;
const rand = (min, max) => {
  seed = (seed * 16807) % 2147483647;
  return Math.round(min + ((seed - 1) / 2147483646) * (max - min));
};

const dayOf = (monthsAgo, day) => {
  const now = new Date();
  // in the current month, clamp to today so nothing is future-dated
  const safeDay = monthsAgo === 0 ? Math.min(day, now.getDate()) : day;
  return new Date(now.getFullYear(), now.getMonth() - monthsAgo, safeDay, Math.min(12, now.getHours()));
};

async function main() {
  await mongoose.connect(process.env.MONGO_URL);

  const existing = await User.findOne({ email: EMAIL });
  if (existing) {
    await Promise.all([
      Income.deleteMany({ userId: existing._id }),
      Expense.deleteMany({ userId: existing._id }),
      Budget.deleteMany({ userId: existing._id }),
      User.deleteOne({ _id: existing._id }),
    ]);
  }

  const user = await User.create({ fullName: "Test User", email: EMAIL, password: PASSWORD });
  const userId = user._id;

  const income = [];
  const expense = [];
  const push = (list, monthsAgo, day, doc) => {
    list.push({ userId, date: dayOf(monthsAgo, day), ...doc });
  };

  for (let m = 5; m >= 0; m--) {
    const current = m === 0;
    push(income, m, 1, { source: "Salary", amount: 92000, icon: "💼", note: "Monthly salary" });
    if (!current) push(income, m, rand(10, 20), { source: "Freelance", amount: rand(8000, 24000), icon: "💻", note: "Client project" });
    if (m % 2 === 0) push(income, m, rand(5, 25), { source: "Investments", amount: rand(2000, 6000), icon: "📈", note: "Dividends" });

    push(expense, m, 3, { category: "Rent", amount: 24000, icon: "🏠" });
    push(expense, m, rand(4, 8), { category: "Groceries", amount: rand(2500, 4000), icon: "🛒" });
    if (!current) push(expense, m, rand(15, 22), { category: "Groceries", amount: rand(2500, 4500), icon: "🛒" });
    push(expense, m, rand(6, 12), { category: "Food & Dining", amount: rand(1200, 3500), icon: "🍽️", note: "Dinner out" });
    if (!current) push(expense, m, rand(20, 27), { category: "Food & Dining", amount: rand(800, 2500), icon: "🍽️" });
    push(expense, m, rand(2, 26), { category: "Transport", amount: rand(1500, 3500), icon: "🚗", note: "Fuel & cabs" });
    push(expense, m, rand(10, 15), { category: "Utilities", amount: rand(2200, 3800), icon: "💡", note: "Electricity & internet" });
    if (!current) push(expense, m, rand(12, 28), { category: "Shopping", amount: rand(2000, 9000), icon: "🛍️" });
    push(expense, m, rand(8, 28), { category: "Entertainment", amount: rand(600, 2500), icon: "🎬" });
    if (m % 3 === 1) push(expense, m, rand(5, 25), { category: "Health", amount: rand(1000, 4000), icon: "💊" });
    if (m === 2) push(expense, m, 18, { category: "Travel", amount: 18500, icon: "✈️", note: "Weekend trip" });
  }

  await Income.insertMany(income);
  await Expense.insertMany(expense);
  await Budget.insertMany([
    { userId, category: "Groceries", limit: 8000, icon: "🛒" },
    { userId, category: "Food & Dining", limit: 5000, icon: "🍽️" },
    { userId, category: "Shopping", limit: 6000, icon: "🛍️" },
    { userId, category: "Entertainment", limit: 2000, icon: "🎬" },
    { userId, category: "Transport", limit: 3500, icon: "🚗" },
  ]);

  console.log(`Seeded ${EMAIL}: ${income.length} income, ${expense.length} expenses, 5 budgets`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed failed:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
