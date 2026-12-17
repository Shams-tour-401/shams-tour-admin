// src/services/demandes.js
import api from './api';

export const demandesService = {
  // Récupérer toutes les demandes (gestion)
  async getAll(filtres = {}) {
    const response = await api.get('/demandes', {
      params: filtres
    });
    return response.data;
  },

  // Récupérer les demandes du client connecté
  async getMesDemandes() {
    const response = await api.get('/demandes/mes-demandes');
    return response.data;
  },

  // Récupérer une demande par son identifiant
  async getById(id) {
    const response = await api.get(`/demandes/${id}`);
    return response.data;
  },

  // Modifier le statut d'une demande
  async changerStatut(id, statut, motif = null) {
    const response = await api.put(
      `/demandes/${id}/statut`,
      { statut, motif }
    );
    return response.data;
  },

  // Ajouter une note
  async ajouterNote(id, texte) {
    const response = await api.post(
      `/demandes/${id}/notes`,
      { texte }
    );
    return response.data;
  },

  //  Enregistrer un appel
  async enregistrerAppel(id, resultat, resume = '') {
    const response = await api.post(
      `/demandes/${id}/appels`,
      { resultat, resume }
    );
    return response.data;
  },

    //  stats des demandes supprimées
 async getStatsSupprimees() {
    const response = await api.get('/demandes/stats/supprimees');
    return response.data;
  }
};
  

  //  NOUVELLE MÉTHODE : Supprimer une demande
  async supprimer(id) {
    const response = await api.delete(`/demandes/${id}`);
    return response.data;
  }
};
