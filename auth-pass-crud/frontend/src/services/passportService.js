import api from './api';

const passportService = {
  create: async (payload) => {
    const { data } = await api.post('/passports', payload);
    return data;
  },
  getAllMine: async () => {
    const { data } = await api.get('/passports');
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/passports/${id}`);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/passports/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/passports/${id}`);
    return data;
  }
};

export default passportService;
