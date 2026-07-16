export type UserRole = 'citoyen' | 'commune_admin' | 'commune_agent' | 'entreprise' | 'admin_technique';

export interface User {
  id: number;
  role: UserRole;
  commune_id: number | null;
  nom: string;
  prenoms: string;
  telephone: string;
  email: string | null;
  photo_url: string | null;
}

export interface StaffDashboard {
  signalements: number;
  demandes: number;
  rendez_vous: number;
}

export interface Actualite {
  id: number;
  titre: string;
  contenu: string;
  photo_url: string | null;
  categorie: 'recente' | 'alerte';
  published_at: string;
}

export interface MessageMaire {
  id: number;
  titre: string;
  contenu: string;
  photo_url: string | null;
  is_active: boolean | number;
  published_at: string;
}

export interface Travaux {
  id: number;
  titre: string;
  description: string | null;
  photo_url: string | null;
  statut: 'en_cours' | 'planifie' | 'en_service';
  avancement_pct: number;
  date_debut: string | null;
}

export interface Evenement {
  id: number;
  titre: string;
  description: string | null;
  lieu: string | null;
  date_debut: string;
  date_fin: string | null;
  photo_url: string | null;
}

export interface Signalement {
  id: number;
  description: string;
  photo_url: string | null;
  latitude: number | null;
  longitude: number | null;
  statut: 'nouveau' | 'en_cours' | 'traite' | 'rejete';
  created_at: string;
  updated_at: string;
  citoyen_nom: string;
  citoyen_prenoms: string;
  citoyen_telephone: string;
}

export interface DocumentType {
  id: number;
  categorie: string;
  nom: string;
}

export interface DemandeDocument {
  id: number;
  statut: 'en_attente' | 'en_cours' | 'pret' | 'rejete';
  fichiers: string[] | null;
  created_at: string;
  document_nom: string;
  categorie: string;
  citoyen_nom: string;
  citoyen_prenoms: string;
  citoyen_telephone: string;
}

export interface Taxe {
  id: number;
  nom: string;
  type: 'taxe' | 'redevance';
  categorie_id: number | null;
  categorie_nom: string | null;
  montant: number;
  frais_service: number;
  description: string | null;
  reference_prefix: string | null;
  actif: boolean | number;
}

export interface TaxeCategorie {
  id: number;
  nom: string;
}

export interface PaiementHistorique {
  id: number;
  montant: number;
  periode: string | null;
  numero_transaction: string;
  wave_reference: string | null;
  statut: 'en_regle' | 'non_paye' | 'expire' | 'en_attente';
  paye_le: string | null;
  created_at: string;
  taxe_nom: string;
  contribuable_nom: string;
  contribuable_prenoms: string;
  id_contribuable: string;
}

export interface ContactMairie {
  id: number;
  service: string;
  telephone: string;
  ordre: number;
}

export interface NumeroUrgence {
  id: number;
  commune_id: number | null;
  nom: string;
  numero: string;
  ordre: number;
}

export interface EntrepriseListItem {
  id: number;
  nom: string;
  categorie: string;
  logo_url: string | null;
  photo_url: string | null;
  telephone: string | null;
  adresse: string | null;
  created_at: string;
  statut_ouverture?: 'ouvert' | 'ferme';
  is_valide?: boolean | number;
  statut_paiement?: 'non_paye' | 'paye';
}

export interface Agent {
  id: number;
  nom: string;
  prenoms: string;
  telephone: string;
  email: string | null;
  is_active: boolean | number;
  droits: string;
  created_at: string;
}

export interface StatistiquesOverview {
  signalements: Record<string, number>;
  demandes_documents: Record<string, number>;
  rendez_vous: Record<string, number>;
  paiements: {
    par_statut: Record<string, { nombre: number; montant_total: number }>;
    par_mois: { mois: string; nombre: number; montant_total: number }[];
  };
  entreprises: { validees: number; en_attente: number };
  offres_emploi_actives: number;
}

export interface ControleStats {
  total_controles: number;
  verifies: number;
  fraudes: number;
  en_attente: number;
  expires: number;
}

export interface Commune {
  id: number;
  nom: string;
  slug: string;
  region: string | null;
  logo_url: string | null;
  is_active: boolean | number;
  created_at: string;
  nb_citoyens: number;
  nb_agents: number;
}

export interface EntrepriseAnnuaireItem {
  id: number;
  nom: string;
  categorie: string;
  logo_url: string | null;
  photo_url: string | null;
  telephone: string | null;
  statut_ouverture: 'ouvert' | 'ferme';
  is_valide: boolean | number;
  statut_paiement: 'non_paye' | 'paye';
  created_at: string;
  commune_id: number;
  commune_nom: string;
}

export interface FormulePublicite {
  id: number;
  nom: string;
  description: string | null;
  prix: number;
  duree_jours: number;
  ordre: number;
  actif: boolean | number;
}

export interface AchatPublicite {
  id: number;
  montant: number;
  numero_transaction: string;
  wave_reference: string | null;
  statut: 'en_attente' | 'paye' | 'expire' | 'annule';
  paye_le: string | null;
  expire_le: string | null;
  created_at: string;
  formule_nom: string;
  entreprise_nom: string;
  commune_nom: string;
}

export interface PlatformSettings {
  wave_api_key: string;
  wave_api_secret: string;
  maintenance_mode: '0' | '1';
  maintenance_message: string;
  support_email: string;
  support_telephone: string;
}

export interface AuditLog {
  id: number;
  action: string;
  details: string | null;
  ip: string | null;
  created_at: string;
  nom: string | null;
  prenoms: string | null;
  role: string | null;
}

export interface ChatbotKnowledge {
  id: number;
  question: string;
  mots_cles: string;
  reponse: string;
}

export interface EntreprisePhoto {
  id: number;
  url: string;
  ordre: number;
}

export interface EntrepriseFiche {
  id: number;
  nom: string;
  categorie: string;
  categories: string[] | string | null;
  description: string | null;
  mots_cles: string | null;
  telephone: string | null;
  whatsapp: string | null;
  site_web: string | null;
  reseaux_sociaux: Record<string, string> | string | null;
  adresse: string | null;
  latitude: number | null;
  longitude: number | null;
  logo_url: string | null;
  photo_url: string | null;
  video_url: string | null;
  galerie: EntreprisePhoto[];
  horaires: Record<string, { ouvert: string; ferme: string } | null> | string | null;
  statut_ouverture: 'ouvert' | 'ferme';
  is_valide: boolean | number;
  is_suspendue: boolean | number;
  statut_paiement: 'non_paye' | 'paye';
}

export interface EntrepriseStats {
  vues: number;
  appels: number;
  clics_whatsapp: number;
  demandes_itineraire: number;
  visiteurs_uniques: number;
  favoris: number;
  candidatures_recues: number;
  chiffre_affaires_abonnements: number;
  offres_actives: number;
  offres_total: number;
  is_valide: boolean;
  statut_paiement: 'non_paye' | 'paye';
  membre_depuis: string;
}

export interface EntrepriseStatsAvancees {
  vues_par_jour: { jour: string; total: number }[];
  vues_par_commune: { commune: string; total: number }[];
  recherches: number;
  appels: number;
  clics_whatsapp: number;
  demandes_itineraire: number;
  taux_conversion: number;
}

export interface EntrepriseEmploye {
  id: number;
  nom: string;
  prenoms: string;
  telephone: string;
  email: string | null;
  is_active: boolean | number;
  poste: string | null;
  droits: string;
  created_at: string;
}

export interface OffreEmploi {
  id: number;
  titre: string;
  description: string;
  profil: string | null;
  statut: 'brouillon' | 'planifiee' | 'publiee' | 'expiree' | 'archivee';
  date_limite: string | null;
  date_publication: string | null;
  created_at: string;
  nb_candidatures: number;
}

export interface Candidature {
  id: number;
  statut: 'recue' | 'vue' | 'entretien' | 'embauche' | 'rejetee';
  message: string | null;
  lettre_motivation: string | null;
  cv_url: string | null;
  created_at: string;
  offre_id: number;
  offre_titre: string;
  user_id: number;
  nom: string;
  prenoms: string;
  telephone: string;
}

export interface Conversation {
  id: number;
  type: 'entreprise_commune' | 'entreprise_candidat' | 'entreprise_citoyen';
  sujet: string | null;
  last_message_at: string;
  created_at: string;
  commune_nom?: string;
  contact_nom?: string;
  contact_prenoms?: string;
  entreprise_nom?: string;
  entreprise_logo?: string | null;
  non_lus: number;
}

export interface MessageItem {
  id: number;
  conversation_id?: number;
  sender_id: number;
  contenu: string;
  is_read: boolean | number;
  created_at: string;
  nom?: string;
  prenoms?: string;
  role: string;
}

export interface Facture {
  id: number;
  type: 'inscription' | 'publicite';
  reference_id: number | null;
  montant: number;
  statut: 'payee' | 'echouee' | 'en_attente';
  numero_facture: string;
  emise_le: string;
  created_at: string;
}

export interface CampagnePublicite {
  id: number;
  montant: number;
  numero_transaction: string;
  wave_reference: string | null;
  statut: 'en_attente' | 'paye' | 'expire' | 'annule';
  statut_calcule: string;
  paye_le: string | null;
  expire_le: string | null;
  renouvellement_auto: boolean | number;
  created_at: string;
  formule_nom: string;
  duree_jours: number;
}
