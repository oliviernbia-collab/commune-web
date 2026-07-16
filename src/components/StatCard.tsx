import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';

export type StatColor = 'primary' | 'red' | 'blue' | 'amber' | 'orange' | 'gray';

const COLOR_MAP: Record<StatColor, { bg: string; text: string; border: string }> = {
  primary: { bg: 'bg-primary-light', text: 'text-primary', border: 'border-t-primary' },
  red:     { bg: 'bg-red-50',        text: 'text-red-500',   border: 'border-t-red-400' },
  blue:    { bg: 'bg-blue-50',       text: 'text-blue-500',  border: 'border-t-blue-400' },
  amber:   { bg: 'bg-amber-50',      text: 'text-amber-500', border: 'border-t-amber-400' },
  orange:  { bg: 'bg-orange-50',     text: 'text-orange-500', border: 'border-t-orange-400' },
  gray:    { bg: 'bg-gray-100',      text: 'text-gray-500',  border: 'border-t-gray-300' },
};

interface Props {
  icon: IconDefinition;
  value: string | number;
  label: string;
  color?: StatColor;
  compact?: boolean;
  delayMs?: number;
}

export default function StatCard({ icon, value, label, color = 'primary', compact, delayMs = 0 }: Props) {
  const c = COLOR_MAP[color];

  if (compact) {
    return (
      <div
        className={`bg-white rounded-2xl border-t-4 ${c.border} shadow-sm text-center p-4 sm:p-5 animate-fade-in`}
        style={{ animationDelay: `${delayMs}ms`, animationFillMode: 'backwards' }}
      >
        <FontAwesomeIcon icon={icon} className={`${c.text} mb-2`} />
        <p className="text-xl sm:text-2xl font-extrabold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 mt-1">{label}</p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border-t-4 ${c.border} shadow-sm p-5 sm:p-6 animate-fade-in`}
      style={{ animationDelay: `${delayMs}ms`, animationFillMode: 'backwards' }}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${c.bg} ${c.text}`}>
        <FontAwesomeIcon icon={icon} />
      </div>
      <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 break-words">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}
