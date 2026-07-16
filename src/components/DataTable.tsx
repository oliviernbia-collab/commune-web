import { ReactNode } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faInbox } from '@fortawesome/free-solid-svg-icons';

export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface Props<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  emptyMessage?: string;
  actions?: (row: T) => ReactNode;
}

export default function DataTable<T>({ columns, rows, rowKey, loading, emptyMessage = 'Aucun élément', actions }: Props<T>) {
  if (loading) {
    return <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>;
  }

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm p-12 flex flex-col items-center text-center">
        <FontAwesomeIcon icon={faInbox} className="text-gray-300 mb-3" size="2x" />
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-left">
            {columns.map((col) => (
              <th key={col.key} className={`px-5 py-3 font-semibold text-gray-500 text-xs uppercase tracking-wide ${col.className || ''}`}>
                {col.label}
              </th>
            ))}
            {actions && <th className="px-5 py-3 w-px" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={rowKey(row)}
              className="border-b border-gray-50 last:border-0 hover:bg-gray-50/60 animate-fade-in"
              style={{ animationDelay: `${Math.min(i, 20) * 25}ms`, animationFillMode: 'backwards' }}
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-5 py-3.5 text-gray-700 ${col.className || ''}`}>
                  {col.render(row)}
                </td>
              ))}
              {actions && <td className="px-5 py-3.5 text-right whitespace-nowrap">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
