import api from './api';

const adminService = {
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  getPassports: async (params = {}) => {
    const { data } = await api.get('/admin/passports', { params });
    return data;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.put(`/admin/passports/${id}/status`, { status });
    return data;
  },
  deletePassport: async (id) => {
    const { data } = await api.delete(`/admin/passports/${id}`);
    return data;
  }
};

export default adminService;
