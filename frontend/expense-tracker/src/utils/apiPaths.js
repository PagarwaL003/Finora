export const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");

export const API_PATHS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REGISTER: "/api/v1/auth/register",
    GET_USER_INFO: "/api/v1/auth/getUser",
    UPDATE_PROFILE: "/api/v1/auth/profile",
    CHANGE_PASSWORD: "/api/v1/auth/change-password",
  },
  DASHBOARD: {
    GET_DATA: "/api/v1/dashboard",
  },
  INCOME: {
    ADD_INCOME: "/api/v1/income/add",
    GET_ALL_INCOME: "/api/v1/income/get",
    UPDATE_INCOME: (id) => `/api/v1/income/${id}`,
    DELETE_INCOME: (id) => `/api/v1/income/${id}`,
    DOWNLOAD_INCOME: "/api/v1/income/downloadExcel",
  },
  EXPENSE: {
    ADD_EXPENSE: "/api/v1/expense/add",
    GET_ALL_EXPENSE: "/api/v1/expense/get",
    UPDATE_EXPENSE: (id) => `/api/v1/expense/${id}`,
    DELETE_EXPENSE: (id) => `/api/v1/expense/${id}`,
    DOWNLOAD_EXPENSE: "/api/v1/expense/downloadExcel",
  },
  BUDGET: {
    LIST: "/api/v1/budget",
    UPSERT: "/api/v1/budget",
    DELETE: (id) => `/api/v1/budget/${id}`,
  },
  IMAGE: {
    UPLOAD_IMAGE: "/api/v1/auth/upload-image",
  },
};

// Endpoint set per transaction type, so income/expense screens can share components.
export const TXN_API = {
  income: {
    list: API_PATHS.INCOME.GET_ALL_INCOME,
    add: API_PATHS.INCOME.ADD_INCOME,
    update: API_PATHS.INCOME.UPDATE_INCOME,
    remove: API_PATHS.INCOME.DELETE_INCOME,
    download: API_PATHS.INCOME.DOWNLOAD_INCOME,
    labelField: "source",
  },
  expense: {
    list: API_PATHS.EXPENSE.GET_ALL_EXPENSE,
    add: API_PATHS.EXPENSE.ADD_EXPENSE,
    update: API_PATHS.EXPENSE.UPDATE_EXPENSE,
    remove: API_PATHS.EXPENSE.DELETE_EXPENSE,
    download: API_PATHS.EXPENSE.DOWNLOAD_EXPENSE,
    labelField: "category",
  },
};
