import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { I18nProvider } from './context/I18nContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';

import AuthPage from './pages/AuthPage';
import StudentDashboard from './pages/StudentDashboard';
import GalaxyPage from './pages/GalaxyPage';
import CurriculumPage from './pages/CurriculumPage';
import TopicPage from './pages/TopicPage';
import QuizzesPage from './pages/QuizzesPage';
import GamesPage from './pages/GamesPage';
import AiTutorPage from './pages/AiTutorPage';
import ParentDashboard from './pages/ParentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SearchPage from './pages/SearchPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

function Protected({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Launching EduQuest...</div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Layout>{children}</Layout>;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === 'PARENT') return <Navigate to="/parent" replace />;
  if (user.role === 'TEACHER') return <Navigate to="/teacher" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  return <Navigate to="/student" replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/" element={<HomeRedirect />} />
              <Route path="/student" element={<Protected><StudentDashboard /></Protected>} />
              <Route path="/galaxy" element={<Protected><GalaxyPage /></Protected>} />
              <Route path="/curriculum" element={<Protected><CurriculumPage /></Protected>} />
              <Route path="/topic/:topicId" element={<Protected><TopicPage /></Protected>} />
              <Route path="/quizzes" element={<Protected><QuizzesPage /></Protected>} />
              <Route path="/games" element={<Protected><GamesPage /></Protected>} />
              <Route path="/ai-tutor" element={<Protected roles={['STUDENT']}><AiTutorPage /></Protected>} />
              <Route path="/parent" element={<Protected roles={['PARENT', 'ADMIN']}><ParentDashboard /></Protected>} />
              <Route path="/teacher" element={<Protected roles={['TEACHER', 'ADMIN']}><TeacherDashboard /></Protected>} />
              <Route path="/admin" element={<Protected roles={['ADMIN']}><AdminDashboard /></Protected>} />
              <Route path="/search" element={<Protected><SearchPage /></Protected>} />
              <Route path="/notifications" element={<Protected><NotificationsPage /></Protected>} />
              <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
