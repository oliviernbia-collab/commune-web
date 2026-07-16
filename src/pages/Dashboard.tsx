import { useEffect, useState } from 'react';
import { faTriangleExclamation, faFileLines, faCalendarCheck } from '@fortawesome/free-solid-svg-icons';
import { dashboardApi } from '@/services/api';
import { StaffDashboard } from '@/types';
import StatCard, { StatColor } from '@/components/StatCard';

const CARDS = [
  { key: 'signalements', label: 'Signalements', icon: faTriangleExclamation, color: 'red' as StatColor },
  { key: 'demandes', label: 'Demandes de documents', icon: faFileLines, color: 'blue' as StatColor },
  { key: 'rendez_vous', label: 'Rendez-vous', icon: faCalendarCheck, color: 'primary' as StatColor },
] as const;

export default function Dashboard() {
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-1">Tableau de bord</h1>
      <p className="text-sm text-gray-500 mb-6 sm:mb-8">Vue d'ensemble de votre commune</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {CARDS.map((card, i) => (
          <StatCard
            key={card.key}
            icon={card.icon}
            color={card.color}
            value={loading ? '—' : data ? data[card.key] : 0}
            label={card.label}
            delayMs={i * 40}
          />
        ))}
      </div>
    </div>
  );
}
