const express = require("express");
const {
  addIncome,
  getAllIncome,
  updateIncome,
  deleteIncome,
  downloadIncomeExcel,
} = require("../controllers/incomeController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/add", addIncome);
router.get("/get", getAllIncome);
router.get("/downloadExcel", downloadIncomeExcel);
router.put("/:id", updateIncome);
router.delete("/:id", deleteIncome);

module.exports = router;
