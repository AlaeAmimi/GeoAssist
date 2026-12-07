const mongoose = require('mongoose');

const secteurSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  libelle: { type: String, required: true, trim: true },
  actif: { type: Boolean, default: true },
});

module.exports = mongoose.model('Secteur', secteurSchema);