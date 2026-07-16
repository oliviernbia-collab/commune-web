import { useEffect, useState } from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBuilding, faGauge, faIdCard, faUserGear, faBriefcase, faFileLines, faComments,
  faChartLine, faFileInvoiceDollar, faBullhorn, faSignOutAlt, faBars, faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';
import { entrepriseProfilApi } from '@/services/api';
import { EntrepriseFiche } from '@/types';

const NAV_ITEMS = [
  { to: '/', end: true, icon: faGauge, label: 'Dashboard' },
  { to: '/profil', icon: faIdCard, label: 'Profil' },
  { to: '/employes', icon: faUserGear, label: 'Employés' },
  { to: '/offres', icon: faBriefcase, label: "Offres d'emploi" },
  { to: '/candidatures', icon: faFileLines, label: 'Candidatures' },
  { to: '/messagerie', icon: faComments, label: 'Messagerie' },
  { to: '/statistiques', icon: faChartLine, label: 'Statistiques' },
  { to: '/facturation', icon: faFileInvoiceDollar, label: 'Facturation' },
  { to: '/publicite', icon: faBullhorn, label: 'Publicité' },
];

export default function EntrepriseLayout() {
  const { user, loading, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [checkingFiche, setCheckingFiche] = useState(true);
  const [fiche, setFiche] = useState<EntrepriseFiche | null>(null);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Exposé via le contexte de l'Outlet pour que les pages enfants (ex. Profil)
  // puissent forcer le rafraîchissement du logo/nom affichés dans la sidebar
  // juste après un enregistrement, sans quoi ils restent figés à leur valeur
  // au chargement de la mise en page tant que la page n'est pas rechargée.
  const refreshFiche = () => entrepriseProfilApi.monInscription().then(({ data }) => setFiche(data)).catch(() => {});

  useEffect(() => {
    if (!user) return;
    entrepriseProfilApi.monInscription()
      .then(({ data }) => setFiche(data))
      .catch(() => setFiche(null))
      .finally(() => setCheckingFiche(false));
  }, [user]);

  // Pas d'infra temps réel (websockets) dans ce projet — on rapproche l'expérience
  // en repollant périodiquement, comme déjà fait pour la messagerie. Uniquement
  // sur cet affichage passif (logo/nom) : jamais sur un formulaire en cours d'édition.
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(refreshFiche, 10000);
    return () => clearInterval(interval);
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (checkingFiche) return null;

  if (!fiche) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary-light flex items-center justify-center mx-auto mb-4">
            <FontAwesomeIcon icon={faBuilding} className="text-primary" size="lg" />
          </div>
          <h1 className="text-lg font-extrabold text-gray-900 mb-2">Inscription incomplète</h1>
          <p className="text-sm text-gray-500 mb-6">
            Vous n'avez pas encore de fiche entreprise. Créez et payez votre inscription à l'annuaire depuis l'application mobile MA COMMUNE pour accéder à ce back-office.
          </p>
          <button
            onClick={logout}
            className="w-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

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
            <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0 overflow-hidden">
              {fiche.logo_url ? (
                <img src={fiche.logo_url} alt={fiche.nom} className="w-full h-full object-cover" />
              ) : (
                <FontAwesomeIcon icon={faBuilding} className="text-white" size="sm" />
              )}
            </div>
            <span className="font-extrabold text-white truncate">{fiche.nom}</span>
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
          <Outlet context={{ refreshFiche }} />
        </main>
      </div>
    </div>
  );
}
