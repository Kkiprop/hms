import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "./components/AppShell";
import { useAuth } from "./features/auth/useAuth";
import { AppointmentsPage } from "./pages/AppointmentsPage";
import { AdminOperationsPage } from "./pages/AdminOperationsPage";
import { BillingPage } from "./pages/BillingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EhrPage } from "./pages/EhrPage";
import { InventoryPage } from "./pages/InventoryPage";
import { LaboratoryPage } from "./pages/LaboratoryPage";
import { LoginPage } from "./pages/LoginPage";
import { PatientDetailPage } from "./pages/PatientDetailPage";
import { PatientsPage } from "./pages/PatientsPage";
import { PharmacyPage } from "./pages/PharmacyPage";
import { ReportsPage } from "./pages/ReportsPage";
import { StaffPage } from "./pages/StaffPage";

export default function App() {
  const { token, user } = useAuth();

  if (!token) {
    return <LoginPage />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/patients" element={<PatientsPage />} />
        <Route path="/patients/:patientId" element={<PatientDetailPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/ehr" element={<EhrPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/billing" element={<BillingPage />} />
        <Route path="/pharmacy" element={<PharmacyPage />} />
        <Route path="/laboratory" element={<LaboratoryPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/admin-ops" element={user?.role === "admin" ? <AdminOperationsPage /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}
