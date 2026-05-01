const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB
const client = new MongoClient("mongodb://127.0.0.1:27017");

let db;

// connect DB
async function connectDB() {
    await client.connect();
    db = client.db("voting_db");
    console.log("MongoDB Connected");
}
connectDB();

/* =========================
   REGISTER
========================= */
app.post("/register", async (req, res) => {
    try {
        await db.collection("users").insertOne(req.body);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

/* =========================
   LOGIN
========================= */
app.post("/login", async (req, res) => {
    try {
        const user = await db.collection("users").findOne({
            email: req.body.email,
            password: req.body.password
        });

        if (user) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

/* =========================
   VOTE STORAGE
========================= */
app.post("/vote", async (req, res) => {
    try {
        const candidate = req.body.candidate;

        await db.collection("votes").insertOne({
            candidate: candidate,
            time: new Date()
        });

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

/* =========================
   RESULTS
========================= */
app.get("/results", async (req, res) => {
    try {
        const votes = await db.collection("votes").find().toArray();

        let result = {
            A: 0,
            B: 0,
            C: 0
        };

        votes.forEach(v => {
            if (v.candidate === "A") result.A++;
            if (v.candidate === "B") result.B++;
            if (v.candidate === "C") result.C++;
        });

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* =========================
   SERVER START
========================= */
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});