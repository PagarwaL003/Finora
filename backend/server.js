require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const incomeRoutes = require("./routes/incomeRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const { getImage } = require("./controllers/imageController");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

// behind a proxy (Render, etc.) so req.protocol reflects https
app.set("trust proxy", 1);
app.disable("x-powered-by");

// legacy local uploads (new images are stored in MongoDB)
const UPLOAD_DIR = path.join(__dirname, "uploads");

// middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(",").map((o) => o.trim())
      : "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Disposition"],
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => res.json({ name: "Finora API", status: "ok" }));
app.get("/api/v1/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/income", incomeRoutes);
app.use("/api/v1/expense", expenseRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/budget", budgetRoutes);
app.get("/api/v1/images/:id", getImage);

// serve uploads folder
if (fs.existsSync(UPLOAD_DIR)) app.use("/uploads", express.static(UPLOAD_DIR));

app.use(notFound);
app.use(errorHandler);

for (const key of ["MONGO_URL", "JWT_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing required environment variable ${key}`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
