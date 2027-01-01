const Income = require("../models/Income");
const create = require("./transactionControllerFactory");

const c = create(Income, { labelField: "source", name: "Income" });

exports.addIncome = c.add;
exports.getAllIncome = c.getAll;
exports.updateIncome = c.update;
exports.deleteIncome = c.remove;
exports.downloadIncomeExcel = c.downloadExcel;
