import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { ReferralForm } from "./pages/ReferralForm";
import { ReferralList } from "./pages/ReferralList";
import { ReferralDetail } from "./pages/ReferralDetail";
import { HRConsole } from "./pages/HRConsole";
import { MentorConsole } from "./pages/MentorConsole";
import { MentorMyInterns } from "./pages/MentorMyInterns";
import { MentorInternDetail } from "./pages/MentorInternDetail";
import { AIAssistant } from "./pages/AIAssistant";
import { EmailLogs } from "./pages/EmailLogs";
import { JoiningForm } from "./pages/JoiningForm";
import { AcceptanceGates } from "./pages/AcceptanceGates";
import { CertificateRequest } from "./pages/CertificateRequest";
import { useAuth } from "./store/auth";

function Guard({ children }: { children: JSX.Element }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Guard><Layout><Dashboard /></Layout></Guard>} />
      <Route path="/dashboard" element={<Guard><Layout><Dashboard /></Layout></Guard>} />
      <Route path="/referrals" element={<Guard><Layout><ReferralList /></Layout></Guard>} />
      <Route path="/referrals/new" element={<Guard><Layout><ReferralForm /></Layout></Guard>} />
      <Route path="/referrals/:id" element={<Guard><Layout><ReferralDetail /></Layout></Guard>} />
      <Route path="/referrals/:id/edit" element={<Guard><Layout><ReferralForm /></Layout></Guard>} />
      <Route path="/referrals/:id/joining" element={<Guard><Layout><JoiningForm /></Layout></Guard>} />
      <Route path="/referrals/:id/acknowledge" element={<Guard><Layout><AcceptanceGates /></Layout></Guard>} />
      <Route path="/referrals/:id/certificate" element={<Guard><Layout><CertificateRequest /></Layout></Guard>} />
      <Route path="/hr" element={<Guard><Layout><HRConsole /></Layout></Guard>} />
      <Route path="/mentor" element={<Guard><Layout><MentorConsole /></Layout></Guard>} />
      <Route path="/mentor/interns" element={<Guard><Layout><MentorMyInterns /></Layout></Guard>} />
      <Route path="/mentor/interns/:rid" element={<Guard><Layout><MentorInternDetail /></Layout></Guard>} />
      <Route path="/assistant" element={<Guard><Layout><AIAssistant /></Layout></Guard>} />
      <Route path="/emails" element={<Guard><Layout><EmailLogs /></Layout></Guard>} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}
