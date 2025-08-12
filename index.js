const express = require("express");
const mongoose = require('mongoose');
const app = express();
const dotenv = require("dotenv");
const rcRoutes = require("./routes/rcRoutes"); 
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./config/db");
//const protectedRoutes = require('./routes/protectedRoutes');


dotenv.config();
app.use(express.json());

connectDB();

app.use("/api/auth", authRoutes);
app.use("/rc", rcRoutes); 
//app.use('/api', protectedRoutes);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});