import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationDot, faImage } from '@fortawesome/free-solid-svg-icons';
import { signalementsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import { Signalement } from '@/types';

const STATUTS = [
  { value: '', label: 'Tous' },
  { value: 'nouveau', label: 'Nouveau' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'traite', label: 'Traité' },
  { value: 'rejete', label: 'Rejeté' },
];

export default function Signalements() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Signalement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const load = (statut: string) => {
    setLoading(true);
    signalementsApi.list(statut || undefined)
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(filter), [filter]);

  const handleStatutChange = async (row: Signalement, statut: string) => {
    try {
      await signalementsApi.updateStatut(row.id, statut);
      showToast('Statut mis à jour');
      setRows((current) => current.map((r) => (r.id === row.id ? { ...r, statut: statut as Signalement['statut'] } : r)));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<Signalement>[] = [
    {
      key: 'description',
      label: 'Signalement',
      render: (r) => (
        <div>
          <p className="text-gray-800 line-clamp-2 max-w-md">{r.description}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
            {r.photo_url && (
              <a href={r.photo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary">
                <FontAwesomeIcon icon={faImage} /> Photo
              </a>
            )}
            {r.latitude && r.longitude && (
              <a href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary">
                <FontAwesomeIcon icon={faLocationDot} /> Localisation
              </a>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'citoyen',
      label: 'Citoyen',
      render: (r) => (
        <div>
          <p className="font-medium text-gray-800">{r.citoyen_prenoms} {r.citoyen_nom}</p>
          <p className="text-xs text-gray-400">{r.citoyen_telephone}</p>
        </div>
      ),
    },
    { key: 'created_at', label: 'Reçu le', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
    {
      key: 'statut',
      label: 'Statut',
      render: (r) => (
        <select
          value={r.statut}
          onChange={(e) => handleStatutChange(r, e.target.value)}
          className="text-xs font-semibold border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="nouveau">Nouveau</option>
          <option value="en_cours">En cours</option>
          <option value="traite">Traité</option>
          <option value="rejete">Rejeté</option>
        </select>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Signalements</h1>
        <p className="text-sm text-gray-500">Traitez les signalements remontés par les citoyens.</p>
      </div>

      <div className="flex gap-2 mb-5">
        {STATUTS.map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${filter === s.value ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucun signalement" />
    </div>
  );
}
