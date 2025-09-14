require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const cors = require('cors');
const authRoutes = require("./routes/authRoutes");
const app = express();

// Connect DB
connectDB();

app.use(cors({ origin: "http://localhost:5173", credentials: true }))
app.use(express.json()); // for parsing application/json
app.use(cookieParser()); // cookie parser middleware

// Load rouets
app.use("/api", authRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
