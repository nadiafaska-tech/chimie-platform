import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CommentSection from '../components/CommentSection';
import coursesData from '../data/cours.json';

const DISCIPLINES_FR = ['Chimie Générale', 'Chimie Organique', 'Chimie Inorganique', 'Chimie Analytique', 'Chimie Physique'];

const DISC_COLORS = {
  'Chimie Générale':    'bg-blue-50 text-blue-700 border-blue-200',
  'Chimie Organique':   'bg-purple-50 text-purple-700 border-purple-200',
  'Chimie Inorganique': 'bg-green-50 text-green-700 border-green-200',
  'Chimie Analytique':  'bg-orange-50 text-orange-700 border-orange-200',
  'Chimie Physique':    'bg-cyan-50 text-cyan-700 border-cyan-200',
};

function pl(n, singular, plural) {
  return n === 1 ? singular : plural;
}

export default function Courses() {
  const { user, trackProgress } = useAuth();
  const { t, tDisc } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const [discipline, setDiscipline] = useState(searchParams.get('discipline') || '');
  const [selectedCours, setSelectedCours] = useState(null);
  const [openChapitres, setOpenChapitres] = useState({});

  const filtered = coursesData.filter(c => (!discipline || c.discipline === discipline));

  const openCours = (cours) => {
    setSelectedCours(cours);
    setOpenChapitres({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (user) trackProgress('cours', cours.id, { completed: true });
  };

  useEffect(() => {
    const params = {};
    if (discipline) params.discipline = discipline;
    setSearchParams(params);
  }, [discipline, setSearchParams]);

  if (selectedCours) {
    const n = selectedCours.chapitres.length;
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <button
            onClick={() => setSelectedCours(null)}
            className="flex items-center gap-2 text-navy-600 hover:text-navy-800 mb-6 group transition-colors"
          >
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            {t('courses_back')}
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`badge border ${DISC_COLORS[selectedCours.discipline]}`}>{tDisc(selectedCours.discipline)}</span>
            </div>
            <h1 className="text-3xl font-bold text-navy-800 mb-3">{selectedCours.titre}</h1>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">{selectedCours.description}</p>

            <div className="space-y-4">
              {selectedCours.chapitres.map((ch, i) => (
                <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenChapitres(prev => ({ ...prev, [i]: !prev[i] }))}
                    className="w-full flex justify-between items-center p-5 text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 bg-navy-100 text-navy-700 rounded-full flex items-center justify-center text-sm font-bold">
                        {i + 1}
                      </span>
                      <span className="font-semibold text-navy-800">{ch.titre}</span>
                    </div>
                    <span className={`text-gray-400 transition-transform duration-300 ${openChapitres[i] ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  <AnimatePresence>
                    {openChapitres[i] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 border-t border-gray-100 bg-gray-50">
                          <p className="text-gray-700 leading-relaxed pt-4 whitespace-pre-line">{ch.contenu}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <CommentSection resourceType="cours" resourceId={selectedCours.id} />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="bg-gradient-to-br from-navy-800 to-navy-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold mb-2">{t('courses_heading')}</h1>
            <p className="text-gray-300 text-lg">
              {filtered.length} {t('courses_available').replace('{n}', '').replace('{s}', filtered.length > 1 ? 's' : '').trim()}
              {!user && (
                <span className="ml-2 text-cyan-300">
                  {t('courses_login_tip').split('Connectez-vous').length > 1 ? (
                    <>— <Link to="/connexion" className="underline">
                      {t('nav_login')}
                    </Link>{' '}{t('courses_login_tip').replace('— Connectez-vous', '').replace('— Log in', '')}</>
                  ) : t('courses_login_tip')}
                </span>
              )}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-3">{t('filter_discipline')}</label>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setDiscipline('')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!discipline ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {t('filter_all')}
            </button>
            {DISCIPLINES_FR.map(d => (
              <button
                key={d} onClick={() => setDiscipline(discipline === d ? '' : d)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${discipline === d ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              >
                {tDisc(d)}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg">{t('courses_empty')}</p>
            <button onClick={() => setDiscipline('')} className="mt-4 text-cyan-600 hover:underline">
              {t('filter_reset')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cours, i) => {
              const n = cours.chapitres.length;
              return (
                <motion.button
                  key={cours.id}
                  onClick={() => openCours(cours)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card text-left p-6 w-full group"
                >
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`badge border ${DISC_COLORS[cours.discipline]}`}>{tDisc(cours.discipline)}</span>
                  </div>
                  <h3 className="font-bold text-navy-800 text-lg mb-2 group-hover:text-cyan-700 transition-colors">
                    {cours.titre}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">{cours.description}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {n} {t('courses_chapters').replace('{n}', '').replace('{s}', n > 1 ? 's' : '').trim()}
                    </span>
                    <span className="text-cyan-600 text-sm font-medium group-hover:translate-x-1 transition-transform inline-block">
                      {t('courses_read')}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
