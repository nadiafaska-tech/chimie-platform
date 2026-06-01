import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const COLORS = ['#1e3a5f', '#22d3ee', '#8b5cf6', '#f97316'];

function StatCard({ icon, label, value, sub, color = 'bg-navy-700' }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-start gap-4">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-2xl shadow-md`}>
        {icon}
      </div>
      <div>
        <p className="text-3xl font-bold text-navy-800">{value ?? '—'}</p>
        <p className="text-gray-600 text-sm font-medium">{label}</p>
        {sub && <p className="text-gray-400 text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const { t, tType, dateLocale } = useLanguage();
  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    axios.get('/api/dashboard')
      .then(({ data }) => setData(data))
      .catch(err => setError(err.response?.data?.message || t('dash_error_load')))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading || fetching) return (
    <div className="min-h-screen flex items-center justify-center pt-20">
      <div className="animate-spin w-10 h-10 border-4 border-navy-600 border-t-transparent rounded-full" />
    </div>
  );
  if (!user) return <Navigate to="/connexion" />;
  if (user.role !== 'admin') return <Navigate to="/" />;

  if (error) return (
    <div className="min-h-screen flex items-center justify-center pt-20 flex-col gap-4">
      <p className="text-red-600">{error}</p>
      <button onClick={() => window.location.reload()} className="btn-primary">{t('dash_retry')}</button>
    </div>
  );

  const g = data?.globalStats || {};
  const scoresByType = data?.scoresByType || [];
  const chartData = scoresByType.map(s => ({
    name: tType(s.resource_type),
    score: parseFloat(s.avg_score) || 0,
    count: parseInt(s.count)
  }));

  const topPie = (data?.topResources || []).slice(0, 5).map(r => ({
    name: `${r.resource_id.slice(0, 20)}`,
    value: parseInt(r.visits)
  }));

  const filteredStudents = (data?.students || []).filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-navy-700 rounded-xl flex items-center justify-center text-2xl shadow-lg">👨‍🏫</div>
            <div>
              <h1 className="text-3xl font-bold text-navy-800">{t('dash_title')}</h1>
              <p className="text-gray-500 text-sm">{t('dash_subtitle')}</p>
            </div>
          </div>

          {/* Stats globales */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon="👥" label={t('dash_students')} value={g.total_students} color="bg-navy-700" />
            <StatCard icon="📖" label={t('dash_visits')} value={g.total_visits} color="bg-cyan-500" />
            <StatCard icon="✅" label={t('dash_completed')} value={g.total_completed} color="bg-green-500" />
            <StatCard icon="🎯" label={t('dash_avg')} value={g.global_avg_score ? `${g.global_avg_score}%` : '—'} color="bg-purple-500" />
          </div>

          {/* Graphiques */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="font-bold text-navy-800 text-lg mb-6">{t('dash_chart_scores')}</h2>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={v => `${v}%`} />
                    <Bar dataKey="score" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-center py-12">{t('dash_no_data')}</p>}
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h2 className="font-bold text-navy-800 text-lg mb-6">{t('dash_chart_top')}</h2>
              {topPie.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={topPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ value }) => `${value}`}>
                      {topPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-gray-400 text-center py-12">{t('dash_no_data')}</p>}
            </div>
          </div>

          {/* Activité récente */}
          {data?.recentActivity?.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 mb-8">
              <h2 className="font-bold text-navy-800 text-lg mb-4">{t('dash_recent')}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b border-gray-100">
                      <th className="pb-3 font-medium">{t('dash_col_student')}</th>
                      <th className="pb-3 font-medium">{t('dash_col_type')}</th>
                      <th className="pb-3 font-medium">{t('dash_col_resource')}</th>
                      <th className="pb-3 font-medium">{t('dash_col_score')}</th>
                      <th className="pb-3 font-medium">{t('dash_col_date')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentActivity.map((a, i) => (
                      <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2.5 font-medium text-navy-800">{a.name}</td>
                        <td className="py-2.5 text-gray-500">{tType(a.resource_type)}</td>
                        <td className="py-2.5 text-gray-600 max-w-xs truncate">{a.resource_id}</td>
                        <td className="py-2.5">
                          {a.score != null ? (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${a.score >= 70 ? 'bg-green-100 text-green-700' : a.score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                              {a.score}%
                            </span>
                          ) : <span className="text-gray-400">—</span>}
                        </td>
                        <td className="py-2.5 text-gray-400 whitespace-nowrap">
                          {new Date(a.visited_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tableau étudiants */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="font-bold text-navy-800 text-lg">
                👥 {t('dash_students_tbl')} ({filteredStudents.length})
              </h2>
              <input
                type="text"
                placeholder={t('dash_search')}
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="input-field text-sm w-full sm:w-64"
              />
            </div>
            {filteredStudents.length === 0 ? (
              <p className="text-gray-400 text-center py-12">{t('dash_no_students')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr className="text-left text-gray-500">
                      <th className="px-6 py-3 font-medium">{t('dash_col_student')}</th>
                      <th className="px-6 py-3 font-medium">Email</th>
                      <th className="px-6 py-3 font-medium">{t('dash_col_visited')}</th>
                      <th className="px-6 py-3 font-medium">{t('dash_col_done')}</th>
                      <th className="px-6 py-3 font-medium">{t('dash_col_avg')}</th>
                      <th className="px-6 py-3 font-medium">{t('dash_col_last')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredStudents.map((s, i) => (
                      <tr key={s.id} className={`hover:bg-gray-50 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-navy-100 text-navy-700 rounded-full flex items-center justify-center text-xs font-bold">
                              {s.name?.[0]?.toUpperCase()}
                            </div>
                            <span className="font-medium text-navy-800">{s.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{s.email}</td>
                        <td className="px-6 py-4 text-center font-medium">{s.resources_visited || 0}</td>
                        <td className="px-6 py-4 text-center">
                          <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-semibold">
                            {s.resources_completed || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {s.avg_score != null ? (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${s.avg_score >= 70 ? 'bg-green-100 text-green-700' : s.avg_score >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                              {s.avg_score}%
                            </span>
                          ) : <span className="text-gray-400">—</span>}
                        </td>
                        <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                          {s.last_activity
                            ? new Date(s.last_activity).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short' })
                            : t('dash_never')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
