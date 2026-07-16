import { useEffect, useState } from 'react';
import {
  faTriangleExclamation, faFileLines, faCalendarCheck, faMoneyBillWave,
  faStore, faBriefcase, faQrcode, faShieldHalved,
} from '@fortawesome/free-solid-svg-icons';
import { statistiquesApi, controleApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import { StatistiquesOverview, ControleStats } from '@/types';
import StatCard, { StatColor } from '@/components/StatCard';

const sum = (obj: Record<string, number> | undefined) => Object.values(obj || {}).reduce((a, b) => a + b, 0);

export default function Statistiques() {
  const { showToast } = useToast();
  const [data, setData] = useState<StatistiquesOverview | null>(null);
  const [controle, setControle] = useState<ControleStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([statistiquesApi.overview(), controleApi.stats()])
      .then(([o, c]) => {
        setData(o.data);
        setControle(c.data);
      })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  const montantEnRegle = data?.paiements.par_statut.en_regle?.montant_total || 0;

  const cards: { label: string; value: string | number; icon: typeof faTriangleExclamation; color: StatColor }[] = [
    { label: 'Signalements', value: sum(data?.signalements), icon: faTriangleExclamation, color: 'red' },
    { label: 'Demandes de documents', value: sum(data?.demandes_documents), icon: faFileLines, color: 'blue' },
    { label: 'Rendez-vous', value: sum(data?.rendez_vous), icon: faCalendarCheck, color: 'primary' },
    { label: 'Montant des taxes perçues', value: `${montantEnRegle.toLocaleString('fr-FR')} FCFA`, icon: faMoneyBillWave, color: 'amber' },
    { label: 'Entreprises publiées', value: data?.entreprises.validees ?? 0, icon: faStore, color: 'primary' },
    { label: "Offres d'emploi actives", value: data?.offres_emploi_actives ?? 0, icon: faBriefcase, color: 'blue' },
  ];

  const controleCards = [
    { label: 'Contrôles effectués', value: controle?.total_controles ?? 0, icon: faQrcode },
    { label: 'Paiements vérifiés', value: controle?.verifies ?? 0, icon: faShieldHalved },
    { label: 'Fraudes détectées', value: controle?.fraudes ?? 0, icon: faTriangleExclamation },
    { label: 'Paiements en attente', value: controle?.en_attente ?? 0, icon: faFileLines },
    { label: 'Paiements expirés', value: controle?.expires ?? 0, icon: faFileLines },
  ];

  return (
    <div>
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-1">Statistiques</h1>
        <p className="text-sm text-gray-500">Consultez les statistiques d'usage de votre commune.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-8 sm:mb-10">
        {cards.map((card, i) => (
          <StatCard
            key={card.label}
            icon={card.icon}
            color={card.color}
            value={loading ? '—' : card.value}
            label={card.label}
            delayMs={i * 40}
          />
        ))}
      </div>

      <h2 className="font-bold text-gray-900 mb-4">Contrôle des paiements sur le terrain</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {controleCards.map((card, i) => (
          <StatCard
            key={card.label}
            icon={card.icon}
            color="primary"
            value={loading ? '—' : card.value}
            label={card.label}
            compact
            delayMs={i * 40}
          />
        ))}
      </div>
    </div>
  );
}
