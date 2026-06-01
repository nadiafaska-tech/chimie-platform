import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

// French discipline keys (match data files)
const DISC_FR = [
  { key: 'Chimie Générale',    icon: '⚗️', color: 'from-blue-500 to-blue-700' },
  { key: 'Chimie Organique',   icon: '🧪', color: 'from-purple-500 to-purple-700' },
  { key: 'Chimie Inorganique', icon: '🔬', color: 'from-green-500 to-green-700' },
  { key: 'Chimie Analytique',  icon: '📊', color: 'from-orange-500 to-orange-700' },
  { key: 'Chimie Physique',    icon: '⚡', color: 'from-cyan-500 to-cyan-700' },
];

const FEAT_KEYS = ['feat1', 'feat2', 'feat3', 'feat4'];
const FEAT_ICONS = ['📚', '✏️', '📝', '🔘'];

function FloatingAtom({ x, y, size, delay, color }) {
  return (
    <motion.div
      className="absolute rounded-full opacity-20"
      style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, background: color }}
      animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 6 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

function MoleculeAnimation() {
  const atoms = [
    { x: 10, y: 20, size: 60, delay: 0,   color: '#22d3ee' },
    { x: 80, y: 15, size: 40, delay: 1,   color: '#818cf8' },
    { x: 60, y: 70, size: 80, delay: 2,   color: '#34d399' },
    { x: 25, y: 75, size: 30, delay: 0.5, color: '#fb923c' },
    { x: 90, y: 55, size: 50, delay: 1.5, color: '#22d3ee' },
    { x: 45, y: 35, size: 20, delay: 3,   color: '#f472b6' },
  ];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {atoms.map((a, i) => <FloatingAtom key={i} {...a} />)}
      <svg className="absolute inset-0 w-full h-full opacity-10">
        <line x1="15%" y1="22%" x2="28%" y2="76%" stroke="#22d3ee" strokeWidth="2" />
        <line x1="82%" y1="17%" x2="63%" y2="72%" stroke="#818cf8" strokeWidth="2" />
        <line x1="48%" y1="37%" x2="90%" y2="57%" stroke="#34d399" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

const fadeUp = {
  hidden:  { opacity: 0, y: 40 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' } }),
};

export default function Home() {
  const { user } = useAuth();
  const { t, tDisc, tDiscDesc } = useLanguage();
  const [stats, setStats] = useState({ courses: 6, exercises: 4, exams: 3, students: '...' });

  useEffect(() => {
    axios.get('/api/progress/stats').then(({ data }) => {
      setStats(prev => ({ ...prev, students: data.globalStats?.total_students || 0 }));
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      {/* HERO */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/proxy/-KNyY2FvXjwZQhoP1buYr8_l3xLxCx_duMxfNfE56EiOXhZ1DF3WybvOKVr4krcfazlmzeq2Dh4OcMEXlLkd45j4JfU')" }}
        />
        <div className="absolute inset-0 bg-navy-900/70" />
        <MoleculeAnimation />
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full text-cyan-300 text-sm font-medium mb-6 border border-white/20"
          >
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
            {t('home_badge')}
          </motion.div>

          <motion.h1
            variants={fadeUp} initial="hidden" animate="visible" custom={1}
            className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight"
          >
            {t('home_title_pre')}{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {t('home_title_hl')}
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp} initial="hidden" animate="visible" custom={2}
            className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            {t('home_subtitle')}
          </motion.p>

          <motion.div
            variants={fadeUp} initial="hidden" animate="visible" custom={3}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            {user ? (
              <Link to="/cours" className="btn-cyan text-lg py-3 px-8 rounded-xl">
                {t('home_cta_courses')}
              </Link>
            ) : (
              <>
                <Link to="/inscription" className="btn-cyan text-lg py-3 px-8 rounded-xl">
                  {t('home_cta_free')}
                </Link>
                <Link to="/connexion" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-lg py-3 px-8 rounded-xl transition-all">
                  {t('home_cta_login')}
                </Link>
              </>
            )}
          </motion.div>

          {/* Statistiques */}
          <motion.div
            variants={fadeUp} initial="hidden" animate="visible" custom={4}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { val: stats.courses,   label: t('home_stat_courses')   },
              { val: stats.exercises, label: t('home_stat_exercises')  },
              { val: stats.exams,     label: t('home_stat_exams')      },
              { val: stats.students,  label: t('home_stat_students')   },
            ].map(({ val, label }) => (
              <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
                <div className="text-3xl font-bold text-white">{val}</div>
                <div className="text-gray-400 text-sm">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2">
            <div className="w-1 h-3 bg-white/50 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* DISCIPLINES */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-bold text-navy-800 mb-4">{t('home_disc_title')}</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">{t('home_disc_sub')}</p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {DISC_FR.map((d, i) => (
              <motion.div
                key={d.key}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i}
              >
                <Link
                  to={`/cours?discipline=${encodeURIComponent(d.key)}`}
                  className="block card p-6 text-center group hover:-translate-y-1 transition-transform duration-200"
                >
                  <div className={`w-14 h-14 bg-gradient-to-br ${d.color} rounded-xl flex items-center justify-center text-2xl mb-4 mx-auto shadow-lg group-hover:scale-110 transition-transform`}>
                    {d.icon}
                  </div>
                  <h3 className="font-semibold text-navy-800 text-sm mb-1">{tDisc(d.key)}</h3>
                  <p className="text-gray-500 text-xs">{tDiscDesc(d.key)}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FONCTIONNALITÉS */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }}
            variants={fadeUp}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-bold text-navy-800 mb-4">{t('home_feat_title')}</h2>
            <p className="text-gray-600 text-lg">{t('home_feat_sub')}</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEAT_KEYS.map((k, i) => (
              <motion.div
                key={k}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i}
                className="card p-6"
              >
                <div className="text-4xl mb-4">{FEAT_ICONS[i]}</div>
                <h3 className="font-bold text-navy-800 text-lg mb-2">{t(`${k}_title`)}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{t(`${k}_desc`)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      {!user && (
        <section className="py-20 bg-gradient-to-r from-navy-800 to-navy-700 text-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <h2 className="text-4xl font-bold mb-4">{t('home_cta2_title')}</h2>
              <p className="text-gray-300 text-lg mb-8">{t('home_cta2_sub')}</p>
              <Link to="/inscription" className="btn-cyan text-lg py-3 px-10 rounded-xl">
                {t('home_cta2_btn')}
              </Link>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}
