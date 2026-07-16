import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { adminLogsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import { AuditLog } from '@/types';

export default function AdminLogs() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    adminLogsApi.list({ action: action || undefined, page })
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [action, page]);

  const columns: Column<AuditLog>[] = [
    { key: 'created_at', label: 'Date', render: (r) => new Date(r.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) },
    { key: 'action', label: 'Action', render: (r) => <span className="font-mono text-xs">{r.action}</span> },
    {
      key: 'auteur',
      label: 'Auteur',
      render: (r) => r.nom ? (
        <div>
          <p className="font-medium text-gray-800">{r.prenoms} {r.nom}</p>
          <p className="text-xs text-gray-400">{r.role}</p>
        </div>
      ) : <span className="text-gray-400">—</span>,
    },
    { key: 'details', label: 'Détails', render: (r) => <span className="text-xs text-gray-500 font-mono">{r.details || '—'}</span> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Logs</h1>
          <p className="text-sm text-gray-500">Journal des actions sensibles effectuées sur la plateforme.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-5">
        <input
          value={action}
          onChange={(e) => { setAction(e.target.value); setPage(1); }}
          placeholder="Filtrer par action (ex : paiement, login…)"
          className="flex-1 max-w-sm border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
        />
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30">
            <FontAwesomeIcon icon={faChevronLeft} size="sm" />
          </button>
          <span className="text-sm text-gray-500">Page {page}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={rows.length < 50} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-30">
            <FontAwesomeIcon icon={faChevronRight} size="sm" />
          </button>
        </div>
      </div>

      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} emptyMessage="Aucun log trouvé" />
    </div>
  );
}
