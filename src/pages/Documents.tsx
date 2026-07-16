import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faTrash } from '@fortawesome/free-solid-svg-icons';
import { documentsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { DocumentType, DemandeDocument } from '@/types';

type Tab = 'types' | 'demandes';

const DEMANDE_STATUTS = [
  { value: '', label: 'Toutes' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'en_cours', label: 'En cours' },
  { value: 'pret', label: 'Prêt' },
  { value: 'rejete', label: 'Rejeté' },
];

export default function Documents() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('demandes');

  const [types, setTypes] = useState<DocumentType[]>([]);
  const [demandes, setDemandes] = useState<DemandeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const [creatingType, setCreatingType] = useState(false);
  const [toDelete, setToDelete] = useState<DocumentType | null>(null);
  const [saving, setSaving] = useState(false);

  const loadTypes = () => documentsApi.listTypes().then(({ data }) => setTypes(data));
  const loadDemandes = (statut: string) => documentsApi.listDemandes(statut || undefined).then(({ data }) => setDemandes(data));

  useEffect(() => {
    setLoading(true);
    Promise.all([loadTypes(), loadDemandes(filter)])
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [tab, filter]);

  const handleCreateType = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    try {
      await documentsApi.createType(String(form.get('categorie')), String(form.get('nom')));
      showToast('Type de document créé');
      setCreatingType(false);
      loadTypes();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteType = async () => {
    if (!toDelete) return;
    try {
      await documentsApi.removeType(toDelete.id);
      showToast('Type de document supprimé');
      setToDelete(null);
      loadTypes();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDemandeStatut = async (row: DemandeDocument, statut: string) => {
    try {
      await documentsApi.updateDemandeStatut(row.id, statut);
      showToast('Statut mis à jour');
      setDemandes((current) => current.map((d) => (d.id === row.id ? { ...d, statut: statut as DemandeDocument['statut'] } : d)));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const typeColumns: Column<DocumentType>[] = [
    { key: 'categorie', label: 'Catégorie', render: (r) => r.categorie },
    { key: 'nom', label: 'Document', render: (r) => <span className="font-medium text-gray-900">{r.nom}</span> },
  ];

  const demandeColumns: Column<DemandeDocument>[] = [
    { key: 'document_nom', label: 'Document', render: (r) => <span className="font-medium text-gray-900">{r.document_nom}</span> },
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
    { key: 'created_at', label: 'Demandé le', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
    {
      key: 'statut',
      label: 'Statut',
      render: (r) => (
        <select
          value={r.statut}
          onChange={(e) => handleDemandeStatut(r, e.target.value)}
          className="text-xs font-semibold border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="en_attente">En attente</option>
          <option value="en_cours">En cours</option>
          <option value="pret">Prêt</option>
          <option value="rejete">Rejeté</option>
        </select>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Documents</h1>
          <p className="text-sm text-gray-500">Gérez les demandes de documents administratifs.</p>
        </div>
        {tab === 'types' && (
          <button onClick={() => setCreatingType(true)} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <FontAwesomeIcon icon={faPlus} />
            Nouveau type
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-5">
        <button onClick={() => setTab('demandes')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'demandes' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          Demandes
        </button>
        <button onClick={() => setTab('types')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'types' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          Types de documents
        </button>
      </div>

      {tab === 'demandes' ? (
        <>
          <div className="flex gap-2 mb-4">
            {DEMANDE_STATUTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setFilter(s.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filter === s.value ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <DataTable columns={demandeColumns} rows={demandes} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucune demande" />
        </>
      ) : (
        <DataTable
          columns={typeColumns}
          rows={types}
          rowKey={(r) => r.id}
          loading={loading}
          emptyMessage="Aucun type de document configuré"
          actions={(r) => (
            <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
          )}
        />
      )}

      {creatingType && (
        <Modal title="Nouveau type de document" onClose={() => setCreatingType(false)}>
          <form onSubmit={handleCreateType} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Catégorie</label>
              <input name="categorie" required placeholder="Ex : État civil" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom du document</label>
              <input name="nom" required placeholder="Ex : Acte de naissance" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Créer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer le type de document"
          message={`Voulez-vous vraiment supprimer « ${toDelete.nom} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDeleteType}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
