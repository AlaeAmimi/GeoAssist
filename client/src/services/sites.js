import api from './api';

export const getSites = () => api.get('/sites').then((res) => res.data);

export const createSite = (data) => api.post('/sites', data).then((res) => res.data);

export const updateSite = (id, data) => api.patch(`/sites/${id}`, data).then((res) => res.data);