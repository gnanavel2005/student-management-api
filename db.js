import mysql from "mysql2/promise";
import "dotenv/config";

const cfg = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
};
const database = process.env.DB_NAME || "student_db";

export const pool = mysql.createPool({ ...cfg, database, waitForConnections: true, connectionLimit: 10 });

// Creates the database (if allowed) and the students table on startup.
export async function initDb() {
  try {
    const c = await mysql.createConnection(cfg);
    await c.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await c.end();
  } catch { /* hosted databases may not allow CREATE DATABASE; the table step below still runs */ }
  await pool.query(`CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone CHAR(10) NOT NULL,
    course VARCHAR(80) NOT NULL,
    year VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
}
