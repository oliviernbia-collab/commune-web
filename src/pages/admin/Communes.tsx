import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faUserShield, faSearch } from '@fortawesome/free-solid-svg-icons';
import { adminCommunesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { Commune } from '@/types';

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function AdminCommunes() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Commune[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Commune | 'new' | null>(null);
  const [saving, setSaving] = useState(false);
  const [creatingAdminFor, setCreatingAdminFor] = useState<Commune | null>(null);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ telephone: string; mot_de_passe: string } | null>(null);

  const filteredRows = useMemo(() => {
    const needle = normalize(q.trim());
    if (!needle) return rows;
    return rows.filter((r) => normalize(r.nom).includes(needle) || normalize(r.region || '').includes(needle));
  }, [rows, q]);

  const load = () => {
    setLoading(true);
    adminCommunesApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const fields = {
      nom: form.get('nom'),
      region: form.get('region'),
      logo_url: form.get('logo_url'),
      wave_api_key: form.get('wave_api_key'),
      wave_api_secret: form.get('wave_api_secret'),
    };

    try {
      if (editing && editing !== 'new') await adminCommunesApi.update(editing.id, fields);
      else await adminCommunesApi.create(fields);
      showToast(editing === 'new' ? 'Commune créée' : 'Commune mise à jour');
      setEditing(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!creatingAdminFor) return;
    setSavingAdmin(true);
    const form = new FormData(e.currentTarget);
    const fields = {
      nom: String(form.get('nom') || ''),
      prenoms: String(form.get('prenoms') || ''),
      telephone: String(form.get('telephone') || ''),
      email: String(form.get('email') || '') || undefined,
    };

    try {
      const { data } = await adminCommunesApi.createAdmin(creatingAdminFor.id, fields);
      showToast('Administrateur créé');
      setCreatingAdminFor(null);
      setCreatedCredentials({ telephone: data.telephone, mot_de_passe: data.mot_de_passe_temporaire });
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleToggleActif = async (row: Commune) => {
    try {
      await adminCommunesApi.update(row.id, { is_active: row.is_active ? 0 : 1 });
      showToast(row.is_active ? 'Commune désactivée' : 'Commune réactivée');
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<Commune>[] = [
    { key: 'nom', label: 'Commune', render: (r) => <span className="font-medium text-gray-900">{r.nom}</span> },
    { key: 'region', label: 'Région', render: (r) => r.region || '—' },
    { key: 'nb_citoyens', label: 'Citoyens', render: (r) => r.nb_citoyens },
    { key: 'nb_agents', label: 'Agents', render: (r) => r.nb_agents },
    { key: 'is_active', label: 'Statut', render: (r) => (r.is_active ? <StatusBadge status="en_service" labels={{ en_service: 'Active' }} /> : <StatusBadge status="rejete" labels={{ rejete: 'Désactivée' }} />) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Communes</h1>
          <p className="text-sm text-gray-500">Gérez les communes inscrites sur la plateforme.</p>
        </div>
        <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Nouvelle commune
        </button>
      </div>

      <div className="relative mb-5 max-w-sm">
        <FontAwesomeIcon icon={faSearch} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher une commune ou une région…"
          className="w-full border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
      </div>

      <DataTable
        columns={columns}
        rows={filteredRows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune commune trouvée"
        actions={(r) => (
          <div className="flex items-center gap-2 justify-end">
            <button
              onClick={() => setCreatingAdminFor(r)}
              className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-dark px-2 py-1.5"
              title="Créer l'administrateur de cette commune"
            >
              <FontAwesomeIcon icon={faUserShield} />
              Créer un admin
            </button>
            <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-gray-900 p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            <button
              onClick={() => handleToggleActif(r)}
              className="text-xs font-semibold text-gray-500 hover:text-gray-900 px-2 py-1.5"
            >
              {r.is_active ? 'Désactiver' : 'Réactiver'}
            </button>
          </div>
        )}
      />

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle commune' : 'Modifier la commune'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
              <input name="nom" defaultValue={editing !== 'new' ? editing.nom : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Région</label>
              <input name="region" defaultValue={editing !== 'new' ? editing.region || '' : ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">URL du logo</label>
              <input name="logo_url" defaultValue={editing !== 'new' ? editing.logo_url || '' : ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Clé API Wave (commune)</label>
                <input name="wave_api_key" placeholder="Laisser vide pour conserver" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Secret API Wave (commune)</label>
                <input name="wave_api_secret" placeholder="Laisser vide pour conserver" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="w-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {creatingAdminFor && (
        <Modal title={`Créer l'administrateur — ${creatingAdminFor.nom}`} onClose={() => setCreatingAdminFor(null)}>
          <p className="text-sm text-gray-500 mb-4">
            Ce compte pourra ensuite créer et gérer les agents de la commune depuis le Back-office Commune.
          </p>
          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
                <input name="nom" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prénoms</label>
                <input name="prenoms" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
              <input name="telephone" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email (optionnel)</label>
              <input name="email" type="email" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <button type="submit" disabled={savingAdmin} className="w-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {savingAdmin ? 'Création…' : "Créer l'administrateur"}
            </button>
          </form>
        </Modal>
      )}

      {createdCredentials && (
        <Modal title="Administrateur créé" onClose={() => setCreatedCredentials(null)}>
          <p className="text-sm text-gray-600 mb-4">
            Communiquez ces identifiants à l'administrateur — ils ne seront plus affichés après fermeture de cette fenêtre.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            <p><span className="text-gray-500">Téléphone :</span> <span className="font-semibold text-gray-900">{createdCredentials.telephone}</span></p>
            <p><span className="text-gray-500">Mot de passe temporaire :</span> <span className="font-mono font-semibold text-gray-900">{createdCredentials.mot_de_passe}</span></p>
          </div>
          <button onClick={() => setCreatedCredentials(null)} className="w-full mt-4 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
            J'ai noté les identifiants
          </button>
        </Modal>
      )}
    </div>
  );
}
