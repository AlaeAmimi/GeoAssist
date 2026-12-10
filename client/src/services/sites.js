import api from './api';

export const getSites = () => api.get('/sites').then((res) => res.data);