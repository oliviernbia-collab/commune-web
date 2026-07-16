import { useEffect, useState } from 'react';
import { adminSettingsApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';

export default function AdminWave() {
  const { showToast } = useToast();
  const [waveApiKey, setWaveApiKey] = useState('');
  const [waveApiSecret, setWaveApiSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminSettingsApi.get()
      .then(({ data }) => {
        setWaveApiKey(data.wave_api_key || '');
        setWaveApiSecret(data.wave_api_secret || '');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminSettingsApi.update({ wave_api_key: waveApiKey, wave_api_secret: waveApiSecret });
      showToast('Réglages Wave Plateforme mis à jour');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">API Wave Plateforme</h1>
        <p className="text-sm text-gray-500">Ces identifiants servent aux paiements plateforme (annuaire, publicité, services premium) — distincts des identifiants Wave propres à chaque commune.</p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>
      ) : (
        <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm p-6 max-w-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Clé API Wave</label>
            <input value={waveApiKey} onChange={(e) => setWaveApiKey(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Secret API Wave</label>
            <input value={waveApiSecret} onChange={(e) => setWaveApiSecret(e.target.value)} type="password" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/20" />
          </div>
          <button type="submit" disabled={saving} className="bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors disabled:opacity-60">
            {saving ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
      )}
    </div>
  );
}
