const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Assignment = require("./models/Assignment");
const User = require("./models/User");

const app = express();
app.use(express.json());
app.use(express.static("public"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err.message));

// auth: token check + user role lookup
async function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("role");
    if (!user) return res.status(401).json({ error: "Please log in" });
    req.userId = user._id;
    req.role = user.role;
    next();
  } catch (err) {
    res.status(401).json({ error: "Please log in" });
  }
}

// teacherOnly: only teachers pass
function teacherOnly(req, res, next) {
  if (req.role !== "teacher") return res.status(403).json({ error: "Teachers only" });
  next();
}

app.post("/register", async (req, res) => {
  try {
    const { name, password, teacherCode } = req.body;
    const email = (req.body.email || "").trim().toLowerCase();
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    let role = "student";
    if (teacherCode) {
      if (teacherCode !== process.env.TEACHER_CODE) {
        return res.status(403).json({ error: "Wrong teacher code" });
      }
      role = "teacher";
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name, email, password: hashed, role });
    res.status(201).json({ message: "Registered" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/login", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, name: user.name, role: user.role });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// urgency logic
function getUrgency(a) {
  if (a.status === "done") return "done";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysLeft = Math.floor((new Date(a.dueDate) - today) / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) return "overdue";
  if (daysLeft <= 2) return "due-soon";
  return "on-track";
}
const withUrgency = (a) => ({ ...a.toObject(), urgency: getUrgency(a) });

// assignments: each user only touches their own
app.post("/assignments", auth, async (req, res) => {
  try {
    const { title, subject, dueDate } = req.body;
    const a = await Assignment.create({ title, subject, dueDate, user: req.userId });
    res.status(201).json(withUrgency(a));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/assignments", auth, async (req, res) => {
  const list = await Assignment.find({ user: req.userId }).sort({ dueDate: 1 });
  let result = list.map(withUrgency);
  if (req.query.urgency) result = result.filter((a) => a.urgency === req.query.urgency);
  res.json(result);
});

app.put("/assignments/:id", auth, async (req, res) => {
  try {
    const update = {};
    ["title", "subject", "dueDate", "status"].forEach((k) => {
      if (req.body[k] !== undefined) update[k] = req.body[k];
    });
    const a = await Assignment.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      update,
      { new: true, runValidators: true }
    );
    if (!a) return res.status(404).json({ error: "Not found" });
    res.json(withUrgency(a));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/assignments/:id", auth, async (req, res) => {
  try {
    const a = await Assignment.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!a) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// teacher routes: teachers only, read-only
app.get("/teacher/students", auth, teacherOnly, async (req, res) => {
  const students = await User.find({ role: { $ne: "teacher" } }).select("name email");
  const all = await Assignment.find();
  const out = students.map((s) => {
    const mine = all.filter((a) => String(a.user) === String(s._id));
    const c = { total: mine.length, overdue: 0, dueSoon: 0, onTrack: 0, done: 0 };
    mine.forEach((a) => {
      const u = getUrgency(a);
      if (u === "overdue") c.overdue++;
      else if (u === "due-soon") c.dueSoon++;
      else if (u === "done") c.done++;
      else c.onTrack++;
    });
    return { id: s._id, name: s.name, email: s.email, ...c };
  });
  res.json(out);
});

app.get("/teacher/students/:id/assignments", auth, teacherOnly, async (req, res) => {
  try {
    const list = await Assignment.find({ user: req.params.id }).sort({ dueDate: 1 });
    res.json(list.map(withUrgency));
  } catch (err) {
    res.status(400).json({ error: "Invalid student id" });
  }
});

app.listen(3000, () => {
  console.log("Server started on port 3000");
});