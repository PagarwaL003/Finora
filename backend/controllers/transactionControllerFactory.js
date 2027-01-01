const xlsx = require("xlsx");
const { parseAmount, parseDate, cleanText } = require("../utils/validate");

/**
 * Builds CRUD + export handlers for a transaction model.
 * Income uses `source` as its label field, Expense uses `category`.
 */
module.exports = function createTransactionController(Model, { labelField, name }) {
  const lower = name.toLowerCase();

  const buildPayload = (body, { partial = false } = {}) => {
    const errors = [];
    const payload = {};

    if (!partial || body[labelField] !== undefined) {
      const label = cleanText(body[labelField]);
      if (!label) errors.push(`${labelField} is required`);
      payload[labelField] = label;
    }
    if (!partial || body.amount !== undefined) {
      const amount = parseAmount(body.amount);
      if (amount === null) errors.push("amount must be a positive number");
      payload.amount = amount;
    }
    if (!partial || body.date !== undefined) {
      const date = parseDate(body.date);
      if (!date) errors.push("a valid date is required");
      payload.date = date;
    }
    if (body.icon !== undefined) payload.icon = cleanText(body.icon, 500);
    if (body.note !== undefined) payload.note = cleanText(body.note, 200);

    return { errors, payload };
  };

  return {
    add: async (req, res, next) => {
      try {
        const { errors, payload } = buildPayload(req.body || {});
        if (errors.length) {
          return res.status(400).json({ message: "All fields are required", errors });
        }
        const doc = await Model.create({ userId: req.user._id, ...payload });
        res.status(201).json(doc);
      } catch (err) {
        next(err);
      }
    },

    getAll: async (req, res, next) => {
      try {
        const docs = await Model.find({ userId: req.user._id }).sort({ date: -1 }).lean();
        res.json(docs);
      } catch (err) {
        next(err);
      }
    },

    update: async (req, res, next) => {
      try {
        const { errors, payload } = buildPayload(req.body || {}, { partial: true });
        if (errors.length) return res.status(400).json({ message: errors[0], errors });

        const doc = await Model.findOneAndUpdate(
          { _id: req.params.id, userId: req.user._id },
          { $set: payload },
          { new: true, runValidators: true }
        );
        if (!doc) return res.status(404).json({ message: `${name} not found` });
        res.json(doc);
      } catch (err) {
        next(err);
      }
    },

    remove: async (req, res, next) => {
      try {
        // scope the delete to the owner so users cannot delete each other's records
        const doc = await Model.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
        if (!doc) return res.status(404).json({ message: `${name} not found` });
        res.status(200).json({ message: `${name} deleted successfully` });
      } catch (err) {
        next(err);
      }
    },

    downloadExcel: async (req, res, next) => {
      try {
        const docs = await Model.find({ userId: req.user._id }).sort({ date: -1 }).lean();
        const label = labelField.charAt(0).toUpperCase() + labelField.slice(1);
        const data = docs.map((item) => ({
          [label]: item[labelField],
          Amount: item.amount,
          Date: item.date ? new Date(item.date).toISOString().slice(0, 10) : "",
          Note: item.note || "",
        }));

        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(data, { header: [label, "Amount", "Date", "Note"] });
        ws["!cols"] = [{ wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 40 }];
        xlsx.utils.book_append_sheet(wb, ws, name);

        // build in memory: writing a shared file on disk races between concurrent users
        const buffer = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader("Content-Disposition", `attachment; filename="${lower}_details.xlsx"`);
        res.send(buffer);
      } catch (err) {
        next(err);
      }
    },
  };
};
