import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CommentSection from '../components/CommentSection';
import exercicesData from '../data/exercices.json';

const DISCIPLINES_FR = ['Chimie Générale', 'Chimie Organique', 'Chimie Inorganique', 'Chimie Analytique', 'Chimie Physique'];

const DISC_COLORS = {
  'Chimie Générale':    'bg-blue-100 text-blue-800',
  'Chimie Organique':   'bg-purple-100 text-purple-800',
  'Chimie Inorganique': 'bg-green-100 text-green-800',
  'Chimie Analytique':  'bg-orange-100 text-orange-800',
  'Chimie Physique':    'bg-cyan-100 text-cyan-800',
};

export default function Exercises() {
  const { user, trackProgress } = useAuth();
  const { t, tDisc } = useLanguage();
  const [discipline, setDiscipline] = useState('');
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const filtered = exercicesData.filter(e => (!discipline || e.discipline === discipline));

  const openExercice = (ex) => {
    setSelected(ex);
    setAnswers({});
    setResults({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (user) trackProgress('exercice', ex.id);
  };

  const handleAnswer = (qi, value) => {
    if (results[qi] !== undefined) return;
    setAnswers(prev => ({ ...prev, [qi]: value }));
  };

  const checkAnswer = (qi) => {
    const q = selected.questions[qi];
    const ans = (answers[qi] || '').trim().toLowerCase();
    const correct = q.reponse_correcte.toLowerCase();
    const isCorrect = ans === correct || correct.includes(ans) || ans.includes(correct.split(' ')[0]);
    setResults(prev => ({ ...prev, [qi]: isCorrect }));
    return isCorrect;
  };

  const submitAll = () => {
    const newResults = {};
    selected.questions.forEach((q, i) => {
      const ans = (answers[i] || '').trim().toLowerCase();
      const correct = q.reponse_correcte.toLowerCase();
      newResults[i] = ans === correct || correct.includes(ans) || ans.includes(correct.split(' ')[0]);
    });
    setResults(newResults);
    setSubmitted(true);
    const score = Object.values(newResults).filter(Boolean).length;
    const total = selected.questions.length;
    if (user) trackProgress('exercice', selected.id, { score: Math.round((score / total) * 100), completed: true });
  };

  const score = Object.values(results).filter(Boolean).length;

  if (selected) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-navy-600 hover:text-navy-800 mb-6 group transition-colors">
            <span className="group-hover:-translate-x-1 transition-transform">←</span>
            {t('exercises_back')}
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className={`badge ${DISC_COLORS[selected.discipline] || 'bg-gray-100 text-gray-800'}`}>{tDisc(selected.discipline)}</span>
            </div>
            <h1 className="text-2xl font-bold text-navy-800 mb-6">{selected.titre}</h1>

            {submitted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className={`rounded-xl p-5 mb-8 text-center ${score === selected.questions.length ? 'bg-green-50 border border-green-200' : score > selected.questions.length / 2 ? 'bg-yellow-50 border border-yellow-200' : 'bg-red-50 border border-red-200'}`}
              >
                <div className="text-4xl mb-2">
                  {score === selected.questions.length ? '🎉' : score > selected.questions.length / 2 ? '👍' : '💪'}
                </div>
                <p className="text-2xl font-bold text-gray-800">{score} / {selected.questions.length}</p>
                <p className="text-gray-600 mt-1">
                  {score === selected.questions.length ? t('exercises_score_perfect') :
                   score > selected.questions.length / 2 ? t('exercises_score_good') :
                   t('exercises_score_low')}
                </p>
              </motion.div>
            )}

            <div className="space-y-6">
              {selected.questions.map((q, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`border-2 rounded-xl p-5 transition-colors ${
                    results[i] === true ? 'border-green-300 bg-green-50' :
                    results[i] === false ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                >
                  <p className="font-semibold text-navy-800 mb-3">
                    <span className="text-cyan-600 mr-2">Q{i + 1}.</span>
                    {q.enonce}
                  </p>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={answers[i] || ''}
                      onChange={e => handleAnswer(i, e.target.value)}
                      placeholder={t('exercises_ph')}
                      disabled={results[i] !== undefined}
                      className={`input-field flex-1 ${results[i] !== undefined ? 'opacity-70 cursor-not-allowed' : ''}`}
                      onKeyDown={e => e.key === 'Enter' && !submitted && checkAnswer(i)}
                    />
                    {!submitted && results[i] === undefined && (
                      <button
                        onClick={() => checkAnswer(i)}
                        disabled={!answers[i]?.trim()}
                        className="btn-primary whitespace-nowrap disabled:opacity-50"
                      >
                        {t('exercises_check')}
                      </button>
                    )}
                  </div>

                  <AnimatePresence>
                    {results[i] !== undefined && (
                      <motion.div
                        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                        className={`mt-3 rounded-lg p-3 text-sm ${results[i] ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                      >
                        <span className="font-bold mr-1">
                          {results[i] ? t('exercises_correct') : t('exercises_incorrect')}
                        </span>
                        {!results[i] && <span>{t('exercises_expected')} <strong>{q.reponse_correcte}</strong></span>}
                        <br />
                        <span className="text-gray-700 mt-1 block">{q.explication}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>

            {!submitted && Object.keys(answers).length > 0 && (
              <button onClick={submitAll} className="mt-8 btn-primary w-full py-3 text-base">
                {t('exercises_submit')}
              </button>
            )}

            <CommentSection resourceType="exercice" resourceId={selected.id} />
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="bg-gradient-to-br from-purple-800 to-navy-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">{t('exercises_heading')}</h1>
          <p className="text-gray-300 text-lg">
            {filtered.length} {t('exercises_available').replace('{n}', '').replace(/\{s\}/g, filtered.length > 1 ? 's' : '').trim()}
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
            <p>{t('exercises_empty')}</p>
            <button onClick={() => setDiscipline('')} className="mt-4 text-cyan-600 hover:underline">{t('filter_reset')}</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((ex, i) => {
              const n = ex.questions.length;
              return (
                <motion.button
                  key={ex.id}
                  onClick={() => openExercice(ex)}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="card text-left p-6 group w-full"
                >
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className={`badge ${DISC_COLORS[ex.discipline] || 'bg-gray-100 text-gray-800'}`}>{tDisc(ex.discipline)}</span>
                  </div>
                  <h3 className="font-bold text-navy-800 text-lg mb-2 group-hover:text-purple-700 transition-colors">{ex.titre}</h3>
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-sm text-gray-400">
                      {n} {t('exercises_questions').replace('{n}', '').replace('{s}', n > 1 ? 's' : '').trim()}
                    </span>
                    <span className="text-purple-600 text-sm font-medium">{t('exercises_start')}</span>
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
