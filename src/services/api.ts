import axios from 'axios';

const API_BASE_URL = 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  // Le token d'authentification voyage désormais en cookie httpOnly (posé par le
  // backend à la connexion) plutôt qu'en localStorage : illisible en JavaScript,
  // donc invisible à un éventuel script XSS. withCredentials fait suivre ce cookie
  // sur chaque requête cross-origin (le web tourne sur un port différent du backend).
  // Ne PAS fixer Content-Type: application/json ici — axios le déduit déjà
  // correctement pour les payloads objet. Un Content-Type par défaut à
  // 'application/json' fait qu'axios convertit silencieusement tout FormData
  // (envois de fichiers) en JSON avant l'envoi, cassant tous les uploads
  // (photos, logos, CV...) puisque les fichiers ne survivent pas à ce JSON.stringify.
  headers: { Accept: 'application/json' },
  withCredentials: true,
});

export default api;

export const authApi = {
  login: (telephone: string, password: string) => api.post('/auth/login', { telephone, password }),
  forgotPassword: (telephone: string) => api.post('/auth/forgot-password', { telephone }),
  resetPassword: (telephone: string, code: string, password: string) =>
    api.post('/auth/reset-password', { telephone, code, password }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

// Construit un FormData en ignorant les valeurs undefined/null (photo optionnelle en édition).
const toFormData = (fields: Record<string, any>, photo?: File | null) => {
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined && value !== null) fd.append(key, String(value));
  });
  if (photo) fd.append('photo', photo);
  return fd;
};

export const actualitesApi = {
  list: () => api.get('/staff/actualites'),
  create: (fields: Record<string, any>, photo?: File | null) => api.post('/staff/actualites', toFormData(fields, photo)),
  update: (id: number, fields: Record<string, any>, photo?: File | null) => api.put(`/staff/actualites/${id}`, toFormData(fields, photo)),
  remove: (id: number) => api.delete(`/staff/actualites/${id}`),
};

export const messagesMaireApi = {
  list: () => api.get('/staff/messages-maire'),
  create: (fields: Record<string, any>, photo?: File | null) => api.post('/staff/messages-maire', toFormData(fields, photo)),
  update: (id: number, fields: Record<string, any>, photo?: File | null) => api.put(`/staff/messages-maire/${id}`, toFormData(fields, photo)),
  remove: (id: number) => api.delete(`/staff/messages-maire/${id}`),
};

export const travauxApi = {
  list: () => api.get('/staff/travaux'),
  create: (fields: Record<string, any>, photo?: File | null) => api.post('/staff/travaux', toFormData(fields, photo)),
  update: (id: number, fields: Record<string, any>, photo?: File | null) => api.put(`/staff/travaux/${id}`, toFormData(fields, photo)),
  remove: (id: number) => api.delete(`/staff/travaux/${id}`),
};

export const evenementsApi = {
  list: () => api.get('/staff/evenements'),
  create: (fields: Record<string, any>, photo?: File | null) => api.post('/staff/evenements', toFormData(fields, photo)),
  update: (id: number, fields: Record<string, any>, photo?: File | null) => api.put(`/staff/evenements/${id}`, toFormData(fields, photo)),
  remove: (id: number) => api.delete(`/staff/evenements/${id}`),
};

export const signalementsApi = {
  list: (statut?: string) => api.get('/signalements/staff', { params: statut ? { statut } : undefined }),
  updateStatut: (id: number, statut: string) => api.put(`/signalements/staff/${id}/statut`, { statut }),
};

export const documentsApi = {
  listTypes: () => api.get('/documents/staff/types'),
  createType: (categorie: string, nom: string) => api.post('/documents/staff/types', { categorie, nom }),
  removeType: (id: number) => api.delete(`/documents/staff/types/${id}`),
  listDemandes: (statut?: string) => api.get('/documents/staff/demandes', { params: statut ? { statut } : undefined }),
  updateDemandeStatut: (id: number, statut: string) => api.put(`/documents/staff/demandes/${id}/statut`, { statut }),
};

export const taxesApi = {
  list: () => api.get('/taxes/staff'),
  create: (fields: Record<string, any>) => api.post('/taxes/staff', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/taxes/staff/${id}`, fields),
  remove: (id: number) => api.delete(`/taxes/staff/${id}`),
  paiements: (statut?: string) => api.get('/taxes/staff/paiements', { params: statut ? { statut } : undefined }),
  categories: () => api.get('/taxes/staff/categories'),
  createCategorie: (nom: string) => api.post('/taxes/staff/categories', { nom }),
  updateCategorie: (id: number, nom: string) => api.put(`/taxes/staff/categories/${id}`, { nom }),
  removeCategorie: (id: number) => api.delete(`/taxes/staff/categories/${id}`),
};

export const contactsApi = {
  listMairie: () => api.get('/contacts/staff/mairie'),
  createMairie: (fields: Record<string, any>) => api.post('/contacts/staff/mairie', fields),
  updateMairie: (id: number, fields: Record<string, any>) => api.put(`/contacts/staff/mairie/${id}`, fields),
  removeMairie: (id: number) => api.delete(`/contacts/staff/mairie/${id}`),
  listUrgences: () => api.get('/contacts/staff/urgences'),
  createUrgence: (fields: Record<string, any>) => api.post('/contacts/staff/urgences', fields),
  updateUrgence: (id: number, fields: Record<string, any>) => api.put(`/contacts/staff/urgences/${id}`, fields),
  removeUrgence: (id: number) => api.delete(`/contacts/staff/urgences/${id}`),
};

export const entreprisesApi = {
  pending: () => api.get('/entreprises/staff/pending'),
  all: () => api.get('/entreprises/staff/all'),
  valider: (id: number) => api.post(`/entreprises/staff/${id}/valider`),
  rejeter: (id: number) => api.post(`/entreprises/staff/${id}/rejeter`),
};

export const agentsApi = {
  list: () => api.get('/agents'),
  create: (fields: Record<string, any>) => api.post('/agents', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/agents/${id}`, fields),
  updateDroits: (id: number, droits: string[]) => api.put(`/agents/${id}/droits`, { droits }),
  deactivate: (id: number) => api.post(`/agents/${id}/desactiver`),
  activate: (id: number) => api.post(`/agents/${id}/activer`),
};

export const statistiquesApi = {
  overview: () => api.get('/statistiques'),
};

export const controleApi = {
  stats: () => api.get('/controle/stats'),
};

export const adminCommunesApi = {
  list: () => api.get('/admin/communes'),
  create: (fields: Record<string, any>) => api.post('/admin/communes', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/admin/communes/${id}`, fields),
  createAdmin: (id: number, fields: { nom: string; prenoms: string; telephone: string; email?: string }) =>
    api.post(`/admin/communes/${id}/admin`, fields),
};

export const adminAnnuaireApi = {
  list: (params?: { commune_id?: number; categorie?: string; is_valide?: number; q?: string }) =>
    api.get('/admin/annuaire', { params }),
  toggleValidation: (id: number) => api.post(`/admin/annuaire/${id}/toggle-validation`),
};

export const adminPubliciteApi = {
  listFormules: () => api.get('/admin/publicite/formules'),
  createFormule: (fields: Record<string, any>) => api.post('/admin/publicite/formules', fields),
  updateFormule: (id: number, fields: Record<string, any>) => api.put(`/admin/publicite/formules/${id}`, fields),
  removeFormule: (id: number) => api.delete(`/admin/publicite/formules/${id}`),
  listAchats: (statut?: string) => api.get('/admin/publicite/achats', { params: statut ? { statut } : undefined }),
};

export const adminSettingsApi = {
  get: () => api.get('/admin/settings'),
  update: (fields: Record<string, any>) => api.put('/admin/settings', fields),
};

export const adminLogsApi = {
  list: (params?: { action?: string; page?: number }) => api.get('/admin/logs', { params }),
};

export const chatbotKnowledgeApi = {
  list: () => api.get('/chatbot/staff/knowledge'),
  create: (fields: Record<string, any>) => api.post('/chatbot/staff/knowledge', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/chatbot/staff/knowledge/${id}`, fields),
  remove: (id: number) => api.delete(`/chatbot/staff/knowledge/${id}`),
};

// ─── Back-office Entreprise ──────────────────────────────────────

export const entrepriseDashboardApi = {
  stats: () => api.get('/entreprises/mes-statistiques'),
  statsAvancees: () => api.get('/entreprises/mes-statistiques/avancees'),
};

export const entrepriseProfilApi = {
  monInscription: () => api.get('/entreprises/mon-inscription'),
  update: (fields: Record<string, any>, logo?: File | null, photo?: File | null) => {
    const fd = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      fd.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
    });
    if (logo) fd.append('logo', logo);
    if (photo) fd.append('photo', photo);
    return api.put('/entreprises/mon-inscription', fd);
  },
  ajouterPhotos: (photos: File[]) => {
    const fd = new FormData();
    photos.forEach((p) => fd.append('photos', p));
    return api.post('/entreprises/mon-inscription/galerie', fd);
  },
  supprimerPhoto: (photoId: number) => api.delete(`/entreprises/mon-inscription/galerie/${photoId}`),
};

export const entrepriseEmployesApi = {
  list: () => api.get('/entreprises/employes'),
  create: (fields: Record<string, any>) => api.post('/entreprises/employes', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/entreprises/employes/${id}`, fields),
  deactivate: (id: number) => api.post(`/entreprises/employes/${id}/desactiver`),
  activate: (id: number) => api.post(`/entreprises/employes/${id}/activer`),
};

export const entrepriseOffresApi = {
  list: () => api.get('/emploi/mes-offres'),
  create: (fields: Record<string, any>) => api.post('/emploi/offres', fields),
  update: (id: number, fields: Record<string, any>) => api.put(`/emploi/offres/${id}`, fields),
  archiver: (id: number) => api.put(`/emploi/offres/${id}/archiver`),
  remove: (id: number) => api.delete(`/emploi/offres/${id}`),
};

export const entrepriseCandidaturesApi = {
  list: (offreId?: number) => api.get('/emploi/candidatures', { params: offreId ? { offre_id: offreId } : undefined }),
  updateStatut: (id: number, statut: string) => api.put(`/emploi/candidatures/${id}/statut`, { statut }),
};

export const messagerieApi = {
  conversations: () => api.get('/messages/conversations'),
  creerConversation: (fields: { entreprise_id: number; type: string; user_id?: number; sujet?: string }) =>
    api.post('/messages/conversations', fields),
  messages: (conversationId: number) => api.get(`/messages/conversations/${conversationId}/messages`),
  envoyer: (conversationId: number, contenu: string) => api.post(`/messages/conversations/${conversationId}/messages`, { contenu }),
  marquerLu: (conversationId: number) => api.put(`/messages/conversations/${conversationId}/lu`),
};

export const facturesApi = {
  list: () => api.get('/factures/mes-factures'),
  // Le téléchargement exige le token JWT (header Authorization), donc on récupère le
  // PDF en blob via axios plutôt qu'un <a href> classique qui n'enverrait pas le header.
  telecharger: (id: number, numeroFacture: string) =>
    api.get(`/factures/mes-factures/${id}/pdf`, { responseType: 'blob' }).then(({ data }) => {
      const url = window.URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${numeroFacture}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    }),
};

export const entreprisePubliciteApi = {
  monEntreprise: () => api.get('/publicite/mon-entreprise'),
  formules: () => api.get('/publicite/formules'),
  acheter: (id: number) => api.post(`/publicite/formules/${id}/acheter`),
  mesCampagnes: () => api.get('/publicite/mes-campagnes'),
  toggleRenouvellementAuto: (achatId: number, renouvellementAuto: boolean) =>
    api.put(`/publicite/achats/${achatId}/renouvellement-auto`, { renouvellement_auto: renouvellementAuto }),
  paiementDetail: (id: number) => api.get(`/paiements/publicite/${id}`),
  confirmerPaiement: (id: number) => api.post(`/paiements/publicite/${id}/confirmer`),
};
