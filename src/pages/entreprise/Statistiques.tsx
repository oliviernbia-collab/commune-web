import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faPhone, faComment, faLocationArrow, faPercent } from '@fortawesome/free-solid-svg-icons';
import { entrepriseDashboardApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import { EntrepriseStatsAvancees } from '@/types';
import StatCard from '@/components/StatCard';

export default function EntrepriseStatistiques() {
  const { showToast } = useToast();
  const [stats, setStats] = useState<EntrepriseStatsAvancees | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    entrepriseDashboardApi.statsAvancees()
      .then(({ data }) => setStats(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entrepriseDashboardApi.statsAvancees().then(({ data }) => setStats(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>;
  if (!stats) return null;

  const maxJour = Math.max(1, ...stats.vues_par_jour.map((v) => v.total));
  const maxCommune = Math.max(1, ...stats.vues_par_commune.map((v) => v.total));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Statistiques avancées</h1>
        <p className="text-sm text-gray-500">Analyse détaillée de la visibilité de votre fiche.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard icon={faMagnifyingGlass} value={stats.recherches} label="Apparitions en recherche" color="blue" compact />
        <StatCard icon={faPhone} value={stats.appels} label="Appels" color="primary" compact />
        <StatCard icon={faComment} value={stats.clics_whatsapp} label="Clics WhatsApp" color="primary" compact />
        <StatCard icon={faLocationArrow} value={stats.demandes_itineraire} label="Itinéraires" color="amber" compact />
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center">
            <FontAwesomeIcon icon={faPercent} />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{stats.taux_conversion}%</p>
            <p className="text-xs text-gray-500">Taux de conversion (contacts / vues)</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Vues des 14 derniers jours</h2>
        {stats.vues_par_jour.length === 0 ? (
          <p className="text-sm text-gray-400">Pas encore de données</p>
        ) : (
          <div className="flex items-end gap-2 h-40">
            {stats.vues_par_jour.map((v) => (
              <div key={v.jour} className="flex-1 flex flex-col items-center gap-1.5 group">
                <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">{v.total}</span>
                <div
                  className="w-full bg-primary/80 hover:bg-primary rounded-t-md transition-colors"
                  style={{ height: `${Math.max(4, (v.total / maxJour) * 100)}%` }}
                />
                <span className="text-[10px] text-gray-400">{new Date(v.jour).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="font-bold text-gray-900 mb-4">Vues par commune</h2>
        {stats.vues_par_commune.length === 0 ? (
          <p className="text-sm text-gray-400">Pas encore de données</p>
        ) : (
          <div className="space-y-3">
            {stats.vues_par_commune.map((c) => (
              <div key={c.commune}>
                <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1">
                  <span>{c.commune}</span>
                  <span>{c.total}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(c.total / maxCommune) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
