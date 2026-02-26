const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/weatherApp")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

/* ==========================
   Favorite Schema
========================== */
const favoriteSchema = new mongoose.Schema({
  cityId: Number,
  cityName: String
});

const Favorite = mongoose.model("Favorite", favoriteSchema);

/* ==========================
   FAVORITES ROUTES
========================== */

// ➕ Add favorite
app.post("/favorites", async (req, res) => {
  const { cityId, cityName } = req.body;

  try {
    const exists = await Favorite.findOne({ cityId });
    if (exists) return res.status(400).json("Already added");

    const count = await Favorite.countDocuments();
    if (count >= 5) return res.status(400).json("Max 5 cities");

    const fav = await Favorite.create({ cityId, cityName });
    res.json(fav);
  } catch (err) {
    console.log(err);
    res.status(500).json("Server error");
  }
});

// 📥 Get all favorites
app.get("/favorites", async (req, res) => {
  try {
    const favs = await Favorite.find();
    res.json(favs);
  } catch (err) {
    console.log(err);
    res.status(500).json("Server error");
  }
});

// ❌ Delete favorite
app.delete("/favorites/:cityId", async (req, res) => {
  const { cityId } = req.params;

  try {
    await Favorite.deleteOne({ cityId });
    res.json({ message: "Removed" });
  } catch (err) {
    console.log(err);
    res.status(500).json("Server error");
  }
});

/* ==========================
   START SERVER
========================== */
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});