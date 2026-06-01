import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CommentSection from '../components/CommentSection';
import examensData from '../data/examens.json';

const DISCIPLINES_FR = ['Chimie Générale', 'Chimie Organique', 'Chimie Inorganique', 'Chimie Analytique', 'Chimie Physique'];

const DISC_COLORS = {
  'Chimie Générale':    'bg-blue-100 text-blue-800',
  'Chimie Organique':   'bg-purple-100 text-purple-800',
  'Chimie Inorganique': 'bg-green-100 text-green-800',
  'Chimie Analytique':  'bg-orange-100 text-orange-800',
  'Chimie Physique':    'bg-cyan-100 text-cyan-800',
};

function MarkdownText({ text }) {
  const parts = text.split('\n');
  return (
    <div className="space-y-2 text-gray-700 leading-relaxed">
      {parts.map((line, i) => {
        if (!line.trim()) return <br key={i} />;
        let rendered = line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/_(.*?)_/g, '<em>$1</em>');
        if (line.startsWith('**') && line.endsWith('**')) {
          return <h3 key={i} className="font-bold text-navy-800 text-base mt-4 mb-2" dangerouslySetInnerHTML={{ __html: rendered }} />;
        }
        if (/^\d+\./.test(line) || line.startsWith('-')) {
          return <p key={i} className="ml-4 text-sm" dangerouslySetInnerHTML={{ __html: rendered }} />;
        }
        return <p key={i} className="text-sm" dangerouslySetInnerHTML={{ __html: rendered }} />;
      })}
    </div>
  );
}

export default function Exams() {
  const { user, trackProgress } = useAuth();
  const { t, tDisc } = useLanguage();
  const [discipline, setDiscipline] = useState('');
  const [selected, setSelected] = useState(null);
  const [showSolution, setShowSolution] = useState(false);

  const filtered = examensData.filter(e => (!discipline || e.discipline === discipline));

  const openExam = (exam) => {
    setSelected(exam);
    setShowSolution(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (user) trackProgress('examen', exam.id, { completed: true });
  };

  if (selected) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-navy-600 hover:text-navy-800 mb-6 group transition-colors">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            {t('exams_back')}
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`badge ${DISC_COLORS[selected.discipline] || 'bg-gray-100 text-gray-800'}`}>{tDisc(selected.discipline)}</span>
              {selected.duree && <span className="badge bg-gray-100 text-gray-700">⏱ {selected.duree}</span>}
            </div>
            <h1 className="text-2xl font-bold text-navy-800 mb-8">{selected.titre}</h1>

            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6">
              <h2 className="font-bold text-navy-800 text-lg mb-4">{t('exams_subject')}</h2>
              <MarkdownText text={selected.sujet} />
            </div>

            <div className="text-center mb-6">
              <button
                onClick={() => setShowSolution(!showSolution)}
                className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  showSolution
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                {showSolution ? t('exams_hide') : t('exams_reveal')}
              </button>
            </div>

            <AnimatePresence>
              {showSolution && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="bg-green-50 rounded-xl p-6 border border-green-200">
                    <h2 className="font-bold text-green-800 text-lg mb-4">{t('exams_solution')}</h2>
                    <MarkdownText text={selected.solution} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <CommentSection resourceType="examen" resourceId={selected.id} />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="bg-gradient-to-br from-orange-700 to-red-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">{t('exams_heading')}</h1>
          <p className="text-gray-200 text-lg">
            {filtered.length} {t('exams_available').replace('{n}', '').replace(/\{s\}/g, filtered.length > 1 ? 's' : '').trim()}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-3">{t('filter_discipline')}</label>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setDiscipline('')} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${!discipline ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {t('filter_all')}
            </button>
            {DISCIPLINES_FR.map(d => (
              <button key={d} onClick={() => setDiscipline(discipline === d ? '' : d)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${discipline === d ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {tDisc(d)}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <div className="text-5xl mb-4">🔍</div>
            <p>{t('exams_empty')}</p>
            <button onClick={() => setDiscipline('')} className="mt-4 text-cyan-600 hover:underline">{t('filter_reset')}</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((exam, i) => (
              <motion.button
                key={exam.id}
                onClick={() => openExam(exam)}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card text-left p-6 group w-full"
              >
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`badge ${DISC_COLORS[exam.discipline] || 'bg-gray-100 text-gray-800'}`}>{tDisc(exam.discipline)}</span>
                  {exam.duree && <span className="badge bg-gray-100 text-gray-600">⏱ {exam.duree}</span>}
                </div>
                <h3 className="font-bold text-navy-800 text-lg mb-3 group-hover:text-orange-700 transition-colors">
                  {exam.titre}
                </h3>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">{t('exams_corrected')}</span>
                  <span className="text-orange-600 text-sm font-medium">{t('exams_see')}</span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
