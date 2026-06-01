import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import CommentSection from '../components/CommentSection';
import ProgressBar from '../components/ProgressBar';
import qcmData from '../data/qcm.json';

const DISCIPLINES_FR = ['Chimie Générale', 'Chimie Organique', 'Chimie Inorganique', 'Chimie Analytique', 'Chimie Physique'];

const DISC_COLORS = {
  'Chimie Générale':    'bg-blue-100 text-blue-800',
  'Chimie Organique':   'bg-purple-100 text-purple-800',
  'Chimie Inorganique': 'bg-green-100 text-green-800',
  'Chimie Analytique':  'bg-orange-100 text-orange-800',
  'Chimie Physique':    'bg-cyan-100 text-cyan-800',
};

function QuizRunner({ quiz, onBack }) {
  const { user, trackProgress } = useAuth();
  const { t } = useLanguage();
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const q = quiz.questions[current];
  const total = quiz.questions.length;

  const confirm = () => {
    if (selected === null || confirmed) return;
    setConfirmed(true);
    setAnswers(prev => [...prev, { qi: current, selected, correct: selected === q.bonne_reponse }]);
  };

  const next = () => {
    if (current + 1 >= total) {
      const finalAnswers = [...answers];
      const score = finalAnswers.filter(a => a.correct).length;
      if (user) trackProgress('qcm', quiz.id, { score: Math.round((score / total) * 100), completed: true });
      setFinished(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setConfirmed(false);
    }
  };

  const restart = () => {
    setCurrent(0); setSelected(null); setConfirmed(false); setAnswers([]); setFinished(false);
  };

  const score = answers.filter(a => a.correct).length;

  if (finished) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 text-center"
        >
          <div className="text-6xl mb-4">
            {pct >= 80 ? '🏆' : pct >= 60 ? '👍' : pct >= 40 ? '💪' : '📚'}
          </div>
          <h2 className="text-3xl font-bold text-navy-800 mb-2">{score} / {total}</h2>
          <div className={`text-xl font-semibold mb-4 ${pct >= 80 ? 'text-green-600' : pct >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {pct}{t('qcm_pct')}
          </div>
          <p className="text-gray-600 mb-8">
            {pct >= 80 ? t('qcm_score_excellent') :
             pct >= 60 ? t('qcm_score_good') :
             pct >= 40 ? t('qcm_score_medium') :
             t('qcm_score_low')}
          </p>

          <div className="text-left mb-8">
            <h3 className="font-bold text-navy-800 mb-4">{t('qcm_recap')}</h3>
            <div className="space-y-3">
              {quiz.questions.map((q, i) => {
                const ans = answers.find(a => a.qi === i);
                if (!ans) return null;
                return (
                  <div key={i} className={`rounded-lg p-3 text-sm ${ans.correct ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                    <p className="font-medium text-gray-800 mb-1">{i + 1}. {q.enonce}</p>
                    <p className={ans.correct ? 'text-green-700' : 'text-red-700'}>
                      {ans.correct ? '✅' : '❌'} {t('qcm_your_ans')} <strong>{q.options[ans.selected]}</strong>
                    </p>
                    {!ans.correct && (
                      <p className="text-green-700 mt-0.5">✅ {t('qcm_good_ans')} <strong>{q.options[q.bonne_reponse]}</strong></p>
                    )}
                    <p className="text-gray-600 mt-1 italic">{q.explication}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-4 justify-center">
            <button onClick={restart} className="btn-primary">{t('qcm_restart')}</button>
            <button onClick={onBack} className="btn-secondary">{t('qcm_back')}</button>
          </div>
        </motion.div>

        <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
          <CommentSection resourceType="qcm" resourceId={quiz.id} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-navy-600 hover:text-navy-800 mb-6 group transition-colors">
        <span className="group-hover:-translate-x-1 transition-transform">←</span>
        {t('qcm_quit')}
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <span className="text-sm font-medium text-gray-500">
            {t('qcm_question').replace('{cur}', current + 1).replace('{tot}', total)}
          </span>
          <span className="text-sm font-bold text-navy-700">{quiz.titre}</span>
        </div>
        <ProgressBar value={current + (confirmed ? 1 : 0)} max={total} showPercent={false} />

        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <p className="text-lg font-semibold text-navy-800 mt-6 mb-6 leading-relaxed">{q.enonce}</p>

            <div className="space-y-3 mb-6">
              {q.options.map((opt, idx) => {
                let cls = 'w-full text-left p-4 rounded-xl border-2 transition-all duration-200 font-medium text-sm';
                if (!confirmed) {
                  cls += selected === idx
                    ? ' border-navy-600 bg-navy-50 text-navy-800'
                    : ' border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 cursor-pointer';
                } else {
                  if (idx === q.bonne_reponse) cls += ' border-green-500 bg-green-50 text-green-800';
                  else if (idx === selected && idx !== q.bonne_reponse) cls += ' border-red-400 bg-red-50 text-red-800';
                  else cls += ' border-gray-100 bg-gray-50 text-gray-400';
                }
                return (
                  <button key={idx} onClick={() => !confirmed && setSelected(idx)} className={cls}>
                    <span className="inline-flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold
                        ${confirmed && idx === q.bonne_reponse ? 'border-green-500 bg-green-500 text-white' :
                          confirmed && idx === selected && idx !== q.bonne_reponse ? 'border-red-400 bg-red-400 text-white' :
                          selected === idx ? 'border-navy-600 bg-navy-600 text-white' : 'border-gray-300'}`}
                      >
                        {['A', 'B', 'C', 'D'][idx]}
                      </span>
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {confirmed && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                  className={`rounded-xl p-4 mb-6 text-sm ${selected === q.bonne_reponse ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-800'}`}
                >
                  <span className="font-bold block mb-1">
                    {selected === q.bonne_reponse
                      ? t('qcm_correct')
                      : `${t('qcm_incorrect_prefix')} ${q.options[q.bonne_reponse]}`}
                  </span>
                  <span className="text-gray-600">{q.explication}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-end gap-3">
              {!confirmed ? (
                <button onClick={confirm} disabled={selected === null} className="btn-primary disabled:opacity-50">
                  {t('qcm_validate')}
                </button>
              ) : (
                <button onClick={next} className="btn-primary">
                  {current + 1 >= total ? t('qcm_results') : t('qcm_next')}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function QCMPage() {
  const { t, tDisc } = useLanguage();
  const [discipline, setDiscipline] = useState('');
  const [activeQuiz, setActiveQuiz] = useState(null);

  const filtered = qcmData.filter(q => (!discipline || q.discipline === discipline));

  if (activeQuiz) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <QuizRunner quiz={activeQuiz} onBack={() => setActiveQuiz(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="bg-gradient-to-br from-cyan-700 to-navy-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">{t('qcm_heading')}</h1>
          <p className="text-gray-200 text-lg">
            {filtered.length} {t('qcm_available').replace('{n}', '').replace('{s}', filtered.length > 1 ? 's' : '').trim()}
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
            <p>{t('qcm_empty')}</p>
            <button onClick={() => setDiscipline('')} className="mt-4 text-cyan-600 hover:underline">{t('filter_reset')}</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((quiz, i) => (
              <motion.button
                key={quiz.id}
                onClick={() => setActiveQuiz(quiz)}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card text-left p-6 group w-full"
              >
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`badge ${DISC_COLORS[quiz.discipline] || 'bg-gray-100 text-gray-800'}`}>{tDisc(quiz.discipline)}</span>
                </div>
                <h3 className="font-bold text-navy-800 text-lg mb-3 group-hover:text-cyan-700 transition-colors">
                  {quiz.titre}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">{quiz.questions.length} {t('qcm_questions')}</span>
                  <span className="text-cyan-600 text-sm font-medium group-hover:translate-x-1 transition-transform inline-block">
                    {t('qcm_start')}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
