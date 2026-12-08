const mongoose = require('mongoose');

const polygonSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Polygon'], required: true, default: 'Polygon' },
    coordinates: { type: [[[Number]]], required: true }, // [[ [lng, lat], ... ]]
  },
  { _id: false }
);

const secteurSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  libelle: { type: String, required: true, trim: true },
  actif: { type: Boolean, default: true },
  zone: { type: polygonSchema, required: true },
});

secteurSchema.index({ zone: '2dsphere' });

module.exports = mongoose.model('Secteur', secteurSchema);