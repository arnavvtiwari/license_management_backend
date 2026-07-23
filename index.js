const express = require('express');
const app = express();
const db = require("./src/database/models");
require('dotenv').config();
const router = require('./src/routes/index')
const cors = require('cors')
const {sequelize} = require('./src/database/models')

const PORT = process.env.PORT || 3001;

app.use(cors())
app.use(express.json());
app.use(express.urlencoded({extended:true}))

app.use('/api/v1', router);
app.get("/api/health", async (req, res) => {
  try {
    await sequelize.authenticate();

    res.status(200).json({
      status: "healthy",
      database: "connected",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
      error: err.message,
    });
  }
});

app.listen(PORT,()=>{
    console.log(`Server started on PORT:${PORT}`)
})
