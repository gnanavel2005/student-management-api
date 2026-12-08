import express from "express";
import cors from "cors";
import { pool, initDb } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

// ---- validation (same rules as the React form) ----
function validate(b) {
  const e = {};
  const name = String(b.name ?? "").trim(), email = String(b.email ?? "").trim();
  if (!/^[A-Za-z][A-Za-z .]{2,}$/.test(name)) e.name = "Name must be at least 3 letters (letters, spaces and dots only)";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Enter a valid email address";
  if (!/^[6-9]\d{9}$/.test(String(b.phone ?? ""))) e.phone = "Enter a valid 10-digit mobile number";
  if (!String(b.course ?? "").trim()) e.course = "Course is required";
  if (!String(b.year ?? "").trim()) e.year = "Year is required";
  return { e, data: { name, email, phone: String(b.phone ?? ""), course: String(b.course ?? "").trim(), year: String(b.year ?? "").trim() } };
}
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "This email is already registered" });
    console.error(err);
    res.status(500).json({ message: "Server error" });
  });
app.get("/", (_req, res) => res.json({ message: "Student Management API is running", students: "/api/students" }));
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// READ all + SEARCH  (?search=text)
app.get("/api/students", wrap(async (req, res) => {
  const q = `%${String(req.query.search ?? "").trim()}%`;
  const [rows] = await pool.query(
    "SELECT * FROM students WHERE name LIKE ? OR email LIKE ? OR course LIKE ? ORDER BY id DESC", [q, q, q]);
  res.json(rows);
}));

// READ one
app.get("/api/students/:id", wrap(async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ message: "Student not found" });
  res.json(rows[0]);
}));

// CREATE
app.post("/api/students", wrap(async (req, res) => {
  const { e, data } = validate(req.body);
  if (Object.keys(e).length) return res.status(400).json({ message: "Validation failed", errors: e });
  const [r] = await pool.query("INSERT INTO students (name,email,phone,course,year) VALUES (?,?,?,?,?)",
    [data.name, data.email, data.phone, data.course, data.year]);
  res.status(201).json({ id: r.insertId, ...data });
}));

// UPDATE
app.put("/api/students/:id", wrap(async (req, res) => {
  const { e, data } = validate(req.body);
  if (Object.keys(e).length) return res.status(400).json({ message: "Validation failed", errors: e });
  const [r] = await pool.query("UPDATE students SET name=?,email=?,phone=?,course=?,year=? WHERE id=?",
    [data.name, data.email, data.phone, data.course, data.year, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Student not found" });
  res.json({ id: Number(req.params.id), ...data });
}));

// DELETE
app.delete("/api/students/:id", wrap(async (req, res) => {
  const [r] = await pool.query("DELETE FROM students WHERE id=?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: "Student not found" });
  res.json({ message: "Deleted" });
}));

const PORT = process.env.PORT || 5000;
initDb()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch((err) => { console.error("Database connection failed:", err.message); process.exit(1); });
