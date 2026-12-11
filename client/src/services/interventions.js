import api from './api';

export const createIntervention = (data) =>
  api.post('/interventions', data).then((res) => res.data);

export const getInterventions = (params) =>
  api.get('/interventions', { params }).then((res) => res.data);