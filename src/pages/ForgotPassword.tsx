import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBuilding, faPhone } from '@fortawesome/free-solid-svg-icons';
import { useAuthStore } from '@/store/authStore';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { forgotPassword, loading, error } = useAuthStore();
  const [telephone, setTelephone] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await forgotPassword(telephone);
      navigate('/reset-password', { state: { telephone } });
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
          <h1 className="text-xl font-extrabold text-gray-900">Mot de passe oublié</h1>
          <p className="text-sm text-gray-500 mt-1 text-center">Entrez votre numéro de téléphone pour recevoir un code de vérification</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 h-12">
            <FontAwesomeIcon icon={faPhone} className="text-gray-400" size="sm" />
            <input
              className="flex-1 outline-none text-sm"
              placeholder="Téléphone"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark transition-colors text-white font-bold rounded-xl h-12 disabled:opacity-50"
          >
            {loading ? '...' : 'Envoyer le code'}
          </button>

          <Link to="/login" className="block text-center text-sm text-gray-500 hover:text-primary">
            Retour à la connexion
          </Link>
        </form>
      </div>
    </div>
  );
}
