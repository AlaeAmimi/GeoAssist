import api from './api';

export const getStats = (params) =>
  api.get('/statistiques/secteurs', { params }).then((res) => res.data);