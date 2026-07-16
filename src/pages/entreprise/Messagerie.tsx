import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane, faBuilding, faUser, faComments } from '@fortawesome/free-solid-svg-icons';
import { messagerieApi, entrepriseProfilApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import { Conversation, MessageItem } from '@/types';
import { getSocket } from '@/services/socket';

const TYPE_LABEL: Record<string, string> = {
  entreprise_commune: 'Mairie',
  entreprise_candidat: 'Candidat',
  entreprise_citoyen: 'Citoyen',
};

export default function EntrepriseMessagerie() {
  const { showToast } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [content, setContent] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = () => {
    messagerieApi.conversations()
      .then(({ data }) => setConversations(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(loadConversations, []);

  // Temps réel : le serveur pousse un événement à chaque nouveau message touchant
  // une de ces conversations (voir emitToEntreprise/emitToCommuneStaff côté
  // backend) — on rafraîchit juste la liste plutôt que de repoller en boucle.
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const silentReload = () => messagerieApi.conversations().then(({ data }) => setConversations(data)).catch(() => {});
    socket.on('conversation:updated', silentReload);
    return () => { socket.off('conversation:updated', silentReload); };
  }, []);

  const loadMessages = (id: number) => {
    messagerieApi.messages(id)
      .then(({ data }) => setMessages(data))
      .catch((err) => showToast(extractErrorMessage(err), 'error'));
    messagerieApi.marquerLu(id).catch(() => {});
  };

  useEffect(() => {
    if (!activeId) return;
    loadMessages(activeId);

    const socket = getSocket();
    if (!socket) return;
    socket.emit('conversation:join', activeId);

    const handleNewMessage = (message: MessageItem) => {
      if (message.conversation_id !== activeId) return;
      setMessages((current) => (current.some((m) => m.id === message.id) ? current : [...current, message]));
      messagerieApi.marquerLu(activeId).catch(() => {});
    };
    socket.on('message:new', handleNewMessage);

    return () => {
      socket.emit('conversation:leave', activeId);
      socket.off('message:new', handleNewMessage);
    };
  }, [activeId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleContacterMairie = async () => {
    try {
      const { data: entreprise } = await entrepriseProfilApi.monInscription();
      if (!entreprise) return;
      const { data } = await messagerieApi.creerConversation({ entreprise_id: entreprise.id, type: 'entreprise_commune' });
      setActiveId(data.id);
      loadConversations();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeId || !content.trim()) return;
    setSending(true);
    try {
      await messagerieApi.envoyer(activeId, content.trim());
      setContent('');
      loadMessages(activeId);
      loadConversations();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSending(false);
    }
  };

  const activeConversation = conversations.find((c) => c.id === activeId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Messagerie</h1>
          <p className="text-sm text-gray-500">Échangez avec la mairie, vos candidats et les citoyens.</p>
        </div>
        <button onClick={handleContacterMairie} className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          <FontAwesomeIcon icon={faBuilding} />
          Contacter la mairie
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm flex flex-col sm:flex-row h-[75vh] sm:h-[65vh] overflow-hidden">
        <div className="w-full sm:w-72 max-h-48 sm:max-h-none border-b sm:border-b-0 sm:border-r border-gray-100 overflow-y-auto shrink-0">
          {loading ? (
            <p className="text-sm text-gray-400 text-center py-10">Chargement…</p>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center text-center py-10 px-4">
              <FontAwesomeIcon icon={faComments} className="text-gray-300 mb-2" size="lg" />
              <p className="text-sm text-gray-400">Aucune conversation</p>
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors ${activeId === c.id ? 'bg-primary-light' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-gray-900 truncate">
                    {c.type === 'entreprise_commune' ? (c.commune_nom || 'Mairie') : `${c.contact_prenoms || ''} ${c.contact_nom || ''}`.trim() || 'Utilisateur'}
                  </span>
                  {c.non_lus > 0 && <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center shrink-0">{c.non_lus}</span>}
                </div>
                <span className="text-xs text-gray-400">{TYPE_LABEL[c.type]}</span>
              </button>
            ))
          )}
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {!activeConversation ? (
            <div className="flex-1 flex items-center justify-center text-sm text-gray-400">Sélectionnez une conversation</div>
          ) : (
            <>
              <div className="px-5 h-14 border-b border-gray-100 flex items-center gap-2 shrink-0">
                <FontAwesomeIcon icon={activeConversation.type === 'entreprise_commune' ? faBuilding : faUser} className="text-primary" />
                <span className="font-semibold text-gray-900 text-sm">
                  {activeConversation.type === 'entreprise_commune' ? (activeConversation.commune_nom || 'Mairie') : `${activeConversation.contact_prenoms || ''} ${activeConversation.contact_nom || ''}`.trim()}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'entreprise' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm ${m.role === 'entreprise' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-800'}`}>
                      {m.contenu}
                      <div className={`text-[10px] mt-1 ${m.role === 'entreprise' ? 'text-white/70' : 'text-gray-400'}`}>{new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <form onSubmit={handleSend} className="p-4 border-t border-gray-100 flex items-center gap-3 shrink-0">
                <input
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  placeholder="Votre message..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <button type="submit" disabled={sending || !content.trim()} className="w-10 h-10 rounded-xl bg-primary hover:bg-primary-dark text-white flex items-center justify-center disabled:opacity-50 shrink-0">
                  <FontAwesomeIcon icon={faPaperPlane} size="sm" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
