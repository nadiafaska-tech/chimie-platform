import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function CommentSection({ resourceType, resourceId }) {
  const { user } = useAuth();
  const { t, dateLocale } = useLanguage();
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const fetchComments = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/comments', {
        params: { resource_type: resourceType, resource_id: resourceId, page: p }
      });
      setComments(data.comments);
      setTotal(data.total);
      setPage(p);
    } catch {
      setError(t('cmt_err_load'));
    } finally {
      setLoading(false);
    }
  }, [resourceType, resourceId, t]);

  useEffect(() => { fetchComments(1); }, [fetchComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    setError('');
    try {
      const { data } = await axios.post('/api/comments', {
        resource_type: resourceType,
        resource_id: resourceId,
        content: content.trim()
      });
      setComments(prev => [data, ...prev]);
      setTotal(prev => prev + 1);
      setContent('');
    } catch (err) {
      setError(err.response?.data?.message || t('cmt_err_post'));
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/comments/${id}`);
      setComments(prev => prev.filter(c => c.id !== id));
      setTotal(prev => prev - 1);
    } catch {
      setError(t('cmt_err_delete'));
    }
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <div className="mt-10 border-t border-gray-200 pt-8">
      <h3 className="text-xl font-bold text-navy-800 mb-6 flex items-center gap-2">
        {t('cmt_title')}
        <span className="bg-gray-100 text-gray-600 text-sm px-2 py-0.5 rounded-full font-normal">{total}</span>
      </h3>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={t('cmt_ph')}
            rows={3}
            maxLength={1000}
            className="input-field mb-3 resize-none"
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">{content.length}/1000</span>
            <button type="submit" disabled={posting || !content.trim()} className="btn-primary disabled:opacity-50">
              {posting ? t('cmt_posting') : t('cmt_post')}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-center text-sm text-blue-700">
          <a href="/connexion" className="font-semibold hover:underline">{t('cmt_login')}</a>{t('cmt_login_sfx')}
        </div>
      )}

      {error && (
        <p className="text-red-600 text-sm mb-4 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-100 h-20 rounded-xl" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-8">{t('cmt_empty')}</p>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-4">
            {comments.map(c => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-gray-50 rounded-xl p-4 border border-gray-100"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-navy-700 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                      {c.author?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <span className="font-medium text-gray-800 text-sm">{c.author}</span>
                      <span className="text-gray-400 text-xs ml-2">
                        {new Date(c.created_at).toLocaleDateString(dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  {(user?.role === 'admin' || user?.name === c.author) && (
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-400 hover:text-red-600 text-xs transition-colors"
                    >
                      {t('cmt_delete')}
                    </button>
                  )}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{c.content}</p>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => fetchComments(i + 1)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors
                ${page === i + 1 ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
