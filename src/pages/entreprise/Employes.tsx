import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faUserSlash, faUserCheck, faCircleCheck } from '@fortawesome/free-solid-svg-icons';
import { entrepriseEmployesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { EntrepriseEmploye } from '@/types';

const DROITS = [
  { value: 'consultation', label: 'Consultation' },
  { value: 'offres', label: "Offres d'emploi" },
  { value: 'candidatures', label: 'Candidatures' },
  { value: 'messagerie', label: 'Messagerie' },
  { value: 'facturation', label: 'Facturation' },
  { value: 'administration', label: 'Administration' },
];

export default function EntrepriseEmployes() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<EntrepriseEmploye[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<EntrepriseEmploye | null>(null);
  const [toDeactivate, setToDeactivate] = useState<EntrepriseEmploye | null>(null);
  const [saving, setSaving] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{ telephone: string; mot_de_passe: string } | null>(null);

  const load = () => {
    setLoading(true);
    entrepriseEmployesApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entrepriseEmployesApi.list().then(({ data }) => setRows(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const extractFields = (form: FormData) => ({
    nom: form.get('nom'),
    prenoms: form.get('prenoms'),
    telephone: form.get('telephone'),
    email: form.get('email') || undefined,
    poste: form.get('poste') || undefined,
    droits: DROITS.filter((d) => form.get(`droit_${d.value}`)).map((d) => d.value),
  });

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await entrepriseEmployesApi.create(extractFields(new FormData(e.currentTarget)));
      showToast('Employé créé');
      setCreating(false);
      setCreatedCredentials({ telephone: data.telephone, mot_de_passe: data.mot_de_passe_temporaire });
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
      await entrepriseEmployesApi.update(editing.id, extractFields(new FormData(e.currentTarget)));
      showToast('Employé mis à jour');
      setEditing(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!toDeactivate) return;
    try {
      await entrepriseEmployesApi.deactivate(toDeactivate.id);
      showToast('Employé désactivé');
      setToDeactivate(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleActivate = async (employe: EntrepriseEmploye) => {
    try {
      await entrepriseEmployesApi.activate(employe.id);
      showToast('Employé réactivé');
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<EntrepriseEmploye>[] = [
    { key: 'nom', label: 'Employé', render: (r) => <span className="font-medium text-gray-900">{r.prenoms} {r.nom}</span> },
    { key: 'poste', label: 'Poste', render: (r) => r.poste || '—' },
    { key: 'telephone', label: 'Téléphone', render: (r) => r.telephone },
    {
      key: 'droits',
      label: 'Droits',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.droits.split(',').map((d) => (
            <span key={d} className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{DROITS.find((x) => x.value === d)?.label || d}</span>
          ))}
        </div>
      ),
    },
    {
      key: 'is_active',
      label: 'Statut',
      render: (r) =>
        r.is_active ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><FontAwesomeIcon icon={faCircleCheck} /> Actif</span>
        ) : (
          <span className="text-xs font-semibold text-red-500">Désactivé</span>
        ),
    },
  ];

  const droitsForm = (defaultDroits?: string) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Droits</label>
      <div className="space-y-2">
        {DROITS.map((d) => (
          <label key={d.value} className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name={`droit_${d.value}`}
              defaultChecked={defaultDroits ? defaultDroits.split(',').includes(d.value) : d.value === 'consultation'}
              className="rounded text-primary focus:ring-primary/30"
            />
            {d.label}
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Gestion des employés</h1>
          <p className="text-sm text-gray-500">Créez des comptes employés et attribuez leurs droits (Directeur, RH, Community Manager, Comptable...).</p>
        </div>
        <button onClick={() => setCreating(true)} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faPlus} />
          Nouvel employé
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucun employé enregistré"
        actions={(r) => (
          <div className="flex items-center gap-1">
            <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            {r.is_active ? (
              <button onClick={() => setToDeactivate(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faUserSlash} /></button>
            ) : (
              <button onClick={() => handleActivate(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faUserCheck} /></button>
            )}
          </div>
        )}
      />

      {creating && (
        <Modal title="Nouvel employé" onClose={() => setCreating(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
                <input name="nom" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prénoms</label>
                <input name="prenoms" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Poste</label>
              <input name="poste" placeholder="Directeur, RH, Community Manager, Comptable..." className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
              <input name="telephone" required className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email (optionnel)</label>
              <input name="email" type="email" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            {droitsForm()}
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Création…' : "Créer l'employé"}
            </button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title="Modifier l'employé" onClose={() => setEditing(null)}>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
                <input name="nom" required defaultValue={editing.nom} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Prénoms</label>
                <input name="prenoms" required defaultValue={editing.prenoms} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Poste</label>
              <input name="poste" defaultValue={editing.poste || ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
              <input name="telephone" required defaultValue={editing.telephone} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email (optionnel)</label>
              <input name="email" type="email" defaultValue={editing.email || ''} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            {droitsForm(editing.droits)}
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {createdCredentials && (
        <Modal title="Employé créé" onClose={() => setCreatedCredentials(null)}>
          <p className="text-sm text-gray-600 mb-4">
            Communiquez ces identifiants à l'employé — ils ne seront plus affichés après fermeture de cette fenêtre.
          </p>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            <p><span className="text-gray-500">Téléphone :</span> <span className="font-semibold text-gray-900">{createdCredentials.telephone}</span></p>
            <p><span className="text-gray-500">Mot de passe temporaire :</span> <span className="font-mono font-semibold text-gray-900">{createdCredentials.mot_de_passe}</span></p>
          </div>
          <button onClick={() => setCreatedCredentials(null)} className="w-full mt-4 bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
            J'ai noté les identifiants
          </button>
        </Modal>
      )}

      {toDeactivate && (
        <ConfirmDialog
          title="Désactiver l'employé"
          message={`« ${toDeactivate.prenoms} ${toDeactivate.nom} » ne pourra plus se connecter au back-office.`}
          confirmLabel="Désactiver"
          onConfirm={handleDeactivate}
          onCancel={() => setToDeactivate(null)}
        />
      )}
    </div>
  );
}
