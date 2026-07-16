import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { evenementsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { Evenement } from '@/types';

const toDatetimeLocal = (value: string | null) => (value ? value.slice(0, 16) : '');

export default function Evenements() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Evenement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Evenement | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<Evenement | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    evenementsApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const photo = (form.get('photo') as File)?.size ? (form.get('photo') as File) : null;
    const fields = {
      titre: form.get('titre'),
      description: form.get('description'),
      lieu: form.get('lieu'),
      date_debut: form.get('date_debut'),
      date_fin: form.get('date_fin') || undefined,
    };

    try {
      if (editing && editing !== 'new') await evenementsApi.update(editing.id, fields, photo);
      else await evenementsApi.create(fields, photo);
      showToast(editing === 'new' ? 'Événement créé' : 'Événement mis à jour');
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
      await evenementsApi.remove(toDelete.id);
      showToast('Événement supprimé');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<Evenement>[] = [
    { key: 'titre', label: 'Titre', render: (r) => <span className="font-medium text-gray-900">{r.titre}</span> },
    { key: 'lieu', label: 'Lieu', render: (r) => r.lieu || '—' },
    { key: 'date_debut', label: 'Date', render: (r) => new Date(r.date_debut).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Événements</h1>
          <p className="text-sm text-gray-500">Planifiez les événements communaux à venir.</p>
        </div>
        <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Nouvel événement
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucun événement planifié"
        actions={(r) => (
          <div className="flex gap-2 justify-end">
            <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
          </div>
        )}
      />

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvel événement' : "Modifier l'événement"} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Titre</label>
              <input name="titre" defaultValue={editing !== 'new' ? editing.titre : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea name="description" defaultValue={editing !== 'new' ? editing.description || '' : ''} rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Lieu</label>
              <input name="lieu" defaultValue={editing !== 'new' ? editing.lieu || '' : ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Début</label>
                <input name="date_debut" type="datetime-local" defaultValue={editing !== 'new' ? toDatetimeLocal(editing.date_debut) : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Fin (optionnel)</label>
                <input name="date_fin" type="datetime-local" defaultValue={editing !== 'new' ? toDatetimeLocal(editing.date_fin) : ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Photo {editing !== 'new' && '(laisser vide pour conserver)'}</label>
              <input name="photo" type="file" accept="image/*" className="w-full text-sm" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer l'événement"
          message={`Voulez-vous vraiment supprimer « ${toDelete.titre} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
