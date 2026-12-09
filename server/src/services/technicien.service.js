const updatePosition = async (user, location) => {
  user.location = location;
  user.locationUpdatedAt = new Date();
  await user.save();
  return { location: user.location, locationUpdatedAt: user.locationUpdatedAt };
};

const updateDisponibilite = async (user, disponible) => {
  user.disponible = disponible;
  await user.save();
  return { disponible: user.disponible };
};

module.exports = { updatePosition, updateDisponibilite };