import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { travauxApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import StatusBadge from '@/components/StatusBadge';
import { Travaux as TravauxType } from '@/types';

export default function Travaux() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<TravauxType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TravauxType | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<TravauxType | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    travauxApi.list()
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
      statut: form.get('statut'),
      avancement_pct: form.get('avancement_pct'),
      date_debut: form.get('date_debut'),
    };

    try {
      if (editing && editing !== 'new') await travauxApi.update(editing.id, fields, photo);
      else await travauxApi.create(fields, photo);
      showToast(editing === 'new' ? 'Chantier créé' : 'Chantier mis à jour');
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
      await travauxApi.remove(toDelete.id);
      showToast('Chantier supprimé');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<TravauxType>[] = [
    { key: 'titre', label: 'Titre', render: (r) => <span className="font-medium text-gray-900">{r.titre}</span> },
    { key: 'statut', label: 'Statut', render: (r) => <StatusBadge status={r.statut} labels={{ en_cours: 'En cours', planifie: 'Planifié', en_service: 'En service' }} /> },
    {
      key: 'avancement',
      label: 'Avancement',
      render: (r) => (
        <div className="flex items-center gap-2 w-32">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${r.avancement_pct}%` }} />
          </div>
          <span className="text-xs text-gray-500">{r.avancement_pct}%</span>
        </div>
      ),
    },
    { key: 'date_debut', label: 'Début', render: (r) => (r.date_debut ? new Date(r.date_debut).toLocaleDateString('fr-FR') : '—') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Travaux</h1>
          <p className="text-sm text-gray-500">Suivez l'avancement des chantiers en cours.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          <FontAwesomeIcon icon={faPlus} />
          Nouveau chantier
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucun chantier enregistré"
        actions={(r) => (
          <div className="flex gap-2 justify-end">
            <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
          </div>
        )}
      />

      {editing && (
        <Modal title={editing === 'new' ? 'Nouveau chantier' : 'Modifier le chantier'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Titre</label>
              <input name="titre" defaultValue={editing !== 'new' ? editing.titre : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea name="description" defaultValue={editing !== 'new' ? editing.description || '' : ''} rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Statut</label>
                <select name="statut" defaultValue={editing !== 'new' ? editing.statut : 'planifie'} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                  <option value="planifie">Planifié</option>
                  <option value="en_cours">En cours</option>
                  <option value="en_service">En service</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Avancement (%)</label>
                <input name="avancement_pct" type="number" min={0} max={100} defaultValue={editing !== 'new' ? editing.avancement_pct : 0} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date de début</label>
              <input name="date_debut" type="date" defaultValue={editing !== 'new' ? editing.date_debut || '' : ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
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
          title="Supprimer le chantier"
          message={`Voulez-vous vraiment supprimer « ${toDelete.titre} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
