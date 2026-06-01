import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { useLanguage } from './context/LanguageContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Courses from './pages/Courses';
import Exercises from './pages/Exercises';
import Exams from './pages/Exams';
import QCMPage from './pages/QCM';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Dashboard from './pages/Dashboard';

function NotFoundText() {
  const { t } = useLanguage();
  return (
    <>
      <p className="text-gray-500 mb-6">{t('not_found')}</p>
      <a href="/" className="btn-primary">{t('back_home')}</a>
    </>
  );
}

function PrivateRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-10 h-10 border-4 border-navy-600 border-t-transparent rounded-full" />
    </div>
  );
  if (!user) return <Navigate to="/connexion" state={{ from: window.location.pathname }} />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  return children;
}

function AppLayout() {
  const { loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-navy-900">
      <div className="text-center">
        <div className="text-5xl mb-4">⚗</div>
        <div className="animate-spin w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cours" element={<Courses />} />
          <Route path="/exercices" element={<Exercises />} />
          <Route path="/examens" element={<Exams />} />
          <Route path="/qcm" element={<QCMPage />} />
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />
          <Route path="/profil" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />
          <Route path="/dashboard" element={
            <PrivateRoute adminOnly><Dashboard /></PrivateRoute>
          } />
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center text-center px-4 pt-20">
              <div>
                <div className="text-7xl mb-4">⚗️</div>
                <h1 className="text-4xl font-bold text-navy-800 mb-2">404</h1>
                <NotFoundText />
              </div>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppLayout />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
