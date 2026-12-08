const Secteur = require('../models/Secteur');

const getSecteurs = async (actifOnly) => {
  if (actifOnly) {
    return await Secteur.find({ actif: true }).sort({ code: 1 });
  }

  return await Secteur.find().sort({ code: 1 });
};

module.exports = { getSecteurs };