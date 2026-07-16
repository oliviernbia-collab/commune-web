import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBullhorn, faCheck, faSync } from '@fortawesome/free-solid-svg-icons';
import { entreprisePubliciteApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import { FormulePublicite, CampagnePublicite } from '@/types';

const STATUT_LABELS: Record<string, { label: string; cls: string }> = {
  paye: { label: 'Active', cls: 'bg-primary-light text-primary' },
  en_attente: { label: 'En attente', cls: 'bg-amber-50 text-amber-600' },
  expire: { label: 'Expirée', cls: 'bg-gray-100 text-gray-500' },
  annule: { label: 'Annulée', cls: 'bg-red-50 text-red-500' },
};

export default function EntreprisePublicite() {
  const { showToast } = useToast();
  const [formules, setFormules] = useState<FormulePublicite[]>([]);
  const [campagnes, setCampagnes] = useState<CampagnePublicite[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([entreprisePubliciteApi.formules(), entreprisePubliciteApi.mesCampagnes()])
      .then(([f, c]) => { setFormules(f.data); setCampagnes(c.data); })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entreprisePubliciteApi.mesCampagnes().then(({ data }) => setCampagnes(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAcheter = async (formule: FormulePublicite) => {
    setBuyingId(formule.id);
    try {
      const { data } = await entreprisePubliciteApi.acheter(formule.id);
      await entreprisePubliciteApi.confirmerPaiement(data.paiementId);
      showToast(`Espace publicitaire "${formule.nom}" activé`);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setBuyingId(null);
    }
  };

  const handleToggleRenouvellement = async (campagne: CampagnePublicite) => {
    try {
      await entreprisePubliciteApi.toggleRenouvellementAuto(campagne.id, !campagne.renouvellement_auto);
      setCampagnes((prev) => prev.map((c) => (c.id === campagne.id ? { ...c, renouvellement_auto: !c.renouvellement_auto } : c)));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<CampagnePublicite>[] = [
    { key: 'formule_nom', label: 'Formule', render: (r) => <span className="font-medium text-gray-900">{r.formule_nom}</span> },
    { key: 'montant', label: 'Montant', render: (r) => `${Number(r.montant).toLocaleString('fr-FR')} FCFA` },
    { key: 'statut', label: 'Statut', render: (r) => <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUT_LABELS[r.statut_calcule]?.cls || STATUT_LABELS[r.statut]?.cls}`}>{STATUT_LABELS[r.statut_calcule]?.label || STATUT_LABELS[r.statut]?.label}</span> },
    { key: 'expire_le', label: 'Expire le', render: (r) => r.expire_le ? new Date(r.expire_le).toLocaleDateString('fr-FR') : '—' },
    {
      key: 'renouvellement_auto',
      label: 'Renouvellement auto',
      render: (r) => (
        <button
          onClick={() => handleToggleRenouvellement(r)}
          className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${r.renouvellement_auto ? 'bg-primary-light text-primary' : 'bg-gray-100 text-gray-500'}`}
        >
          <FontAwesomeIcon icon={faSync} size="xs" />
          {r.renouvellement_auto ? 'Activé' : 'Désactivé'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Espaces publicitaires</h1>
        <p className="text-sm text-gray-500">Boostez la visibilité de votre entreprise dans l'annuaire.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {formules.map((f) => (
          <div key={f.id} className="bg-white rounded-2xl shadow-sm p-6 flex flex-col">
            <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-4">
              <FontAwesomeIcon icon={faBullhorn} />
            </div>
            <h3 className="font-bold text-gray-900">{f.nom}</h3>
            {f.description && <p className="text-sm text-gray-500 mt-1 flex-1">{f.description}</p>}
            <p className="text-xs text-gray-400 mt-3">{f.duree_jours} jours</p>
            <p className="text-xl font-extrabold text-gray-900 mt-1 mb-4">{f.prix.toLocaleString('fr-FR')} FCFA</p>
            <button
              onClick={() => handleAcheter(f)}
              disabled={buyingId === f.id}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faCheck} />
              {buyingId === f.id ? 'Activation…' : 'Acheter'}
            </button>
          </div>
        ))}
      </div>

      <h2 className="font-bold text-gray-900 mb-4">Mes campagnes</h2>
      <DataTable columns={columns} rows={campagnes} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucune campagne achetée" />
    </div>
  );
}
