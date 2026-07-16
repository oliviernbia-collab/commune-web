import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash, faBullhorn } from '@fortawesome/free-solid-svg-icons';
import { actualitesApi, messagesMaireApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import StatusBadge from '@/components/StatusBadge';
import { Actualite, MessageMaire } from '@/types';

type Tab = 'actualites' | 'maire';

export default function Actualites() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('actualites');

  const [actualites, setActualites] = useState<Actualite[]>([]);
  const [messages, setMessages] = useState<MessageMaire[]>([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState<Actualite | MessageMaire | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<Actualite | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([actualitesApi.list(), messagesMaireApi.list()])
      .then(([a, m]) => {
        setActualites(a.data);
        setMessages(m.data);
      })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const photo = (form.get('photo') as File)?.size ? (form.get('photo') as File) : null;

    try {
      if (tab === 'actualites') {
        const fields = { titre: form.get('titre'), contenu: form.get('contenu'), categorie: form.get('categorie') };
        if (editing && editing !== 'new') await actualitesApi.update((editing as Actualite).id, fields, photo);
        else await actualitesApi.create(fields, photo);
        showToast(editing === 'new' ? 'Actualité publiée' : 'Actualité mise à jour');
      } else {
        const fields = { titre: form.get('titre'), contenu: form.get('contenu') };
        if (editing && editing !== 'new') await messagesMaireApi.update((editing as MessageMaire).id, fields, photo);
        else await messagesMaireApi.create(fields, photo);
        showToast(editing === 'new' ? 'Message du maire publié' : 'Message mis à jour');
      }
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
      await actualitesApi.remove(toDelete.id);
      showToast('Actualité supprimée');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const actuColumns: Column<Actualite>[] = [
    { key: 'titre', label: 'Titre', render: (r) => <span className="font-medium text-gray-900">{r.titre}</span> },
    { key: 'categorie', label: 'Catégorie', render: (r) => <StatusBadge status={r.categorie} labels={{ recente: 'Récente', alerte: 'Alerte' }} /> },
    { key: 'published_at', label: 'Publié le', render: (r) => new Date(r.published_at).toLocaleDateString('fr-FR') },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Actualités</h1>
          <p className="text-sm text-gray-500">Publiez et gérez les actualités de votre commune.</p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          <FontAwesomeIcon icon={faPlus} />
          {tab === 'actualites' ? 'Nouvelle actualité' : 'Nouveau message'}
        </button>
      </div>

      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setTab('actualites')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'actualites' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Actualités
        </button>
        <button
          onClick={() => setTab('maire')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'maire' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}
        >
          Message du Maire
        </button>
      </div>

      {tab === 'actualites' ? (
        <DataTable
          columns={actuColumns}
          rows={actualites}
          rowKey={(r) => r.id}
          loading={loading}
          emptyMessage="Aucune actualité publiée"
          actions={(r) => (
            <div className="flex gap-2 justify-end">
              <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
              <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
            </div>
          )}
        />
      ) : (
        <div className="space-y-3">
          {loading ? (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>
          ) : messages.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-12 flex flex-col items-center text-center">
              <FontAwesomeIcon icon={faBullhorn} className="text-gray-300 mb-3" size="2x" />
              <p className="text-sm text-gray-500">Aucun message du maire publié</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="bg-white rounded-2xl shadow-sm p-5 animate-fade-in">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900">{m.titre}</h3>
                      {!!m.is_active && <StatusBadge status="en_service" labels={{ en_service: 'Actif' }} />}
                    </div>
                    <p className="text-sm text-gray-500 mt-1 whitespace-pre-line">{m.contenu}</p>
                    <p className="text-xs text-gray-400 mt-2">{new Date(m.published_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <button onClick={() => setEditing(m)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {editing && (
        <Modal title={tab === 'actualites' ? (editing === 'new' ? 'Nouvelle actualité' : 'Modifier l\'actualité') : (editing === 'new' ? 'Nouveau message du maire' : 'Modifier le message')} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Titre</label>
              <input
                name="titre"
                defaultValue={editing !== 'new' ? editing.titre : ''}
                required
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Contenu</label>
              <textarea
                name="contenu"
                defaultValue={editing !== 'new' ? editing.contenu : ''}
                required
                rows={4}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            {tab === 'actualites' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Catégorie</label>
                <select
                  name="categorie"
                  defaultValue={editing !== 'new' ? (editing as Actualite).categorie : 'recente'}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="recente">Récente</option>
                  <option value="alerte">Alerte</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Photo {editing !== 'new' && '(laisser vide pour conserver)'}</label>
              <input name="photo" type="file" accept="image/*" className="w-full text-sm" />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60"
            >
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer l'actualité"
          message={`Voulez-vous vraiment supprimer « ${toDelete.titre} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
