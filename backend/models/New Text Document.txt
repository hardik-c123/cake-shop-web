const mongoose = require('mongoose');

const cakeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  price: { type: Number, required: true },
  image: { type: String, required: true }, // Image ni URL aavse
  category: { type: String, default: 'General' }
});

module.exports = mongoose.model('Cake', cakeSchema);