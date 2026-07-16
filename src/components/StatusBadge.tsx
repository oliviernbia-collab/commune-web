const DEFAULT_STYLES: Record<string, string> = {
  nouveau: 'bg-blue-50 text-blue-600',
  en_attente: 'bg-gray-100 text-gray-600',
  en_cours: 'bg-amber-50 text-amber-600',
  traite: 'bg-primary-light text-primary',
  pret: 'bg-primary-light text-primary',
  confirme: 'bg-primary-light text-primary',
  termine: 'bg-primary-light text-primary',
  en_regle: 'bg-primary-light text-primary',
  ouvert: 'bg-primary-light text-primary',
  en_service: 'bg-primary-light text-primary',
  planifie: 'bg-blue-50 text-blue-600',
  rejete: 'bg-red-50 text-red-500',
  annule: 'bg-red-50 text-red-500',
  non_paye: 'bg-red-50 text-red-500',
  ferme: 'bg-red-50 text-red-500',
  expire: 'bg-orange-50 text-orange-500',
};

const DEFAULT_LABELS: Record<string, string> = {
  nouveau: 'Nouveau',
  en_attente: 'En attente',
  en_cours: 'En cours',
  traite: 'Traité',
  pret: 'Prêt',
  confirme: 'Confirmé',
  termine: 'Terminé',
  en_regle: 'En règle',
  ouvert: 'Ouvert',
  en_service: 'En service',
  planifie: 'Planifié',
  rejete: 'Rejeté',
  annule: 'Annulé',
  non_paye: 'Non payé',
  ferme: 'Fermé',
  expire: 'Expiré',
};

interface Props {
  status: string;
  labels?: Record<string, string>;
}

export default function StatusBadge({ status, labels }: Props) {
  const style = DEFAULT_STYLES[status] || 'bg-gray-100 text-gray-600';
  const label = labels?.[status] || DEFAULT_LABELS[status] || status;

  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${style}`}>
      {label}
    </span>
  );
}
