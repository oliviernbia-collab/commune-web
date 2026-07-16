import { useEffect, useState } from 'react';
import { adminSettingsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';

export default function AdminMaintenance() {
  const { showToast } = useToast();
  const [mode, setMode] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminSettingsApi.get()
      .then(({ data }) => {
        setMode(data.maintenance_mode === '1');
        setMessage(data.maintenance_message || '');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSettingsApi.update({ maintenance_mode: mode ? '1' : '0', maintenance_message: message });
      showToast('Réglages de maintenance mis à jour');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Maintenance</h1>
        <p className="text-sm text-gray-500">L'état est exposé via <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">GET /api/maintenance</code> pour les applications clientes.</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm p-6 max-w-lg space-y-5">
          <label className="flex items-center justify-between cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-gray-900">Mode maintenance</p>
              <p className="text-xs text-gray-500 mt-0.5">Signale aux applications clientes que la plateforme est en maintenance.</p>
            </div>
            <input type="checkbox" checked={mode} onChange={(e) => setMode(e.target.checked)} className="w-5 h-5 accent-gray-900" />
          </label>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Message affiché aux utilisateurs</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Ex : Maintenance programmée jusqu'à 18h."
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20"
            />
          </div>

          <button type="submit" disabled={saving} className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      )}
    </div>
  );
}
