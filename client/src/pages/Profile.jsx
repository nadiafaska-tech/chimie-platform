import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import ProgressBar from '../components/ProgressBar';
import coursesData from '../data/cours.json';
import exercicesData from '../data/exercices.json';
import examensData from '../data/examens.json';
import qcmData from '../data/qcm.json';

const RESOURCE_ICONS = { cours: '📚', exercice: '✏️', examen: '📝', qcm: '🔘' };
const RESOURCE_COLORS = {
  cours: 'bg-blue-500', exercice: 'bg-purple-500', examen: 'bg-orange-500', qcm: 'bg-cyan-500'
};

const allResources = { cours: coursesData, exercice: exercicesData, examen: examensData, qcm: qcmData };

function getTitle(type, id) {
  const list = allResources[type] || [];
  return list.find(r => r.id === id)?.titre || id;
}

export default function Profile() {
  const { user, loading } = useAuth();
  const { t, tType, dateLocale } = useLanguage();
  const [progress, setProgress] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!user) return;
    axios.get('/api/progress/me')
      .then(({ data }) => setProgress(data))
      .catch(() => {})
      .finally(() => setFetching(false));
  }, [user]);

  if (loading || fetching) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="animate-spin w-10 h-10 border-4 border-navy-600 border-t-transparent rounded-full" />
    </div>
  );
  if (!user) return <Navigate to="/connexion" state={{ from: '/profil' }} />;

  const types = ['cours', 'exercice', 'examen', 'qcm'];
  const byType = Object.fromEntries(types.map(t => [t, progress.filter(p => p.resource_type === t)]));
  const totalByType = { cours: coursesData.length, exercice: exercicesData.length, examen: examensData.length, qcm: qcmData.length };
  const scoreItems = progress.filter(p => p.score != null);
  const avgScore = scoreItems.length > 0
    ? Math.round(scoreItems.reduce((acc, p) => acc + p.score, 0) / scoreItems.length)
    : null;
  const recent = [...progress].sort((a, b) => new Date(b.visited_at) - new Date(a.visited_at)).slice(0, 8);

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* En-tête profil */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-br from-navy-600 to-cyan-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-navy-800">{user.name}</h1>
              <p className="text-gray-500">{user.email}</p>
              <p className="text-sm text-gray-400 mt-1">
                {t('profile_since')} {new Date(user.created_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Statistiques globales */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {types.map(type => (
            <div key={type} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <div className={`w-10 h-10 ${RESOURCE_COLORS[type]} bg-opacity-10 rounded-lg flex items-center justify-center text-xl mb-3`}>
                {RESOURCE_ICONS[type]}
              </div>
              <p className="text-2xl font-bold text-navy-800">{byType[type].length}</p>
              <p className="text-gray-500 text-sm">{tType(type)} {t('profile_consulted')}</p>
            </div>
          ))}
        </motion.div>

        {/* Score moyen */}
        {avgScore !== null && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
            <h2 className="font-bold text-navy-800 text-lg mb-4">{t('profile_avg')}</h2>
            <div className="flex items-center gap-4">
              <div className={`text-4xl font-extrabold ${avgScore >= 70 ? 'text-green-600' : avgScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                {avgScore}%
              </div>
              <div className="flex-1">
                <ProgressBar
                  value={avgScore} max={100}
                  color={avgScore >= 70 ? 'bg-green-500' : avgScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}
                />
                <p className="text-gray-500 text-xs mt-1">
                  {t('profile_based')} {scoreItems.length} {t('profile_activities').replace('{s}', scoreItems.length > 1 ? 's' : '').replace('{y_ies}', scoreItems.length > 1 ? 'ies' : 'y')}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Progression par type */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
          <h2 className="font-bold text-navy-800 text-lg mb-6">{t('profile_progress')}</h2>
          <div className="space-y-5">
            {types.map(type => (
              <ProgressBar
                key={type}
                value={byType[type].length}
                max={totalByType[type]}
                label={`${RESOURCE_ICONS[type]} ${tType(type)} (${byType[type].length}/${totalByType[type]})`}
                color={RESOURCE_COLORS[type]}
              />
            ))}
          </div>
        </motion.div>

        {/* Activité récente */}
        {recent.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h2 className="font-bold text-navy-800 text-lg mb-6">{t('profile_recent')}</h2>
            <div className="space-y-3">
              {recent.map((p, i) => (
                <div key={i} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                  <span className="text-xl w-8 text-center">{RESOURCE_ICONS[p.resource_type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 text-sm truncate">{getTitle(p.resource_type, p.resource_id)}</p>
                    <p className="text-gray-400 text-xs">{tType(p.resource_type)}</p>
                  </div>
                  {p.score != null && (
                    <span className={`text-sm font-bold px-2 py-1 rounded-lg ${p.score >= 70 ? 'bg-green-100 text-green-700' : p.score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {p.score}%
                    </span>
                  )}
                  <span className="text-gray-400 text-xs whitespace-nowrap">
                    {new Date(p.visited_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {progress.length === 0 && (
          <div className="text-center py-16 text-gray-500 bg-white rounded-2xl shadow-sm">
            <div className="text-5xl mb-4">🚀</div>
            <p className="text-lg font-medium mb-2">{t('profile_empty_title')}</p>
            <p className="text-sm">{t('profile_empty_sub')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
