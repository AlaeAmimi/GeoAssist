const mongoose = require('mongoose');
const pointSchema = require('./schemas/pointSchema');

const { ObjectId } = mongoose.Schema.Types;
const STATUTS = ['a_prendre', 'affectee', 'en_cours', 'terminee'];

const historiqueSchema = new mongoose.Schema({
  statut: { type: String, enum: STATUTS, required: true },
  acteur: { type: ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
});

const noteSchema = new mongoose.Schema({
  texte: { type: String, required: true, trim: true, maxlength: 1000 },
  auteur: { type: ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
});

const interventionSchema = new mongoose.Schema({
  titre: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  client: { type: ObjectId, ref: 'User', required: true },
  site: { type: ObjectId, ref: 'Site', required: true },
  secteur: { type: ObjectId, ref: 'Secteur', required: true },
  technicien: { type: ObjectId, ref: 'User', default: null },
  location: { type: pointSchema, required: true },
  statut: { type: String, enum: STATUTS, default: 'a_prendre' },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  historique: [historiqueSchema],
  notes: [noteSchema],
});

interventionSchema.index({ location: '2dsphere' });

interventionSchema.index(
  { technicien: 1 },
  {
    unique: true,
    partialFilterExpression: { statut: { $in: ['affectee', 'en_cours'] } },
  }
);

module.exports = mongoose.model('Intervention', interventionSchema);
module.exports.STATUTS = STATUTS;