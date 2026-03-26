const express = require('express');
const router = express.Router();
const Cake = require('../models/Cake');

// 1. Badhi cakes get karva mate (GET /api/cakes)
router.get('/', async (req, res) => {
  try {
    const cakes = await Cake.find();
    res.status(200).json(cakes);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
});

// 2. Navi cake add karva mate (POST /api/cakes - Admin mate)
router.post('/', async (req, res) => {
  const { name, description, price, image, category } = req.body;
  try {
    const newCake = new Cake({ name, description, price, image, category });
    const savedCake = await newCake.save();
    res.status(201).json(savedCake);
  } catch (err) {
    res.status(400).json({ message: "Error saving cake", error: err.message });
  }
});

module.exports = router;