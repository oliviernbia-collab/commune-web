import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStore } from '@fortawesome/free-solid-svg-icons';
import { adminAnnuaireApi, adminCommunesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import ConfirmDialog from '@/components/ConfirmDialog';
import StatusBadge from '@/components/StatusBadge';
import { EntrepriseAnnuaireItem, Commune } from '@/types';

export default function AdminAnnuaire() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<EntrepriseAnnuaireItem[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [communeId, setCommuneId] = useState('');
  const [toToggle, setToToggle] = useState<EntrepriseAnnuaireItem | null>(null);

  const load = () => {
    setLoading(true);
    adminAnnuaireApi.list({ q: q || undefined, commune_id: communeId ? Number(communeId) : undefined })
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { adminCommunesApi.list().then(({ data }) => setCommunes(data)); }, []);
  useEffect(load, [q, communeId]);

  const handleToggle = async () => {
    if (!toToggle) return;
    try {
      const { data } = await adminAnnuaireApi.toggleValidation(toToggle.id);
      showToast(data.message);
      setToToggle(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<EntrepriseAnnuaireItem>[] = [
    {
      key: 'nom',
      label: 'Entreprise',
      render: (r) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {r.photo_url ? <img src={r.photo_url} alt={`Photo ${r.nom}`} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faStore} className="text-gray-400" size="sm" />}
          </div>
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0 -ml-1 border-2 border-white">
            {r.logo_url ? <img src={r.logo_url} alt={`Logo ${r.nom}`} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faStore} className="text-gray-400" size="xs" />}
          </div>
          <span className="font-medium text-gray-900">{r.nom}</span>
        </div>
      ),
    },
    { key: 'commune_nom', label: 'Commune', render: (r) => r.commune_nom },
    { key: 'categorie', label: 'Catégorie', render: (r) => r.categorie },
    { key: 'statut', label: 'Statut', render: (r) => (r.is_valide ? <StatusBadge status="en_service" labels={{ en_service: 'Publiée' }} /> : <StatusBadge status="rejete" labels={{ rejete: 'Retirée' }} />) },
    { key: 'created_at', label: 'Inscrite le', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Annuaire</h1>
        <p className="text-sm text-gray-500">Vue transverse de l'annuaire, toutes communes confondues.</p>
      </div>

      <div className="flex gap-3 mb-5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher une entreprise…"
          className="flex-1 max-w-sm border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
        <select
          value={communeId}
          onChange={(e) => setCommuneId(e.target.value)}
          className="border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        >
          <option value="">Toutes les communes</option>
          {communes.map((c) => <option key={c.id} value={c.id}>{c.nom}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune entreprise trouvée"
        actions={(r) => (
          <button
            onClick={() => setToToggle(r)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
              r.is_valide ? 'text-red-500 bg-red-50 hover:bg-red-500 hover:text-white' : 'text-primary bg-primary-light hover:bg-primary hover:text-white'
            }`}
          >
            {r.is_valide ? 'Retirer' : 'Republier'}
          </button>
        )}
      />

      {toToggle && (
        <ConfirmDialog
          title={toToggle.is_valide ? "Retirer la fiche de l'annuaire" : 'Republier la fiche'}
          message={
            toToggle.is_valide
              ? `« ${toToggle.nom} » sera retirée de l'annuaire public. À utiliser en cas de fiche frauduleuse ou signalée.`
              : `« ${toToggle.nom} » sera de nouveau visible dans l'annuaire public.`
          }
          confirmLabel={toToggle.is_valide ? 'Retirer' : 'Republier'}
          danger={!!toToggle.is_valide}
          onConfirm={handleToggle}
          onCancel={() => setToToggle(null)}
        />
      )}
    </div>
  );
}
