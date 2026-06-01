import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { t, lang, toggle } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/cours',     label: t('nav_courses')   },
    { to: '/exercices', label: t('nav_exercises')  },
    { to: '/examens',   label: t('nav_exams')      },
    { to: '/qcm',       label: t('nav_qcm')        },
  ];

  const isHome = location.pathname === '/';
  const bg = scrolled || !isHome ? 'bg-navy-800 shadow-lg' : 'bg-transparent';

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${bg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <img src="/logo-compact.svg" alt="ChemConnect" className="h-16 w-auto" />
          </Link>

          {/* Liens desktop */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${location.pathname.startsWith(to)
                    ? 'bg-cyan-500 text-white'
                    : 'text-gray-200 hover:bg-white/10 hover:text-white'}`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Auth + langue desktop */}
          <div className="hidden md:flex items-center gap-3">
            {/* Bouton langue */}
            <button
              onClick={toggle}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-white/20 text-gray-200 hover:bg-white/10 hover:text-white text-xs font-semibold transition-all"
              title={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
            >
              <span className={lang === 'fr' ? 'text-white' : 'text-gray-400'}>FR</span>
              <span className="text-gray-500 mx-0.5">/</span>
              <span className={lang === 'en' ? 'text-white' : 'text-gray-400'}>EN</span>
            </button>

            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/dashboard" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors">
                    {t('nav_dashboard')}
                  </Link>
                )}
                <Link to="/profil" className="flex items-center gap-2 text-gray-200 hover:text-white transition-colors">
                  <div className="w-8 h-8 bg-cyan-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm">{user.name}</span>
                </Link>
                <button onClick={handleLogout} className="text-gray-400 hover:text-white text-sm transition-colors">
                  {t('nav_logout')}
                </button>
              </>
            ) : (
              <>
                <Link to="/connexion" className="text-gray-200 hover:text-white text-sm font-medium transition-colors">
                  {t('nav_login')}
                </Link>
                <Link to="/inscription" className="btn-cyan text-sm py-2 px-4">
                  {t('nav_register')}
                </Link>
              </>
            )}
          </div>

          {/* Burger mobile */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-white p-2"
          >
            <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <div className={`w-6 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-navy-800 border-t border-white/10"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {navLinks.map(({ to, label }) => (
                <Link key={to} to={to} className="text-gray-200 hover:text-white py-2 px-3 rounded-lg hover:bg-white/10">
                  {label}
                </Link>
              ))}
              <div className="border-t border-white/10 mt-2 pt-2 flex flex-col gap-1">
                {/* Langue toggle mobile */}
                <button
                  onClick={toggle}
                  className="text-left text-gray-300 py-2 px-3 hover:text-white text-sm"
                >
                  {lang === 'fr' ? '🇬🇧 Switch to English' : '🇫🇷 Passer en français'}
                </button>
                {user ? (
                  <>
                    <Link to="/profil" className="block text-gray-200 py-2 px-3 hover:text-white">{t('nav_profile')}</Link>
                    {user.role === 'admin' && (
                      <Link to="/dashboard" className="block text-cyan-400 py-2 px-3">{t('nav_dashboard')}</Link>
                    )}
                    <button onClick={handleLogout} className="block text-gray-400 py-2 px-3 hover:text-white text-left">
                      {t('nav_logout')}
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/connexion" className="block text-gray-200 py-2 px-3 hover:text-white">{t('nav_login')}</Link>
                    <Link to="/inscription" className="block text-cyan-400 py-2 px-3">{t('nav_register')}</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
