import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError(t('reg_err_match')); return; }
    if (form.password.length < 6) { setError(t('reg_err_length')); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/cours');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || t('reg_err_generic'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-900 to-navy-700 flex items-center justify-center px-4 pt-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-cyan-600 rounded-xl flex items-center justify-center text-2xl mx-auto mb-4">🧪</div>
          <h1 className="text-2xl font-bold text-navy-800">{t('reg_title')}</h1>
          <p className="text-gray-500 text-sm mt-1">{t('reg_subtitle')}</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm mb-6"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('reg_name')}</label>
            <input
              type="text" name="name" value={form.name} onChange={handleChange}
              required autoFocus placeholder={t('reg_name_ph')} className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('reg_email')}</label>
            <input
              type="email" name="email" value={form.email} onChange={handleChange}
              required placeholder={t('reg_email_ph')} className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('reg_password')}</label>
            <input
              type="password" name="password" value={form.password} onChange={handleChange}
              required minLength={6} placeholder={t('reg_password_ph')} className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('reg_confirm')}</label>
            <input
              type="password" name="confirm" value={form.confirm} onChange={handleChange}
              required placeholder={t('reg_confirm_ph')} className="input-field"
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="w-full btn-cyan py-3 text-base disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('reg_loading')}
              </span>
            ) : t('reg_btn')}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          {t('reg_have_acct')}{' '}
          <Link to="/connexion" className="text-cyan-600 font-semibold hover:underline">
            {t('reg_login_link')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
