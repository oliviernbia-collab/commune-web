import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faPen, faTrash } from '@fortawesome/free-solid-svg-icons';
import { chatbotKnowledgeApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import DataTable, { Column } from '@/components/DataTable';
import Modal from '@/components/Modal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { ChatbotKnowledge } from '@/types';

export default function Chatbot() {
  const { showToast } = useToast();
  const [rows, setRows] = useState<ChatbotKnowledge[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ChatbotKnowledge | 'new' | null>(null);
  const [toDelete, setToDelete] = useState<ChatbotKnowledge | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    chatbotKnowledgeApi.list()
      .then(({ data }) => setRows(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const fields = { question: form.get('question'), mots_cles: form.get('mots_cles'), reponse: form.get('reponse') };

    try {
      if (editing && editing !== 'new') await chatbotKnowledgeApi.update(editing.id, fields);
      else await chatbotKnowledgeApi.create(fields);
      showToast(editing === 'new' ? 'Entrée créée' : 'Entrée mise à jour');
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
      await chatbotKnowledgeApi.remove(toDelete.id);
      showToast('Entrée supprimée');
      setToDelete(null);
      load();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const columns: Column<ChatbotKnowledge>[] = [
    { key: 'question', label: 'Question', render: (r) => <span className="font-medium text-gray-900">{r.question}</span> },
    { key: 'mots_cles', label: 'Mots-clés', render: (r) => <span className="text-xs text-gray-500">{r.mots_cles}</span> },
    { key: 'reponse', label: 'Réponse', render: (r) => <span className="text-gray-600 line-clamp-2 max-w-md">{r.reponse}</span> },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Chatbot</h1>
          <p className="text-sm text-gray-500">
            Configurez la base de connaissances de votre chatbot. L'assistant répond par correspondance de mots-clés à ces entrées ;
            si aucune ne correspond, il transmet la question à un agent.
          </p>
        </div>
        <button onClick={() => setEditing('new')} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shrink-0">
          <FontAwesomeIcon icon={faPlus} />
          Nouvelle entrée
        </button>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        loading={loading}
        emptyMessage="Aucune entrée dans la base de connaissances"
        actions={(r) => (
          <div className="flex gap-2 justify-end">
            <button onClick={() => setEditing(r)} className="text-gray-400 hover:text-primary p-1.5"><FontAwesomeIcon icon={faPen} /></button>
            <button onClick={() => setToDelete(r)} className="text-gray-400 hover:text-red-500 p-1.5"><FontAwesomeIcon icon={faTrash} /></button>
          </div>
        )}
      />

      {editing && (
        <Modal title={editing === 'new' ? 'Nouvelle entrée' : "Modifier l'entrée"} onClose={() => setEditing(null)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Question type</label>
              <input name="question" defaultValue={editing !== 'new' ? editing.question : ''} required placeholder="Ex : Comment payer mes taxes ?" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mots-clés (séparés par des virgules)</label>
              <input name="mots_cles" defaultValue={editing !== 'new' ? editing.mots_cles : ''} required placeholder="payer, taxe, wave" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <p className="text-xs text-gray-400 mt-1.5">Si le message du citoyen contient l'un de ces mots, cette réponse sera proposée.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Réponse</label>
              <textarea name="reponse" defaultValue={editing !== 'new' ? editing.reponse : ''} required rows={4} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <button type="submit" disabled={saving} className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors disabled:opacity-60">
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Supprimer l'entrée"
          message={`Voulez-vous vraiment supprimer « ${toDelete.question} » ?`}
          confirmLabel="Supprimer"
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
