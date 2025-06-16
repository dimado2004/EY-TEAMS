import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { Toaster } from 'react-hot-toast';
import { LayoutProvider, useLayout, ResponsiveContainer } from './contexts/LayoutContext';
import LoginForm from './components/auth/LoginForm';
import SignUpForm from './components/auth/SignUpForm';
import ForgotPasswordForm from './components/auth/ForgotPasswordForm';
import Dashboard from './components/Dashboard';
import LoadingSpinner from './components/LoadingSpinner';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Team from './components/Team';
import Products from './components/Products';
import Tasks from './components/Tasks';
import TaskForce from './components/TaskForce';
import WorkloadManager from './components/WorkloadManager';
import GamificationHub from './components/GamificationHub';
import CareerDevelopment from './components/CareerDevelopment';
import FeedbackSystem from './components/FeedbackSystem';
import WellnessTracker from './components/WellnessTracker';
import Calendar from './components/Calendar';
import InviteTeam from './components/InviteTeam';
import SecuritySettings from './components/settings/SecuritySettings';
import UserSettings from './components/settings/UserSettings';
import UserManagement from './components/settings/UserManagement';
import NotificationsPage from './components/NotificationsPage';
import ActivityLogs from './components/ActivityLogs';
import AttendanceManager from './components/AttendanceManager';
import ProductionDeployment from './components/ProductionDeployment';
import TeamGroupsManager from './components/TeamGroupsManager';
import ProjectMapping from './components/ProjectMapping';
import SprintManagement from './components/SprintManagement';
import NotificationCenter from './components/NotificationCenter';

const AppContent: React.FC = () => {
  const { currentUser, userProfile, loading } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('dashboard');
  const { isSidebarOpen, isMobile } = useLayout();

  if (loading) {
    return <LoadingSpinner />;
  }

  // Pages publiques qui ne nécessitent pas la barre latérale
  const publicPages = ['/login', '/signup', '/forgot-password'];
  const isPublicPage = publicPages.includes(location.pathname);

  if (!currentUser && !isPublicPage) {
    return <Navigate to="/login" replace />;
  }

  if (isPublicPage) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignUpForm />} />
          <Route path="/forgot-password" element={<ForgotPasswordForm />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <Toaster position="top-center" />
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Notification flottante */}
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-eyone-gray-dark dark:bg-gray-900 rounded-lg shadow-lg">
          <NotificationCenter />
        </div>
      </div>
      
      <main className={`min-h-screen transition-all duration-300 ${
        !isSidebarOpen || isMobile ? 'ml-0' : 'ml-64'
      }`}>
        <ResponsiveContainer>
          <Routes>
            {/* Routes principales */}
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/team" element={
              <ProtectedRoute>
                <Team />
              </ProtectedRoute>
            } />
            <Route path="/team/groups" element={
              <ProtectedRoute>
                <TeamGroupsManager />
              </ProtectedRoute>
            } />
            <Route path="/products" element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            } />
            <Route path="/project-mapping" element={
              <ProtectedRoute>
                <ProjectMapping />
              </ProtectedRoute>
            } />
            <Route path="/tasks" element={
              <ProtectedRoute>
                <Tasks />
              </ProtectedRoute>
            } />
            <Route path="/taskforce" element={
              <ProtectedRoute>
                <TaskForce />
              </ProtectedRoute>
            } />
            <Route path="/workload" element={
              <ProtectedRoute>
                <WorkloadManager />
              </ProtectedRoute>
            } />
            <Route path="/sprints" element={
              <ProtectedRoute>
                <SprintManagement />
              </ProtectedRoute>
            } />
            <Route path="/deployment" element={
              <ProtectedRoute>
                <ProductionDeployment />
              </ProtectedRoute>
            } />
            <Route path="/activity-logs" element={
              <ProtectedRoute>
                <ActivityLogs />
              </ProtectedRoute>
            } />
            <Route path="/attendance" element={
              <ProtectedRoute>
                <AttendanceManager />
              </ProtectedRoute>
            } />

            {/* Routes Fonctionnalités */}
            <Route path="/gamification" element={
              <ProtectedRoute>
                <GamificationHub />
              </ProtectedRoute>
            } />
            <Route path="/career" element={
              <ProtectedRoute>
                <CareerDevelopment />
              </ProtectedRoute>
            } />
            <Route path="/feedback" element={
              <ProtectedRoute>
                <FeedbackSystem />
              </ProtectedRoute>
            } />
            <Route path="/wellness" element={
              <ProtectedRoute>
                {userProfile && (
                  <WellnessTracker employeeId={userProfile.uid} surveys={[]} onSubmitSurvey={() => {}} />
                )}
              </ProtectedRoute>
            } />
            <Route path="/calendar" element={
              <ProtectedRoute>
                <Calendar />
              </ProtectedRoute>
            } />

            {/* Route des notifications */}
            <Route path="/notifications" element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            } />

            {/* Routes Paramètres */}
            <Route path="/settings/user" element={
              <ProtectedRoute>
                <UserSettings />
              </ProtectedRoute>
            } />
            <Route path="/settings/security" element={
              <ProtectedRoute>
                <SecuritySettings />
              </ProtectedRoute>
            } />
            <Route path="/settings/users" element={
              <ProtectedRoute requiredRole="superadmin">
                <UserManagement />
              </ProtectedRoute>
            } />
            <Route path="/invite" element={
              <ProtectedRoute>
                <InviteTeam />
              </ProtectedRoute>
            } />

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ResponsiveContainer>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LayoutProvider>
      <AppContent />
    </LayoutProvider>
  );
};

export default App;