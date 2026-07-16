import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faBan, faSearch } from '@fortawesome/free-solid-svg-icons';
import { adminPubliciteApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { FormulePublicite, AchatPublicite } from '@/types';

type Tab = 'formules' | 'achats';

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function AdminPublicite() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('formules');
  const [formules, setFormules] = useState<FormulePublicite[]>([]);
  const [achats, setAchats] = useState<AchatPublicite[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<FormulePublicite | 'new' | null>(null);
  const [saving, setSaving] = useState(false);

  const loadFormules = () => adminPubliciteApi.listFormules().then(({ data }) => setFormules(data));
  const loadAchats = () => adminPubliciteApi.listAchats().then(({ data }) => setAchats(data));

  const filteredFormules = useMemo(() => {
    const needle = normalize(q.trim());
    if (!needle) return formules;
    return formules.filter((f) => normalize(f.nom).includes(needle));
  }, [formules, q]);

  const filteredAchats = useMemo(() => {
    const needle = normalize(q.trim());
    if (!needle) return achats;
    return achats.filter((a) =>
      normalize(a.entreprise_nom).includes(needle) || normalize(a.commune_nom).includes(needle) || normalize(a.formule_nom).includes(needle)
    );
  }, [achats, q]);

  useEffect(() => {
    setLoading(true);
    (tab === 'formules' ? loadFormules() : loadAchats())
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [tab]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const fields = { nom: form.get('nom'), description: form.get('description'), prix: form.get('prix'), duree_jours: form.get('duree_jours') };

    try {
      if (editing && editing !== 'new') await adminPubliciteApi.updateFormule(editing.id, fields);
      else await adminPubliciteApi.createFormule(fields);
      showToast(editing === 'new' ? 'Formule créée' : 'Formule mise à jour');
      setEditing(null);
      loadFormules();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActif = async (row: FormulePublicite) => {
    try {
      if (row.actif) await adminPubliciteApi.removeFormule(row.id);
      else await adminPubliciteApi.updateFormule(row.id, { actif: 1 });
      showToast(row.actif ? 'Formule désactivée' : 'Formule réactivée');
      loadFormules();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const formuleColumns: Column<FormulePublicite>[] = [
    { key: 'nom', label: 'Formule', render: (r) => <span className="font-medium text-gray-900">{r.nom}</span> },
    { key: 'prix', label: 'Prix', render: (r) => `${Number(r.prix).toLocaleString('fr-FR')} FCFA` },
    { key: 'duree', label: 'Durée', render: (r) => `${r.duree_jours} jours` },
    { key: 'actif', label: 'Statut', render: (r) => (r.actif ? <StatusBadge status="en_service" labels={{ en_service: 'Active' }} /> : <StatusBadge status="rejete" labels={{ rejete: 'Désactivée' }} />) },
  ];

  const achatColumns: Column<AchatPublicite>[] = [
    { key: 'entreprise_nom', label: 'Entreprise', render: (r) => <span className="font-medium text-gray-900">{r.entreprise_nom}</span> },
    { key: 'commune_nom', label: 'Commune', render: (r) => r.commune_nom },
    { key: 'formule_nom', label: 'Formule', render: (r) => r.formule_nom },
    { key: 'montant', label: 'Montant', render: (r) => `${Number(r.montant).toLocaleString('fr-FR')} FCFA` },
    { key: 'created_at', label: 'Date', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
    { key: 'statut', label: 'Statut', render: (r) => <StatusBadge status={r.statut} labels={{ paye: 'Payé' }} /> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Espaces publicitaires</h1>
          <p className="text-sm text-gray-500">Gérez les formules publicitaires et suivez les achats plateforme.</p>
        </div>
        {tab === 'formules' && (
          <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <FontAwesomeIcon icon={faPlus} />
            Nouvelle formule
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex gap-2">
          <button onClick={() => setTab('formules')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'formules' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
            Formules
          </button>
          <button onClick={() => setTab('achats')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'achats' ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
            Achats
          </button>
        </div>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <FontAwesomeIcon icon={faSearch} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tab === 'formules' ? 'Rechercher une formule…' : 'Rechercher entreprise, commune, formule…'}
            className="w-full border border-gray-200 rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
          />
        </div>
      </div>

      {tab === 'formules' ? (
        <DataTable
          columns={formuleColumns}
          rows={filteredFormules}
          rowKey={(r) => r.id}
          loading={loading}
          emptyMessage="Aucune formule configurée"
          actions={(r) => (
            <div className="flex gap-2 justify-end">
              <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-gray-900 p-1.5"><FontAwesomeIcon icon={faPen} /></button>
              <button onClick={() => handleToggleActif(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faBan} /></button>
            </div>
          )}
        />
      ) : (
        <DataTable columns={achatColumns} rows={filteredAchats} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucun achat trouvé" />
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle formule' : 'Modifier la formule'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
              <input name="nom" defaultValue={editing !== 'new' ? editing.nom : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea name="description" defaultValue={editing !== 'new' ? editing.description || '' : ''} rows={2} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix (FCFA)</label>
                <input name="prix" type="number" min={0} defaultValue={editing !== 'new' ? editing.prix : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Durée (jours)</label>
                <input name="duree_jours" type="number" min={1} defaultValue={editing !== 'new' ? editing.duree_jours : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="w-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
