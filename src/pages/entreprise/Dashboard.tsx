import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye, faPhone, faComment, faLocationArrow, faUsers, faHeart, faFileLines,
  faMoneyBillWave, faTriangleExclamation, faClock,
} from '@fortawesome/free-solid-svg-icons';
import { entrepriseDashboardApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import { EntrepriseStats } from '@/types';
import StatCard, { StatColor } from '@/components/StatCard';

export default function EntrepriseDashboard() {
  const { showToast } = useToast();
  const [stats, setStats] = useState<EntrepriseStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    entrepriseDashboardApi.stats()
      .then(({ data }) => setStats(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entrepriseDashboardApi.stats().then(({ data }) => setStats(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const cards: { label: string; value: string | number; icon: typeof faEye; color: StatColor }[] = stats ? [
    { label: 'Vues de la fiche', value: stats.vues, icon: faEye, color: 'primary' },
    { label: 'Appels', value: stats.appels, icon: faPhone, color: 'blue' },
    { label: 'Clics WhatsApp', value: stats.clics_whatsapp, icon: faComment, color: 'primary' },
    { label: "Demandes d'itinéraire", value: stats.demandes_itineraire, icon: faLocationArrow, color: 'amber' },
    { label: 'Visiteurs uniques', value: stats.visiteurs_uniques, icon: faUsers, color: 'blue' },
    { label: 'Favoris', value: stats.favoris, icon: faHeart, color: 'red' },
    { label: 'Candidatures reçues', value: stats.candidatures_recues, icon: faFileLines, color: 'orange' },
    { label: 'CA abonnements', value: `${stats.chiffre_affaires_abonnements.toLocaleString('fr-FR')} FCFA`, icon: faMoneyBillWave, color: 'primary' },
  ] : [];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Tableau de bord</h1>
        <p className="text-sm text-gray-500">Vue d'ensemble de votre fiche entreprise.</p>
      </div>

      {stats && !stats.is_valide && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-2xl px-5 py-4 mb-6">
          <FontAwesomeIcon icon={stats.statut_paiement === 'paye' ? faClock : faTriangleExclamation} />
          {stats.statut_paiement === 'paye'
            ? 'Votre fiche est en attente de validation par la mairie.'
            : "Votre inscription n'est pas encore payée — terminez le paiement depuis l'application mobile."}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => (
            <StatCard key={c.label} icon={c.icon} value={c.value} label={c.label} color={c.color} delayMs={i * 40} />
          ))}
        </div>
      )}
    </div>
  );
}
