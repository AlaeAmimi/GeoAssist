const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const pointSchema = require('./schemas/pointSchema');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
  },
  motDePasse: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['client', 'technicien'], required: true },
  // technicians only
  disponible: { type: Boolean, default: false },
  location: { type: pointSchema },
  locationUpdatedAt: { type: Date },
});

userSchema.pre('save', async function () {
  if (!this.isModified('motDePasse')) return;
  this.motDePasse = await bcrypt.hash(this.motDePasse, 10);
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.motDePasse);
};

module.exports = mongoose.model('User', userSchema);