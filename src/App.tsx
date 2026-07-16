import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { ToastProvider } from '@/components/Toast';
import { connectSocket, disconnectSocket } from '@/services/socket';
import Login from '@/pages/Login';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import Actualites from '@/pages/Actualites';
import Travaux from '@/pages/Travaux';
import Evenements from '@/pages/Evenements';
import Signalements from '@/pages/Signalements';
import Documents from '@/pages/Documents';
import Taxes from '@/pages/Taxes';
import Urgences from '@/pages/Urgences';
import NumerosUtiles from '@/pages/NumerosUtiles';
import Entreprises from '@/pages/Entreprises';
import Chatbot from '@/pages/Chatbot';
import Statistiques from '@/pages/Statistiques';
import Agents from '@/pages/Agents';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';
import EntrepriseLayout from '@/layouts/EntrepriseLayout';
import AdminCommunes from '@/pages/admin/Communes';
import AdminAnnuaire from '@/pages/admin/Annuaire';
import AdminPublicite from '@/pages/admin/Publicite';
import AdminWave from '@/pages/admin/Wave';
import AdminMaintenance from '@/pages/admin/Maintenance';
import AdminSupport from '@/pages/admin/Support';
import AdminLogs from '@/pages/admin/Logs';
import EntrepriseDashboard from '@/pages/entreprise/Dashboard';
import EntrepriseProfil from '@/pages/entreprise/Profil';
import EntrepriseEmployes from '@/pages/entreprise/Employes';
import EntrepriseOffres from '@/pages/entreprise/Offres';
import EntrepriseCandidatures from '@/pages/entreprise/Candidatures';
import EntrepriseMessagerie from '@/pages/entreprise/Messagerie';
import EntrepriseStatistiques from '@/pages/entreprise/Statistiques';
import EntrepriseFacturation from '@/pages/entreprise/Facturation';
import EntreprisePublicite from '@/pages/entreprise/Publicite';

export default function App() {
  const { loadUser, user } = useAuthStore();

  useEffect(() => { loadUser(); }, [loadUser]);

  // Connexion Socket.IO pour le temps réel (messagerie, files d'attente admin) :
  // une seule connexion pour toute l'app tant qu'une session est active.
  useEffect(() => {
    if (!user) { disconnectSocket(); return; }
    connectSocket();
    return () => disconnectSocket();
  }, [user?.id]);

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          {user?.role === 'admin_technique' ? (
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/admin/communes" replace />} />
              <Route path="/admin/communes" element={<AdminCommunes />} />
              <Route path="/admin/annuaire" element={<AdminAnnuaire />} />
              <Route path="/admin/publicite" element={<AdminPublicite />} />
              <Route path="/admin/wave" element={<AdminWave />} />
              <Route path="/admin/maintenance" element={<AdminMaintenance />} />
              <Route path="/admin/logs" element={<AdminLogs />} />
              <Route path="/admin/support" element={<AdminSupport />} />
            </Route>
          ) : user?.role === 'entreprise' ? (
            <Route element={<EntrepriseLayout />}>
              <Route path="/" element={<EntrepriseDashboard />} />
              <Route path="/profil" element={<EntrepriseProfil />} />
              <Route path="/employes" element={<EntrepriseEmployes />} />
              <Route path="/offres" element={<EntrepriseOffres />} />
              <Route path="/candidatures" element={<EntrepriseCandidatures />} />
              <Route path="/messagerie" element={<EntrepriseMessagerie />} />
              <Route path="/statistiques" element={<EntrepriseStatistiques />} />
              <Route path="/facturation" element={<EntrepriseFacturation />} />
              <Route path="/publicite" element={<EntreprisePublicite />} />
            </Route>
          ) : (
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/actualites" element={<Actualites />} />
              <Route path="/travaux" element={<Travaux />} />
              <Route path="/evenements" element={<Evenements />} />
              <Route path="/signalements" element={<Signalements />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/taxes" element={<Taxes />} />
              <Route path="/urgences" element={<Urgences />} />
              <Route path="/numeros-utiles" element={<NumerosUtiles />} />
              <Route path="/entreprises" element={<Entreprises />} />
              <Route path="/chatbot" element={<Chatbot />} />
              <Route path="/statistiques" element={<Statistiques />} />
              <Route path="/agents" element={<Agents />} />
            </Route>
          )}
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
