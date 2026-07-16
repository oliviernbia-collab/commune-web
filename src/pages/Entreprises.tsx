import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark, faStore } from '@fortawesome/free-solid-svg-icons';
import { entreprisesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import ConfirmDialog from '@/components/ConfirmDialog';
import StatusBadge from '@/components/StatusBadge';
import { EntrepriseListItem } from '@/types';
import { getSocket } from '@/services/socket';

type Tab = 'attente' | 'toutes';

export default function Entreprises() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('attente');
  const [pending, setPending] = useState<EntrepriseListItem[]>([]);
  const [all, setAll] = useState<EntrepriseListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [toReject, setToReject] = useState<EntrepriseListItem | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([entreprisesApi.pending(), entreprisesApi.all()])
      .then(([p, a]) => {
        setPending(p.data);
        setAll(a.data);
      })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Temps réel : le staff voit apparaître une nouvelle fiche payée (soumise à
  // validation) ou disparaître une fiche validée/rejetée par un autre agent,
  // sans avoir à recharger la page (voir emitToCommuneStaff côté backend).
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('entreprise:submitted', load);
    socket.on('entreprise:updated', load);
    socket.on('entreprise:removed', load);
    return () => {
      socket.off('entreprise:submitted', load);
      socket.off('entreprise:updated', load);
      socket.off('entreprise:removed', load);
    };
  }, []);

  const handleValidate = async (row: EntrepriseListItem) => {
    try {
      await entreprisesApi.valider(row.id);
      showToast(`« ${row.nom} » validée et publiée dans l'annuaire`);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleReject = async () => {
    if (!toReject) return;
    try {
      await entreprisesApi.rejeter(toReject.id);
      showToast(`« ${toReject.nom} » rejetée`);
      setToReject(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const logoCell = (r: EntrepriseListItem) => (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-primary-light flex items-center justify-center overflow-hidden shrink-0">
        {r.photo_url ? <img src={r.photo_url} alt={`Photo ${r.nom}`} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faStore} className="text-primary" size="sm" />}
      </div>
      <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center overflow-hidden shrink-0 -ml-1 border-2 border-white">
        {r.logo_url ? <img src={r.logo_url} alt={`Logo ${r.nom}`} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faStore} className="text-primary" size="xs" />}
      </div>
      <span className="font-medium text-gray-900">{r.nom}</span>
    </div>
  );

  const pendingColumns: Column<EntrepriseListItem>[] = [
    { key: 'nom', label: 'Entreprise', render: logoCell },
    { key: 'categorie', label: 'Catégorie', render: (r) => r.categorie },
    { key: 'telephone', label: 'Téléphone', render: (r) => r.telephone || '—' },
    { key: 'created_at', label: 'Soumise le', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
  ];

  const allColumns: Column<EntrepriseListItem>[] = [
    { key: 'nom', label: 'Entreprise', render: logoCell },
    { key: 'categorie', label: 'Catégorie', render: (r) => r.categorie },
    {
      key: 'statut',
      label: 'Statut',
      render: (r) =>
        r.is_valide ? (
          <StatusBadge status="en_service" labels={{ en_service: 'Publiée' }} />
        ) : r.statut_paiement === 'paye' ? (
          <StatusBadge status="en_attente" labels={{ en_attente: 'En attente de validation' }} />
        ) : (
          <StatusBadge status="non_paye" />
        ),
    },
    { key: 'ouverture', label: 'Ouverture', render: (r) => r.statut_ouverture && <StatusBadge status={r.statut_ouverture} /> },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Validation entreprises</h1>
        <p className="text-sm text-gray-500">Validez les fiches entreprises de l'annuaire.</p>
      </div>

      <div className="flex gap-2 mb-5">
        <button onClick={() => setTab('attente')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'attente' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          En attente {pending.length > 0 && `(${pending.length})`}
        </button>
        <button onClick={() => setTab('toutes')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'toutes' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          Toutes les entreprises
        </button>
      </div>

      {tab === 'attente' ? (
        <DataTable
          columns={pendingColumns}
          rows={pending}
          rowKey={(r) => r.id}
          loading={loading}
          emptyMessage="Aucune fiche en attente de validation"
          actions={(r) => (
            <div className="flex gap-2 justify-end">
              <button onClick={() => handleValidate(r)} className="flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary-light hover:bg-primary hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                <FontAwesomeIcon icon={faCheck} /> Valider
              </button>
              <button onClick={() => setToReject(r)} className="flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg transition-colors">
                <FontAwesomeIcon icon={faXmark} /> Rejeter
              </button>
            </div>
          )}
        />
      ) : (
        <DataTable columns={allColumns} rows={all} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucune entreprise enregistrée" />
      )}

      {toReject && (
        <ConfirmDialog
          title="Rejeter la fiche"
          message={`« ${toReject.nom} » sera supprimée de la file de validation. L'entreprise devra soumettre une nouvelle fiche.`}
          confirmLabel="Rejeter"
          onConfirm={handleReject}
          onCancel={() => setToReject(null)}
        />
      )}
    </div>
  );
}
