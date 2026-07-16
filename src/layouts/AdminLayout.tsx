import { useEffect, useState } from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldHalved, faCity, faStore, faBullhorn, faMoneyBillWave,
  faTriangleExclamation, faClipboardList, faHeadset, faSignOutAlt, faBars, faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';

const NAV_ITEMS = [
  { to: '/admin/communes', end: true, icon: faCity, label: 'Communes' },
  { to: '/admin/annuaire', icon: faStore, label: 'Annuaire' },
  { to: '/admin/publicite', icon: faBullhorn, label: 'Espaces publicitaires' },
  { to: '/admin/wave', icon: faMoneyBillWave, label: 'API Wave Plateforme' },
  { to: '/admin/maintenance', icon: faTriangleExclamation, label: 'Maintenance' },
  { to: '/admin/logs', icon: faClipboardList, label: 'Logs' },
  { to: '/admin/support', icon: faHeadset, label: 'Support' },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin_technique') return <Navigate to="/" replace />;

  return (
    <div className="h-screen flex bg-[#F7F8FA] overflow-hidden">
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 animate-overlay-in lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[82vw] max-w-72 bg-primary flex flex-col shrink-0
          transform transition-transform duration-200 ease-out
          sm:w-72 lg:w-64 lg:translate-x-0
          ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3 px-4 sm:px-6 h-14 sm:h-16 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <FontAwesomeIcon icon={faShieldHalved} className="text-white" size="sm" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-white block leading-tight truncate text-sm sm:text-base">MA COMMUNE</span>
              <span className="text-[10px] sm:text-[11px] text-white/50 uppercase tracking-wide truncate block">Administration technique</span>
            </div>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            className="lg:hidden text-white/60 hover:text-white p-1 shrink-0"
            aria-label="Fermer le menu"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto py-3 sm:py-4 px-2 sm:px-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'bg-white text-primary' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <FontAwesomeIcon icon={item.icon} className="w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-2 sm:p-3 border-t border-white/10 shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-red-500/90 text-white hover:bg-red-500 transition-colors"
          >
            <FontAwesomeIcon icon={faSignOutAlt} className="w-4 shrink-0" />
            <span className="truncate">Se déconnecter</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="h-14 sm:h-16 bg-white border-b border-gray-100 flex items-center justify-between px-3 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMenuOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-800 p-2 -ml-1 sm:-ml-2 rounded-lg hover:bg-gray-50 shrink-0"
              aria-label="Ouvrir le menu"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
            <span className="text-xs sm:text-sm text-gray-500 truncate">
              Bienvenue, <strong className="text-gray-900">{user.prenoms} {user.nom}</strong>
            </span>
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
