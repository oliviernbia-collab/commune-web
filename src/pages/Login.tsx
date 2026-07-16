import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBuilding,
  faLock,
  faPhone,
  faEye,
  faEyeSlash,
  faCircleNotch,
  faTriangleExclamation,
  faBriefcase,
  faShieldHalved,
  faLandmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';

const FEATURES = [
  { icon: faLandmark, label: 'Gestion municipale complète' },
  { icon: faBriefcase, label: 'Back-office entreprises' },
  { icon: faShieldHalved, label: 'Accès sécurisé par rôle' },
];

export default function Login() {
  const { user, login, loading, error } = useAuthStore();
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(telephone, password);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Panneau de marque — masqué sur mobile */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-2/5 relative flex-col justify-between overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-primary-dark px-12 py-14">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute bottom-0 -left-32 w-96 h-96 rounded-full bg-black/10" />
        <div className="absolute top-1/3 right-10 w-40 h-40 rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
            <FontAwesomeIcon icon={faBuilding} className="text-white" />
          </div>
          <span className="text-white font-extrabold tracking-wide text-lg">MA COMMUNE</span>
        </div>

        <div className="relative z-10">
          <h2 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight mb-4">
            La plateforme de gestion<br />municipale de référence
          </h2>
          <p className="text-white/70 text-sm max-w-sm mb-10">
            Communes, entreprises et administration technique réunies dans un espace de gestion unique et sécurisé.
          </p>

          <div className="space-y-4">
            {FEATURES.map((f) => (
              <div key={f.label} className="flex items-center gap-3 text-white/90">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <FontAwesomeIcon icon={f.icon} className="text-white" size="sm" />
                </div>
                <span className="text-sm font-medium">{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/40 text-xs">© {new Date().getFullYear()} MA COMMUNE — Tous droits réservés</p>
      </div>

      {/* Panneau de connexion */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-primary-light flex items-center justify-center">
              <FontAwesomeIcon icon={faBuilding} className="text-primary" />
            </div>
            <span className="font-extrabold tracking-wide text-lg text-gray-900">MA COMMUNE</span>
          </div>

          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Connexion</h1>
          <p className="text-sm text-gray-500 mb-8">Accédez à votre espace de gestion</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Téléphone</label>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
                <FontAwesomeIcon icon={faPhone} className="text-gray-400" size="sm" />
                <input
                  className="flex-1 outline-none text-sm bg-transparent"
                  placeholder="07 00 00 00 00"
                  autoComplete="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-gray-700">Mot de passe</label>
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:text-primary-dark">
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
                <FontAwesomeIcon icon={faLock} className="text-gray-400" size="sm" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="flex-1 outline-none text-sm bg-transparent"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-gray-400 hover:text-gray-600"
                  tabIndex={-1}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} size="sm" />
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-100 rounded-xl px-4 py-3 animate-fade-in">
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-red-500 mt-0.5" size="sm" />
                <p className="text-sm text-red-600 leading-snug">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark transition-colors text-white font-bold rounded-xl h-12 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <FontAwesomeIcon icon={faCircleNotch} spin />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          <p className="text-xs text-gray-400 text-center mt-10">
            Accès réservé aux agents communaux, entreprises partenaires et administrateurs.
          </p>
        </div>
      </div>
    </div>
  );
}
