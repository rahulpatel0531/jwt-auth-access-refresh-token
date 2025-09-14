const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connect", conn.connection.name);
  } catch (error) {
    console.log("Connection error:", error);
    process.exit(1);
  }
};

module.exports = connectDB;
