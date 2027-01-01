const Income = require("../models/Income");
const Expense = require("../models/Expense");

const DAY = 24 * 60 * 60 * 1000;

const sumFor = (Model, match) =>
  Model.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: "$amount" } } }]).then(
    (r) => r[0]?.total || 0
  );

const validTimezone = (tz) => {
  try {
    if (!tz) return "UTC";
    Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
};

const monthlyTotals = (Model, userId, since, timezone) =>
  Model.aggregate([
    { $match: { userId, date: { $gte: since } } },
    {
      $group: {
        _id: {
          y: { $year: { date: "$date", timezone } },
          m: { $month: { date: "$date", timezone } },
        },
        total: { $sum: "$amount" },
      },
    },
  ]);

// dashboard data
exports.getDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const timezone = validTimezone(req.query.tz);
    const now = new Date();
    const since30 = new Date(now.getTime() - 30 * DAY);
    const since60 = new Date(now.getTime() - 60 * DAY);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const trendStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    // run every independent query in parallel
    const [
      totalIncome,
      totalExpense,
      last60DaysIncomeTransactions,
      last30DaysExpenseTransactions,
      recentIncome,
      recentExpense,
      incomeByMonth,
      expenseByMonth,
      expenseByCategory,
      thisMonthIncome,
      thisMonthExpense,
      prevMonthIncome,
      prevMonthExpense,
    ] = await Promise.all([
      sumFor(Income, { userId }),
      sumFor(Expense, { userId }),
      Income.find({ userId, date: { $gte: since60 } }).sort({ date: -1 }).lean(),
      Expense.find({ userId, date: { $gte: since30 } }).sort({ date: -1 }).lean(),
      Income.find({ userId }).sort({ date: -1 }).limit(5).lean(),
      Expense.find({ userId }).sort({ date: -1 }).limit(5).lean(),
      monthlyTotals(Income, userId, trendStart, timezone),
      monthlyTotals(Expense, userId, trendStart, timezone),
      Expense.aggregate([
        { $match: { userId, date: { $gte: monthStart } } },
        { $group: { _id: "$category", total: { $sum: "$amount" } } },
        { $sort: { total: -1 } },
      ]),
      sumFor(Income, { userId, date: { $gte: monthStart } }),
      sumFor(Expense, { userId, date: { $gte: monthStart } }),
      sumFor(Income, { userId, date: { $gte: prevMonthStart, $lt: monthStart } }),
      sumFor(Expense, { userId, date: { $gte: prevMonthStart, $lt: monthStart } }),
    ]);

    const sum = (list) => list.reduce((s, t) => s + t.amount, 0);

    const recentTransactions = [
      ...recentIncome.map((t) => ({ ...t, type: "income" })),
      ...recentExpense.map((t) => ({ ...t, type: "expense" })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    // fill the 6-month trend so months without activity show as 0
    const key = (y, m) => `${y}-${m}`;
    const incMap = new Map(incomeByMonth.map((r) => [key(r._id.y, r._id.m), r.total]));
    const expMap = new Map(expenseByMonth.map((r) => [key(r._id.y, r._id.m), r.total]));
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = key(d.getFullYear(), d.getMonth() + 1);
      monthlyTrend.push({
        month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        income: incMap.get(k) || 0,
        expense: expMap.get(k) || 0,
      });
    }

    res.json({
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      last30DaysExpense: {
        total: sum(last30DaysExpenseTransactions),
        transactions: last30DaysExpenseTransactions,
      },
      last60DaysIncome: {
        total: sum(last60DaysIncomeTransactions),
        transactions: last60DaysIncomeTransactions,
      },
      recentTransactions,
      monthlyTrend,
      currentMonth: {
        income: thisMonthIncome,
        expense: thisMonthExpense,
        expenseByCategory: expenseByCategory.map((c) => ({ category: c._id, total: c.total })),
      },
      previousMonth: { income: prevMonthIncome, expense: prevMonthExpense },
    });
  } catch (err) {
    next(err);
  }
};
