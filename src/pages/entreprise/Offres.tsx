import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash, faBoxArchive } from '@fortawesome/free-solid-svg-icons';
import { entrepriseOffresApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { OffreEmploi } from '@/types';

const STATUT_LABELS: Record<string, { label: string; cls: string }> = {
  brouillon: { label: 'Brouillon', cls: 'bg-gray-100 text-gray-600' },
  planifiee: { label: 'Planifiée', cls: 'bg-blue-50 text-blue-600' },
  publiee: { label: 'Publiée', cls: 'bg-primary-light text-primary' },
  expiree: { label: 'Expirée', cls: 'bg-amber-50 text-amber-600' },
  archivee: { label: 'Archivée', cls: 'bg-gray-100 text-gray-400' },
};

const inputCls = 'w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';
const labelCls = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function EntrepriseOffres() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<OffreEmploi[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<OffreEmploi | null>(null);
  const [toDelete, setToDelete] = useState<OffreEmploi | null>(null);
  const [saving, setSaving] = useState(false);
  const [statut, setStatut] = useState<'brouillon' | 'planifiee' | 'publiee'>('publiee');

  const load = () => {
    setLoading(true);
    entrepriseOffresApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entrepriseOffresApi.list().then(({ data }) => setRows(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const extractFields = (form: FormData) => ({
    titre: form.get('titre'),
    description: form.get('description'),
    profil: form.get('profil') || undefined,
    date_limite: form.get('date_limite') || undefined,
    date_publication: form.get('date_publication') || undefined,
    statut,
  });

  const openCreate = () => { setStatut('publiee'); setCreating(true); };
  const openEdit = (offre: OffreEmploi) => { setStatut(offre.statut === 'expiree' || offre.statut === 'archivee' ? 'publiee' : offre.statut); setEditing(offre); };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      await entrepriseOffresApi.create(extractFields(new FormData(e.currentTarget)));
      showToast('Offre créée');
      setCreating(false);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await entrepriseOffresApi.update(editing.id, extractFields(new FormData(e.currentTarget)));
      showToast('Offre mise à jour');
      setEditing(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchiver = async (offre: OffreEmploi) => {
    try {
      await entrepriseOffresApi.archiver(offre.id);
      showToast('Offre archivée');
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await entrepriseOffresApi.remove(toDelete.id);
      showToast('Offre supprimée');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<OffreEmploi>[] = [
    { key: 'titre', label: 'Offre', render: (r) => <span className="font-medium text-gray-900">{r.titre}</span> },
    { key: 'statut', label: 'Statut', render: (r) => <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUT_LABELS[r.statut]?.cls}`}>{STATUT_LABELS[r.statut]?.label}</span> },
    { key: 'date_limite', label: 'Date limite', render: (r) => r.date_limite ? new Date(r.date_limite).toLocaleDateString('fr-FR') : '—' },
    { key: 'nb_candidatures', label: 'Candidatures', render: (r) => <span className="font-semibold">{r.nb_candidatures}</span> },
  ];

  const formFields = (offre?: OffreEmploi) => (
    <>
      <div>
        <label className={labelCls}>Titre</label>
        <input name="titre" required defaultValue={offre?.titre} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Description</label>
        <textarea name="description" required rows={3} defaultValue={offre?.description} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Profil recherché (optionnel)</label>
        <textarea name="profil" rows={2} defaultValue={offre?.profil || ''} className={inputCls} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Date limite</label>
          <input name="date_limite" type="date" defaultValue={offre?.date_limite?.slice(0, 10) || ''} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Date de publication (si planifiée)</label>
          <input name="date_publication" type="datetime-local" defaultValue={offre?.date_publication?.slice(0, 16) || ''} className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Statut</label>
        <div className="flex gap-2">
          {(['brouillon', 'planifiee', 'publiee'] as const).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setStatut(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${statut === s ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {STATUT_LABELS[s].label}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Offres d'emploi</h1>
          <p className="text-sm text-gray-500">Publiez, planifiez ou archivez vos offres.</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Nouvelle offre
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune offre publiée"
        actions={(r) => (
          <div className="flex items-center gap-1">
            <button onClick={() => openEdit(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            {r.statut !== 'archivee' && (
              <button onClick={() => handleArchiver(r)} className="text-gray-400 hover:text-amber-500 p-1.5" title="Archiver"><FontAwesomeIcon icon={faBoxArchive} /></button>
            )}
            <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
          </div>
        )}
      />

      {creating && (
        <Modal title="Nouvelle offre" onClose={() => setCreating(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            {formFields()}
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Création…' : "Créer l'offre"}
            </button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Modifier l'offre" onClose={() => setEditing(null)}>
          <form onSubmit={handleEdit} className="space-y-4">
            {formFields(editing)}
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer l'offre"
          message={`« ${toDelete.titre} » et ses candidatures associées seront définitivement supprimées.`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
