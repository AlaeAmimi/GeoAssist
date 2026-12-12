import api from './api';

export const updatePosition = (location) =>
  api.patch('/techniciens/me/position', { location }).then((res) => res.data);

export const updateDisponibilite = (disponible) =>
  api.patch('/techniciens/me/disponibilite', { disponible }).then((res) => res.data);