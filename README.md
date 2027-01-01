# Finora Expense Tracker

Finora is a full-stack expense tracking application that helps users manage their finances by tracking income and expenses, visualizing financial data, and providing insightful dashboards. 

![Finora dashboard](docs/screenshots/dashboard-light.png)

<table>
  <tr>
    <td><img src="docs/screenshots/dashboard-dark.png" alt="Dashboard in dark mode" /></td>
    <td><img src="docs/screenshots/reports-light.png" alt="Reports page" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Dashboard · dark mode</sub></td>
    <td align="center"><sub>Reports</sub></td>
  </tr>
</table>

## Features
- Secure authentication (sign up with optional photo, login, persistent sessions)
- Dashboard: balance, monthly income/expenses with month-over-month change, savings rate, 6-month cash flow, spending by category, budget progress, daily spending
- Income & Expenses: add, edit and delete, search, filter, sort, monthly charts, breakdowns, Excel export
- Transactions: unified ledger with type/date-range filters, global search and CSV export
- Budgets: monthly limits per category with pacing, status and unbudgeted spending
- Reports: cash flow, balance trend, category breakdown, income sources, insights and monthly summary (CSV export)
- Settings: update profile and photo, change password, export data
- Light, dark and system themes (top-bar toggle and Settings → Appearance)
- Responsive UI (desktop sidebar, mobile drawer) built with Tailwind CSS v4 and Recharts

## Test account
Run `npm run seed` in `backend/` to create (or reset) a test user with about six months of sample income, expenses and budgets. The credentials are at the top of `backend/scripts/seed.js`.

## Environment
Backend `backend/.env` (see `backend/.env.example`): `PORT`, `MONGO_URL`, `JWT_SECRET`, optional `JWT_EXPIRES_IN` (default `7d`) and `CLIENT_URL` (comma-separated allowed origins).

Frontend: optional `VITE_API_URL` in `frontend/expense-tracker/.env` (default `http://localhost:8000`).

## Folder Structure

```
finora/
│
├── backend/                # Node.js/Express backend API
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers (auth, dashboard, expense, income)
│   ├── middleware/         # Custom middleware (auth, file upload)
│   ├── models/             # Mongoose models (User, Expense, Income)
│   ├── routes/             # Express route definitions
│   ├── uploads/            # Uploaded files (e.g., profile photos)
│   ├── package.json        # Backend dependencies and scripts
│   └── server.js           # Entry point for backend server
│
├── frontend/
│   └── expense-tracker/    # React frontend (Vite project)
│       ├── public/         # Static assets
│       ├── src/            # Source code
│       │   ├── assets/     # Images and static files
│       │   ├── components/ # Reusable React components
│       │   ├── context/    # React context providers
│       │   ├── hooks/      # Custom React hooks
│       │   ├── pages/      # Page components (Auth, Dashboard, etc.)
│       │   └── utils/      # Utility functions and API helpers
│       ├── package.json    # Frontend dependencies and scripts
│       └── vite.config.js  # Vite configuration
│
└── README.md               # Project documentation
```

## Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm or yarn

### Backend Setup
1. Navigate to the backend folder:
   ```sh
   cd backend
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Copy `.env.example` to `.env` and set your MongoDB URL and JWT secret.
4. Start the backend server:
   ```sh
   npm start
   ```

### Frontend Setup
1. Navigate to the frontend folder:
   ```sh
   cd frontend/expense-tracker
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Start the frontend development server:
   ```sh
   npm run dev
   ```

## Technologies Used
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT
- **Frontend:** React, Vite, Axios, Recharts, TailwindCSS

## Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

