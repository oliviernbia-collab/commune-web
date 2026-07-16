import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileArrowDown } from '@fortawesome/free-solid-svg-icons';
import { facturesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import { Facture } from '@/types';

const STATUT_LABELS: Record<string, { label: string; cls: string }> = {
  payee: { label: 'Payée', cls: 'bg-primary-light text-primary' },
  echouee: { label: 'Échouée', cls: 'bg-red-50 text-red-500' },
  en_attente: { label: 'En attente', cls: 'bg-amber-50 text-amber-600' },
};

const TYPE_LABELS: Record<string, string> = {
  inscription: "Inscription à l'annuaire",
  publicite: 'Espace publicitaire',
};

export default function EntrepriseFacturation() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Facture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    facturesApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      facturesApi.list().then(({ data }) => setRows(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const columns: Column<Facture>[] = [
    { key: 'numero_facture', label: 'Facture', render: (r) => <span className="font-mono text-xs text-gray-500">{r.numero_facture}</span> },
    { key: 'type', label: 'Type', render: (r) => TYPE_LABELS[r.type] || r.type },
    { key: 'montant', label: 'Montant', render: (r) => `${Number(r.montant).toLocaleString('fr-FR')} FCFA` },
    { key: 'statut', label: 'Statut', render: (r) => <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUT_LABELS[r.statut]?.cls}`}>{STATUT_LABELS[r.statut]?.label}</span> },
    { key: 'emise_le', label: 'Émise le', render: (r) => new Date(r.emise_le).toLocaleDateString('fr-FR') },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Facturation</h1>
        <p className="text-sm text-gray-500">Historique de vos factures (inscription annuaire, publicité).</p>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune facture pour le moment"
        actions={(r) => (
          <button
            onClick={() => facturesApi.telecharger(r.id, r.numero_facture).catch((err) => showToast(extractErrorMessage(err), 'error'))}
            className="text-gray-400 hover:text-primary p-1.5"
          >
            <FontAwesomeIcon icon={faFileArrowDown} />
          </button>
        )}
      />
    </div>
  );
}
