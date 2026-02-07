const express = require("express");
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");
const session = require("express-session");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

/* =====================
   DATABASE
===================== */
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10
});

/* =====================
   SESSION
===================== */
app.set('trust proxy', 1);

app.use(
  session({
    secret: "intern-portal-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, 
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 // 1 hour
    }
  })
);

/* =====================
   AUTH
===================== */
app.post("/api/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Missing fields" });

  const [existing] = await pool.query(
    "SELECT id FROM users WHERE email = ?",
    [email]
  );

  if (existing.length)
    return res.status(400).json({ error: "User already exists" });

  const passwordHash = await bcrypt.hash(password, 10);

  const [result] = await pool.query(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)",
    [email, passwordHash]
  );

  res.json({ success: true });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.query(
    "SELECT * FROM users WHERE email = ?",
    [email]
  );

  if (!rows.length)
    return res.status(401).json({ error: "Invalid credentials" });

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);

  if (!valid)
    return res.status(401).json({ error: "Invalid credentials" });

  // 🔐 Store identity on server
  req.session.userId = user.id;
  req.session.email = user.email;

  res.json({ email: user.email });
});

app.get("/api/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Not logged in" });
  }
  res.json({ id: req.session.userId, email: req.session.email });
});
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

/* =====================
   AUTH MIDDLEWARE
===================== */
function requireAuth(req, res, next) {
  if (!req.session.userId)
    return res.status(401).json({ error: "Unauthorized" });
  next();
}

/* =====================
   PROJECT SUBMISSION
===================== */
app.post("/api/projects", requireAuth, async (req, res) => {
  const { title, description } = req.body;

  if (!title || !description)
    return res.status(400).json({ error: "Missing fields" });

  const [result] = await pool.query(
    "INSERT INTO projects (intern_id, title, description) VALUES (?, ?, ?)",
    [req.session.userId, title, description]
  );

  res.json({
    id: result.insertId,
    status: "Submitted"
  });
});

/* =====================
   FETCH PROJECTS
===================== */
app.get("/api/projects", requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, title, status FROM projects WHERE intern_id = ?",
    [req.session.userId]
  );

  res.json(rows);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () =>
  console.log("Server running on port ${PORT}")
);
