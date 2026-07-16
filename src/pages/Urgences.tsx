import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash, faFlag } from '@fortawesome/free-solid-svg-icons';
import { contactsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { NumeroUrgence } from '@/types';

export default function Urgences() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<NumeroUrgence[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<NumeroUrgence | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<NumeroUrgence | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    contactsApi.listUrgences()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const fields = { nom: form.get('nom'), numero: form.get('numero'), ordre: form.get('ordre') };

    try {
      if (editing && editing !== 'new') await contactsApi.updateUrgence(editing.id, fields);
      else await contactsApi.createUrgence(fields);
      showToast(editing === 'new' ? 'Numéro ajouté' : 'Numéro mis à jour');
      setEditing(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await contactsApi.removeUrgence(toDelete.id);
      showToast('Numéro supprimé');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<NumeroUrgence>[] = [
    { key: 'nom', label: 'Service', render: (r) => <span className="font-medium text-gray-900">{r.nom}</span> },
    { key: 'numero', label: 'Numéro', render: (r) => r.numero },
    {
      key: 'portee',
      label: 'Portée',
      render: (r) =>
        r.commune_id === null ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500"><FontAwesomeIcon icon={faFlag} /> National</span>
        ) : (
          <span className="text-xs font-semibold text-primary">Commune</span>
        ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Urgences</h1>
          <p className="text-sm text-gray-500">Gérez les numéros d'urgence de la commune. Les numéros nationaux sont en lecture seule.</p>
        </div>
        <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Nouveau numéro
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucun numéro d'urgence"
        actions={(r) =>
          r.commune_id === null ? null : (
            <div className="flex gap-2 justify-end">
              <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
              <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
            </div>
          )
        }
      />

      {editing && (
        <Modal title={editing === 'new' ? 'Nouveau numéro d\'urgence' : 'Modifier le numéro'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Service</label>
              <input name="nom" defaultValue={editing !== 'new' ? editing.nom : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Numéro</label>
              <input name="numero" defaultValue={editing !== 'new' ? editing.numero : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Ordre d'affichage</label>
              <input name="ordre" type="number" defaultValue={editing !== 'new' ? editing.ordre : 0} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer le numéro"
          message={`Voulez-vous vraiment supprimer « ${toDelete.nom} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
