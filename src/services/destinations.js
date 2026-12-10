
import api from './api';

export const destinationsService = {
  // Récupérer toutes les destinations
  async getAll() {
    const response = await api.get('/destinations');
    return response.data;
  },

  // Récupérer une destination par ID
  async getById(id) {
    const response = await api.get(`/destinations/${id}`);
    return response.data;
  },

  // Ajouter une destination
  async create(data) {
    const response = await api.post('/destinations', data);
    return response.data;
  },

  // Modifier une destination
  async update(id, data) {
    const response = await api.put(`/destinations/${id}`, data);
    return response.data;
  }
};
