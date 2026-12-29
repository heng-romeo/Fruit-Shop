const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("Neon PostgreSQL Connected Successfully!");
});

pool.on("error", (error) => {
  console.error("Unexpected Database Error:", error.message);
});

module.exports = pool;
