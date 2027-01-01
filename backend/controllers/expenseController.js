const Expense = require("../models/Expense");
const create = require("./transactionControllerFactory");

const c = create(Expense, { labelField: "category", name: "Expense" });

exports.addExpense = c.add;
exports.getAllExpense = c.getAll;
exports.updateExpense = c.update;
exports.deleteExpense = c.remove;
exports.downloadExpenseExcel = c.downloadExcel;
