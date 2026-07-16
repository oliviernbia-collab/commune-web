import { useEffect, useState } from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBuilding, faGauge, faNewspaper, faRoadBarrier, faCalendarDays, faTriangleExclamation,
  faFileLines, faFileInvoiceDollar, faPhoneVolume, faAddressBook, faStore, faComments,
  faChartPie, faUserGear, faSignOutAlt, faBars, faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';

const NAV_ITEMS = [
  { to: '/', end: true, icon: faGauge, label: 'Dashboard' },
  { to: '/actualites', icon: faNewspaper, label: 'Actualités' },
  { to: '/travaux', icon: faRoadBarrier, label: 'Travaux' },
  { to: '/evenements', icon: faCalendarDays, label: 'Événements' },
  { to: '/signalements', icon: faTriangleExclamation, label: 'Signalements' },
  { to: '/documents', icon: faFileLines, label: 'Documents' },
  { to: '/taxes', icon: faFileInvoiceDollar, label: 'Taxes' },
  { to: '/urgences', icon: faPhoneVolume, label: 'Urgences' },
  { to: '/numeros-utiles', icon: faAddressBook, label: 'Numéros utiles' },
  { to: '/entreprises', icon: faStore, label: 'Validation entreprises' },
  { to: '/chatbot', icon: faComments, label: 'Chatbot' },
  { to: '/statistiques', icon: faChartPie, label: 'Statistiques' },
  { to: '/agents', icon: faUserGear, label: 'Gestion des agents', adminOnly: true },
];

export default function DashboardLayout() {
  const { user, loading, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="h-screen flex bg-[#F7F8FA] overflow-hidden">
      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 animate-overlay-in lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-primary flex flex-col shrink-0
          transform transition-transform duration-200 ease-out
          lg:w-64 lg:translate-x-0
          ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between gap-3 px-6 h-16 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <FontAwesomeIcon icon={faBuilding} className="text-white" size="sm" />
            </div>
            <span className="font-extrabold text-white truncate">MA COMMUNE</span>
          </div>
          <button
            onClick={() => setMenuOpen(false)}
            className="lg:hidden text-white/60 hover:text-white p-1"
            aria-label="Fermer le menu"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.filter((item) => !item.adminOnly || user.role === 'commune_admin').map((item) => (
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
              <FontAwesomeIcon icon={item.icon} className="w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 shrink-0">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-red-500/90 text-white hover:bg-red-500 transition-colors"
          >
            <FontAwesomeIcon icon={faSignOutAlt} className="w-4" />
            Se déconnecter
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMenuOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-800 p-2 -ml-2 rounded-lg hover:bg-gray-50"
              aria-label="Ouvrir le menu"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
            <span className="text-sm text-gray-500 truncate">
              Bienvenue, <strong className="text-gray-900">{user.prenoms} {user.nom}</strong>
            </span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
