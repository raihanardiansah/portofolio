import { useState, useEffect } from 'react';
import {
  greetings as defaultGreetings,
  stack as defaultStack,
  experiences as defaultExperiences,
  educations as defaultEducations,
  projects as defaultProjects,
  currentlyLearning as defaultCurrentlyLearning,
  certificates as defaultCertificates,
  defaultProfile,
  blogs as defaultBlogs,
} from './data';

// ── Storage keys ──────────────────────────────────────────────────
export const ADMIN_PASSWORD_KEY = 'portfolio_admin_pass';
export const DEFAULT_PASSWORD = 'admin123';
const DATA_STORAGE_KEY = 'portfolio_data_v16';

// ── Default data ──────────────────────────────────────────────────
export const defaultData = {
  greetings: defaultGreetings,
  stack: defaultStack,
  experiences: defaultExperiences,
  educations: defaultEducations || [],
  projects: defaultProjects,
  currentlyLearning: defaultCurrentlyLearning,
  certificates: defaultCertificates,
  profile: defaultProfile,
  gallery: [],
  blogs: defaultBlogs || [],
};

// ── In-memory cache ───────────────────────────────────────────────
let cachedData = null;
const listeners = new Set();

function notify() {
  listeners.forEach(fn => fn());
}

function mergeDefaults(data) {
  return {
    ...defaultData,
    ...data,
    profile: { ...defaultProfile, ...(data.profile || {}) },
  };
}

// ── Read from localStorage (falls back to data.js defaults) ────────
export function getCachedData() {
  if (cachedData) return cachedData;
  try {
    const stored = localStorage.getItem(DATA_STORAGE_KEY);
    if (stored) {
      cachedData = mergeDefaults(JSON.parse(stored));
      return cachedData;
    }
  } catch (e) {
    console.warn('Failed to read localStorage:', e.message);
  }
  cachedData = { ...defaultData, profile: { ...defaultProfile } };
  return cachedData;
}

// ── Subscribe to data changes ─────────────────────────────────────
export function onDataChange(fn) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

// ── Write to localStorage ─────────────────────────────────────────
export function saveToLocal(data) {
  try {
    cachedData = mergeDefaults(data);
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(cachedData));
    notify();
    return true;
  } catch (e) {
    console.warn('Failed to save to localStorage:', e.message);
    return false;
  }
}

// ── Reset to defaults (clears localStorage) ───────────────────────
export function resetToDefaults() {
  localStorage.removeItem(DATA_STORAGE_KEY);
  cachedData = { ...defaultData, profile: { ...defaultProfile } };
  notify();
}

// ── Export: generate & download data.js ───────────────────────────
export function exportDataJs(data) {
  const d = data || getCachedData();
  const content = `// ── Portfolio data ──

export const defaultProfile = ${JSON.stringify(d.profile, null, 2)};

export const greetings = ${JSON.stringify(d.greetings, null, 2)};

export const stack = ${JSON.stringify(d.stack, null, 2)};

export const experiences = ${JSON.stringify(d.experiences, null, 2)};

export const educations = ${JSON.stringify(d.educations || [], null, 2)};

export const projects = ${JSON.stringify(d.projects, null, 2)};

export const currentlyLearning = ${JSON.stringify(d.currentlyLearning, null, 2)};

export const certificates = ${JSON.stringify(d.certificates || [], null, 2)};

export const gallery = ${JSON.stringify(d.gallery || [], null, 2)};

export const blogs = ${JSON.stringify(d.blogs || [], null, 2)};
`;
  const blob = new Blob([content], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.js';
  a.click();
  URL.revokeObjectURL(url);
}

export async function copyDataJs(data) {
  const d = data || getCachedData();
  const content = `// ── Portfolio data ──

export const defaultProfile = ${JSON.stringify(d.profile, null, 2)};

export const greetings = ${JSON.stringify(d.greetings, null, 2)};

export const stack = ${JSON.stringify(d.stack, null, 2)};

export const experiences = ${JSON.stringify(d.experiences, null, 2)};

export const educations = ${JSON.stringify(d.educations || [], null, 2)};

export const projects = ${JSON.stringify(d.projects, null, 2)};

export const currentlyLearning = ${JSON.stringify(d.currentlyLearning, null, 2)};

export const certificates = ${JSON.stringify(d.certificates || [], null, 2)};

export const gallery = ${JSON.stringify(d.gallery || [], null, 2)};

export const blogs = ${JSON.stringify(d.blogs || [], null, 2)};
`;
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch (e) {
    console.error('Failed to copy:', e);
    return false;
  }
}

// ── Admin auth ────────────────────────────────────────────────────
export function checkAdminPassword(password) {
  const stored = localStorage.getItem(ADMIN_PASSWORD_KEY) || DEFAULT_PASSWORD;
  return password === stored;
}

export function setAdminPassword(newPassword) {
  localStorage.setItem(ADMIN_PASSWORD_KEY, newPassword);
}

// ── Utility ───────────────────────────────────────────────────────
export function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// ── Language ──────────────────────────────────────────────────────
export const LANGUAGES = ['en', 'id', 'zh', 'ja', 'ko'];
export const LANG_LABELS = { en: 'EN', id: 'ID', zh: '中文', ja: '日本語', ko: '한국어' };

export function getLanguage() {
  return localStorage.getItem('portfolio_lang') || 'en';
}

export function setLanguage(lang) {
  localStorage.setItem('portfolio_lang', lang);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
  }
  window.dispatchEvent(new Event('portfolio-lang-changed'));
}

// ── Theme (Dark / Light) ──────────────────────────────────────────
export function getDarkTheme() {
  if (typeof window === 'undefined') return false;
  const saved = localStorage.getItem('theme');
  if (saved) return saved === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function setDarkTheme(isDark) {
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', isDark);
  window.dispatchEvent(new Event('portfolio-theme-changed'));
}

export function useDarkMode() {
  const [dark, setDark] = useState(() => {
    const initial = getDarkTheme();
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', initial);
    }
    return initial;
  });

  useEffect(() => {
    const handler = () => setDark(getDarkTheme());
    window.addEventListener('portfolio-theme-changed', handler);
    return () => window.removeEventListener('portfolio-theme-changed', handler);
  }, []);

  const toggle = () => setDarkTheme(!dark);
  return [dark, toggle];
}

// ── Custom Hooks ──────────────────────────────────────────────────
export function usePortfolioData() {
  const [data, setData] = useState(getCachedData);

  useEffect(() => {
    return onDataChange(() => setData(getCachedData()));
  }, []);

  return data;
}

export function useLanguage() {
  const [lang, setLang] = useState(() => {
    const initial = getLanguage();
    if (typeof document !== 'undefined') {
      document.documentElement.lang = initial;
    }
    return initial;
  });

  useEffect(() => {
    const handler = () => setLang(getLanguage());
    window.addEventListener('portfolio-lang-changed', handler);
    return () => window.removeEventListener('portfolio-lang-changed', handler);
  }, []);

  return lang;
}

export function getLoc(lang, base, id, zh, ja, ko) {
  const check = (val) => {
    if (!val) return false;
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === 'string') {
      const noSpace = val.replace(/\s+/g, '');
      return noSpace !== '' && noSpace !== '<p><br></p>' && noSpace !== '<p><br/></p>' && noSpace !== '<p></p>';
    }
    return true;
  };
  if (lang === 'zh' && check(zh)) return zh;
  if (lang === 'ja' && check(ja)) return ja;
  if (lang === 'ko' && check(ko)) return ko;
  if (lang === 'id' && check(id)) return id;
  return base;
}
