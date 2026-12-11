import api from './api';

export const getSecteurs = () => api.get('/secteurs').then((res) => res.data);