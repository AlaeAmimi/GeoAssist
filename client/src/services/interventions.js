import api from './api';

export const createIntervention = (data) =>
  api.post('/interventions', data).then((res) => res.data);

export const getInterventions = (params) =>
  api.get('/interventions', { params }).then((res) => res.data);

export const getIntervention = (id) =>
  api.get(`/interventions/${id}`).then((res) => res.data);

export const addNote = (id, texte) =>
  api.post(`/interventions/${id}/notes`, { texte }).then((res) => res.data);

export const changeStatus = (id, statut) =>
  api.patch(`/interventions/${id}/statut`, { statut }).then((res) => res.data);

export const findNearby = (rayon) =>
  api.get('/interventions/proches', { params: { rayon } }).then((res) => res.data);

export const claimIntervention = (id, rayon) =>
  api.patch(`/interventions/${id}/prise-en-charge`, { rayon }).then((res) => res.data);