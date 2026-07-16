import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faBan } from '@fortawesome/free-solid-svg-icons';
import { taxesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { Taxe, PaiementHistorique } from '@/types';

type Tab = 'config' | 'historique';

export default function Taxes() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>('config');

  const [taxes, setTaxes] = useState<Taxe[]>([]);
  const [paiements, setPaiements] = useState<PaiementHistorique[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Taxe | 'new' | null>(null);
  const [saving, setSaving] = useState(false);
  const nomRef = useRef<HTMLInputElement>(null);

  const loadTaxes = () => taxesApi.list().then(({ data }) => setTaxes(data));
  const loadPaiements = () => taxesApi.paiements().then(({ data }) => setPaiements(data));

  useEffect(() => {
    setLoading(true);
    (tab === 'config' ? loadTaxes() : loadPaiements())
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [tab]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const fields = {
      nom: form.get('nom'),
      type: form.get('type'),
      montant: form.get('montant'),
      frais_service: form.get('frais_service'),
      description: form.get('description'),
      reference_prefix: form.get('reference_prefix'),
    };

    try {
      if (editing && editing !== 'new') await taxesApi.update(editing.id, fields);
      else await taxesApi.create(fields);
      showToast(editing === 'new' ? 'Taxe créée' : 'Taxe mise à jour');
      setEditing(null);
      loadTaxes();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActif = async (row: Taxe) => {
    try {
      if (row.actif) {
        await taxesApi.remove(row.id);
        showToast('Taxe désactivée');
      } else {
        await taxesApi.update(row.id, { actif: 1 });
        showToast('Taxe réactivée');
      }
      loadTaxes();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const taxeColumns: Column<Taxe>[] = [
    { key: 'nom', label: 'Nom', render: (r) => <span className="font-medium text-gray-900">{r.nom}</span> },
    { key: 'type', label: 'Type', render: (r) => <StatusBadge status={r.type} labels={{ taxe: 'Taxe', redevance: 'Redevance' }} /> },
    { key: 'montant', label: 'Montant', render: (r) => `${Number(r.montant).toLocaleString('fr-FR')} FCFA` },
    { key: 'frais', label: 'Frais de service', render: (r) => `${Number(r.frais_service).toLocaleString('fr-FR')} FCFA` },
    { key: 'actif', label: 'Statut', render: (r) => (r.actif ? <StatusBadge status="en_service" labels={{ en_service: 'Active' }} /> : <StatusBadge status="rejete" labels={{ rejete: 'Désactivée' }} />) },
  ];

  const paiementColumns: Column<PaiementHistorique>[] = [
    { key: 'taxe_nom', label: 'Taxe', render: (r) => <span className="font-medium text-gray-900">{r.taxe_nom}</span> },
    {
      key: 'contribuable',
      label: 'Contribuable',
      render: (r) => (
        <div>
          <p className="font-medium text-gray-800">{r.contribuable_prenoms} {r.contribuable_nom}</p>
          <p className="text-xs text-gray-400">{r.id_contribuable}</p>
        </div>
      ),
    },
    { key: 'montant', label: 'Montant', render: (r) => `${Number(r.montant).toLocaleString('fr-FR')} FCFA` },
    { key: 'created_at', label: 'Date', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
    { key: 'statut', label: 'Statut', render: (r) => <StatusBadge status={r.statut} /> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Taxes</h1>
          <p className="text-sm text-gray-500">Configurez les taxes et suivez les paiements Wave.</p>
        </div>
        {tab === 'config' && (
          <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
            <FontAwesomeIcon icon={faPlus} />
            Nouvelle taxe
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-5">
        <button onClick={() => setTab('config')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'config' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          Configuration
        </button>
        <button onClick={() => setTab('historique')} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${tab === 'historique' ? 'bg-primary-light text-primary' : 'text-gray-500 hover:bg-gray-100'}`}>
          Historique des paiements
        </button>
      </div>

      {tab === 'config' ? (
        <DataTable
          columns={taxeColumns}
          rows={taxes}
          rowKey={(r) => r.id}
          loading={loading}
          emptyMessage="Aucune taxe configurée"
          actions={(r) => (
            <div className="flex gap-2 justify-end">
              <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
              <button onClick={() => handleToggleActif(r)} className="text-gray-400 hover:text-red-500 p-1.5" title={r.actif ? 'Désactiver' : 'Réactiver'}>
                <FontAwesomeIcon icon={faBan} />
              </button>
            </div>
          )}
        />
      ) : (
        <DataTable columns={paiementColumns} rows={paiements} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucun paiement enregistré" />
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle taxe' : 'Modifier la taxe'} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
              <select
                name="type"
                defaultValue={editing !== 'new' ? editing.type : ''}
                onChange={(e) => {
                  const label = e.target.selectedOptions[0]?.text;
                  if (label && nomRef.current) nomRef.current.value = label;
                }}
                required
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="" disabled>Choisir un type</option>
                <optgroup label="Taxe">
                  <option value="taxe">Taxe d'habitation</option>
                  <option value="taxe">Taxe foncière</option>
                  <option value="taxe">Taxe professionnelle</option>
                  <option value="taxe">Taxe sur les enseignes</option>
                </optgroup>
                <optgroup label="Redevance">
                  <option value="redevance">Autres redevances</option>
                  <option value="redevance">Redevance marché</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
              <input ref={nomRef} name="nom" defaultValue={editing !== 'new' ? editing.nom : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Préfixe référence</label>
              <input name="reference_prefix" defaultValue={editing !== 'new' ? editing.reference_prefix || '' : ''} placeholder="Ex : TXE" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Montant (FCFA)</label>
                <input name="montant" type="number" min={0} step="0.01" defaultValue={editing !== 'new' ? editing.montant : ''} required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Frais de service</label>
                <input name="frais_service" type="number" min={0} step="0.01" defaultValue={editing !== 'new' ? editing.frais_service : 0} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea name="description" defaultValue={editing !== 'new' ? editing.description || '' : ''} rows={3} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
