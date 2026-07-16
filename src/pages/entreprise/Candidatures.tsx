import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileArrowDown, faEye, faCommentDots, faUserCheck, faUserXmark } from '@fortawesome/free-solid-svg-icons';
import { entrepriseCandidaturesApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import { Candidature } from '@/types';

const STATUT_LABELS: Record<string, { label: string; cls: string }> = {
  recue: { label: 'Reçue', cls: 'bg-gray-100 text-gray-600' },
  vue: { label: 'Vue', cls: 'bg-blue-50 text-blue-600' },
  entretien: { label: 'Entretien', cls: 'bg-amber-50 text-amber-600' },
  embauche: { label: 'Embauché(e)', cls: 'bg-primary-light text-primary' },
  rejetee: { label: 'Rejetée', cls: 'bg-red-50 text-red-500' },
};

export default function EntrepriseCandidatures() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<Candidature[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<Candidature | null>(null);

  const load = () => {
    setLoading(true);
    entrepriseCandidaturesApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner ni toast d'erreur, pour refléter les changements faits depuis l'app mobile.
  useEffect(() => {
    const interval = setInterval(() => {
      entrepriseCandidaturesApi.list().then(({ data }) => setRows(data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateStatut = async (candidature: Candidature, statut: string) => {
    try {
      await entrepriseCandidaturesApi.updateStatut(candidature.id, statut);
      setRows((prev) => prev.map((c) => (c.id === candidature.id ? { ...c, statut: statut as Candidature['statut'] } : c)));
      if (viewing?.id === candidature.id) setViewing({ ...candidature, statut: statut as Candidature['statut'] });
      showToast('Statut mis à jour');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const openView = (c: Candidature) => {
    setViewing(c);
    if (c.statut === 'recue') updateStatut(c, 'vue');
  };

  const columns: Column<Candidature>[] = [
    { key: 'candidat', label: 'Candidat', render: (r) => <span className="font-medium text-gray-900">{r.prenoms} {r.nom}</span> },
    { key: 'offre', label: 'Offre', render: (r) => r.offre_titre },
    { key: 'telephone', label: 'Téléphone', render: (r) => r.telephone },
    { key: 'statut', label: 'Statut', render: (r) => <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUT_LABELS[r.statut]?.cls}`}>{STATUT_LABELS[r.statut]?.label}</span> },
    { key: 'created_at', label: 'Reçue le', render: (r) => new Date(r.created_at).toLocaleDateString('fr-FR') },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Candidatures</h1>
        <p className="text-sm text-gray-500">Suivez le parcours de vos candidats.</p>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune candidature reçue"
        actions={(r) => (
          <button onClick={() => openView(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faEye} /></button>
        )}
      />

      {viewing && (
        <Modal title={`${viewing.prenoms} ${viewing.nom}`} onClose={() => setViewing(null)}>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Offre</p>
              <p className="text-sm text-gray-900">{viewing.offre_titre}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Téléphone</p>
              <p className="text-sm text-gray-900">{viewing.telephone}</p>
            </div>
            {viewing.message && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Message</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{viewing.message}</p>
              </div>
            )}
            {viewing.lettre_motivation && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-1">Lettre de motivation</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{viewing.lettre_motivation}</p>
              </div>
            )}
            {viewing.cv_url && (
              <a href={viewing.cv_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark">
                <FontAwesomeIcon icon={faFileArrowDown} /> Télécharger le CV
              </a>
            )}

            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Faire évoluer le statut</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => updateStatut(viewing, 'entretien')} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-50 text-amber-600 hover:bg-amber-100">
                  <FontAwesomeIcon icon={faCommentDots} /> Entretien
                </button>
                <button onClick={() => updateStatut(viewing, 'embauche')} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-primary-light text-primary hover:bg-primary/20">
                  <FontAwesomeIcon icon={faUserCheck} /> Embaucher
                </button>
                <button onClick={() => updateStatut(viewing, 'rejetee')} className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 text-red-500 hover:bg-red-100">
                  <FontAwesomeIcon icon={faUserXmark} /> Rejeter
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
