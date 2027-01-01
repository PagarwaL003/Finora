import {
  LuLayoutDashboard,
  LuArrowLeftRight,
  LuWalletMinimal,
  LuReceipt,
  LuPiggyBank,
  LuChartPie,
  LuSettings,
} from "react-icons/lu";

export const NAV_SECTIONS = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", icon: LuLayoutDashboard, path: "/dashboard" }],
  },
  {
    title: "Money",
    items: [
      { label: "Transactions", icon: LuArrowLeftRight, path: "/transactions" },
      { label: "Income", icon: LuWalletMinimal, path: "/income" },
      { label: "Expenses", icon: LuReceipt, path: "/expense" },
      { label: "Budgets", icon: LuPiggyBank, path: "/budgets" },
    ],
  },
  {
    title: "Insights",
    items: [{ label: "Reports", icon: LuChartPie, path: "/reports" }],
  },
  {
    title: "Account",
    items: [{ label: "Settings", icon: LuSettings, path: "/settings" }],
  },
];

export const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/transactions": "Transactions",
  "/income": "Income",
  "/expense": "Expenses",
  "/budgets": "Budgets",
  "/reports": "Reports",
  "/settings": "Settings",
};

export const EXPENSE_CATEGORIES = [
  { name: "Food & Dining", icon: "🍽️" },
  { name: "Groceries", icon: "🛒" },
  { name: "Rent", icon: "🏠" },
  { name: "Transport", icon: "🚗" },
  { name: "Utilities", icon: "💡" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Health", icon: "💊" },
  { name: "Education", icon: "📚" },
  { name: "Travel", icon: "✈️" },
  { name: "Bills", icon: "🧾" },
  { name: "Other", icon: "📦" },
];

export const INCOME_SOURCES = [
  { name: "Salary", icon: "💼" },
  { name: "Freelance", icon: "💻" },
  { name: "Business", icon: "🏢" },
  { name: "Investments", icon: "📈" },
  { name: "Rental", icon: "🏘️" },
  { name: "Gifts", icon: "🎁" },
  { name: "Refunds", icon: "↩️" },
  { name: "Other", icon: "💰" },
];

export const TXN_META = {
  income: { label: "Income", singular: "income", presets: INCOME_SOURCES, labelName: "Source", placeholder: "e.g. Salary" },
  expense: { label: "Expense", singular: "expense", presets: EXPENSE_CATEGORIES, labelName: "Category", placeholder: "e.g. Groceries" },
};

// Categorical chart palette (ordered for contrast between neighbours)
export const CHART_COLORS = ["#2552eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#ec4899", "#84cc16", "#64748b"];

export const INCOME_COLOR = "#10b981";
export const EXPENSE_COLOR = "#f43f5e";
