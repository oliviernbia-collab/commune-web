import { useState } from 'react';
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faLock, faKey, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const telephone = (location.state as { telephone?: string } | null)?.telephone;
  const { resetPassword, loading, error } = useAuthStore();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!telephone) return <Navigate to="/forgot-password" replace />;

  const canSubmit = code.trim().length === 6 && password.length >= 6 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await resetPassword(telephone, code.trim(), password);
      navigate('/', { replace: true });
    } catch {
      // erreur affichée via le store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-light flex items-center justify-center mb-4">
            <FontAwesomeIcon icon={faBuilding} size="lg" className="text-primary" />
          </div>
          <h1 className="text-xl font-extrabold text-gray-900">Nouveau mot de passe</h1>
          <p className="text-sm text-gray-500 mt-1 text-center">Entrez le code envoyé au {telephone} et choisissez un nouveau mot de passe</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12">
            <FontAwesomeIcon icon={faKey} className="text-gray-400" size="sm" />
            <input
              className="flex-1 outline-none text-sm"
              placeholder="Code à 6 chiffres"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
            />
          </div>
          <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12">
            <FontAwesomeIcon icon={faLock} className="text-gray-400" size="sm" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="flex-1 outline-none text-sm"
              placeholder="Nouveau mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="text-gray-400 hover:text-gray-600" tabIndex={-1}>
              <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} size="sm" />
            </button>
          </div>
          <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12">
            <FontAwesomeIcon icon={faLock} className="text-gray-400" size="sm" />
            <input
              type={showPassword ? 'text' : 'password'}
              className="flex-1 outline-none text-sm"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading || !canSubmit}
            className="w-full bg-primary hover:bg-primary-dark transition-colors text-white font-bold rounded-xl h-12 disabled:opacity-50"
          >
            {loading ? '...' : 'Réinitialiser'}
          </button>

          <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-primary">
            Retour à la connexion
          </Link>
        </form>
      </div>
    </div>
  );
}
