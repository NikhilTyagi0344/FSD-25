import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { useAuthStore } from './store/useAuthStore';

import { HomePage } from './pages/HomePage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ExploreInternshipsPage } from './pages/ExploreInternshipsPage';
import { InternshipDetailsPage } from './pages/InternshipDetailsPage';
import { PlacementDrivesPage } from './pages/PlacementDrivesPage';
import { PlacementDriveDetailsPage } from './pages/PlacementDriveDetailsPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { CompanyProfilePage } from './pages/CompanyProfilePage';
import { CareerResourcesPage } from './pages/CareerResourcesPage';
import { AboutPage } from './pages/AboutPage';
import { FaqPage } from './pages/FaqPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { ApplyPage } from './pages/ApplyPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { ApplicationDetailsPage } from './pages/ApplicationDetailsPage';
import { SavedOpportunitiesPage } from './pages/SavedOpportunitiesPage';
import { ResumeManagerPage } from './pages/ResumeManagerPage';
import { StudentInterviewsPage } from './pages/StudentInterviewsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { EditProfilePage } from './pages/EditProfilePage';
import { AccountSettingsPage } from './pages/AccountSettingsPage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageStudentsPage } from './pages/admin/ManageStudentsPage';
import { ManageCompaniesPage } from './pages/admin/ManageCompaniesPage';
import { ManageInternshipsPage } from './pages/admin/ManageInternshipsPage';
import { ManageDrivesPage } from './pages/admin/ManageDrivesPage';
import { ManageApplicationsPage } from './pages/admin/ManageApplicationsPage';
import { ScheduleInterviewsPage } from './pages/admin/ScheduleInterviewsPage';
import { PlacementAnalyticsPage } from './pages/admin/PlacementAnalyticsPage';

export default function App() {
  const { initAuth, clearSession } = useAuthStore();

  useEffect(() => {
    initAuth();
    const onUnauthorized = () => clearSession();
    window.addEventListener('interntrack:unauthorized', onUnauthorized);
    return () => window.removeEventListener('interntrack:unauthorized', onUnauthorized);
  }, [initAuth, clearSession]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        {/* Public & Shared Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/internships" element={<ExploreInternshipsPage />} />
          <Route path="/internships/:id" element={<InternshipDetailsPage />} />
          <Route path="/placement-drives" element={<PlacementDrivesPage />} />
          <Route path="/placement-drives/:id" element={<PlacementDriveDetailsPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyProfilePage />} />
          <Route path="/resources" element={<CareerResourcesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Student Application Form */}
          <Route
            path="/apply/:opportunityId"
            element={
              <ProtectedRoute role="student">
                <ApplyPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Protected Student Dashboard Routes */}
        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <DashboardLayout mode="student" />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="applications/:id" element={<ApplicationDetailsPage />} />
          <Route path="saved" element={<SavedOpportunitiesPage />} />
          <Route path="resumes" element={<ResumeManagerPage />} />
          <Route path="interviews" element={<StudentInterviewsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
          <Route path="profile/edit" element={<EditProfilePage />} />
          <Route path="settings" element={<AccountSettingsPage />} />
        </Route>

        {/* Protected Placement Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <DashboardLayout mode="admin" />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="students" element={<ManageStudentsPage />} />
          <Route path="companies" element={<ManageCompaniesPage />} />
          <Route path="internships" element={<ManageInternshipsPage />} />
          <Route path="placement-drives" element={<ManageDrivesPage />} />
          <Route path="applications" element={<ManageApplicationsPage />} />
          <Route path="interviews" element={<ScheduleInterviewsPage />} />
          <Route path="analytics" element={<PlacementAnalyticsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
