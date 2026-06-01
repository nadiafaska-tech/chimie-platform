import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  const navLinks = [
    ['Cours',      '/cours'],
    ['Exercices',  '/exercices'],
    ['Examens',    '/examens'],
    ['QCM',        '/qcm'],
  ];

  const navLabels = [t('nav_courses'), t('nav_exercises'), t('nav_exams'), t('nav_qcm')];

  const disciplines = [
    'Chimie Générale', 'Chimie Organique', 'Chimie Inorganique',
    'Chimie Analytique', 'Chimie Physique',
  ];

  return (
    <footer className="bg-navy-900 text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-4">
              <img src="/logo.svg" alt="ChemConnect" className="w-48 h-auto" />
            </div>
            <p className="text-sm leading-relaxed">
              {t('footer_desc')}
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer_resources')}</h3>
            <ul className="space-y-2 text-sm">
              {navLinks.map(([, to], i) => (
                <li key={to}>
                  <Link to={to} className="hover:text-cyan-400 transition-colors">{navLabels[i]}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-4">{t('footer_disciplines')}</h3>
            <ul className="space-y-2 text-sm">
              {disciplines.map(d => (
                <li key={d} className="text-gray-500">{t(`disc_${d.replace(/ /g, '_')}`)}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-sm text-gray-600">
          <p>© {new Date().getFullYear()} ChemConnect — ChemConnect</p>
        </div>
      </div>
    </footer>
  );
}
