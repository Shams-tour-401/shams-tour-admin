// src/services/demandes.js
import api from './api';

export const demandesService = {
  // Récupérer toutes les demandes (gestion)
  getAll: async (filtres = {}) => {
    const response = await api.get('/demandes', { params: filtres });
    return response.data;
  },

  // Récupérer les demandes du client connecté
  getMesDemandes: async () => {
    const response = await api.get('/demandes/mes-demandes');
    return response.data;
  },

  // Récupérer une demande par son identifiant
  getById: async (id) => {
    const response = await api.get(`/demandes/${id}`);
    return response.data;
  },

  // Modifier le statut d'une demande
  changerStatut: async (id, statut, motif = null) => {
    const response = await api.put(`/demandes/${id}/statut`, { statut, motif });
    return response.data;
  },

  // Ajouter une note
  ajouterNote: async (id, texte) => {
    const response = await api.post(`/demandes/${id}/notes`, { texte });
    return response.data;
  },

  // Enregistrer un appel
  enregistrerAppel: async (id, resultat, resume = '') => {
    const response = await api.post(`/demandes/${id}/appels`, { resultat, resume });
    return response.data;
  },

  // Supprimer une demande
  supprimer: async (id) => {
    const response = await api.delete(`/demandes/${id}`);
    return response.data;
  },

  // Stats des demandes supprimées
  getStatsSupprimees: async () => {
    const response = await api.get('/demandes/stats/supprimees');
    return response.data;
  }
};
