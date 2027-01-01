import React, { createContext, useContext, useState } from 'react';

export type Lang = 'en' | 'mr' | 'hi';

const dict: Record<Lang, Record<string, string>> = {
  en: {
    brand: 'EDUQUEST',
    tagline: 'The Learning Universe',
    dashboard: 'Dashboard',
    galaxy: 'Learning Galaxy',
    curriculum: 'Curriculum',
    quizzes: 'Quizzes & Exams',
    games: 'Game Worlds',
    aiTutor: 'AI Tutor',
    parentPortal: 'Parent Portal',
    teacherPortal: 'Teacher Portal',
    adminPortal: 'Admin Console',
    search: 'Search',
    notifications: 'Notifications',
    profile: 'Profile',
    logout: 'Sign Out',
    login: 'Sign In',
    welcome: 'Welcome back',
    dailyMissions: 'Daily Missions',
    knowledgeTree: 'Knowledge Tree',
    subjects: 'Your Subjects',
    achievements: 'Achievements',
    pendingVerification: 'Pending Verification',
    verified: 'Verified',
    startLearning: 'Start Learning',
    playfulMode: 'Playful Mode (Nur–5th)',
    explorerMode: 'Explorer Mode (6th–10th)',
  },
  mr: {
    brand: 'एज्यूक्वेस्ट',
    tagline: 'शिक्षणाचे विश्व',
    dashboard: 'डॅशबोर्ड',
    galaxy: 'लर्निंग गॅलॅक्सी',
    curriculum: 'अभ्यासक्रम',
    quizzes: 'प्रश्नमंजुषा व परीक्षा',
    games: 'खेळ जग',
    aiTutor: 'AI शिक्षक',
    parentPortal: 'पालक पोर्टल',
    teacherPortal: 'शिक्षक पोर्टल',
    adminPortal: 'प्रशासक पॅनेल',
    search: 'शोधा',
    notifications: 'सूचना',
    profile: 'प्रोफाइल',
    logout: 'बाहेर पडा',
    login: 'लॉगिन',
    welcome: 'पुन्हा स्वागत आहे',
    dailyMissions: 'दैनिक मोहिमा',
    knowledgeTree: 'ज्ञान वृक्ष',
    subjects: 'तुमचे विषय',
    achievements: 'यश आणि बॅजेस',
    pendingVerification: 'पडताळणी प्रलंबित',
    verified: 'पडताळलेले',
    startLearning: 'शिकणे सुरू करा',
    playfulMode: 'मजेदार मोड (नर्सरी–५वी)',
    explorerMode: 'एक्सप्लोरर मोड (६वी–१०वी)',
  },
  hi: {
    brand: 'एजुक्वेस्ट',
    tagline: 'सीखने की दुनिया',
    dashboard: 'डैशबोर्ड',
    galaxy: 'लर्निंग गैलेक्सी',
    curriculum: 'पाठ्यक्रम',
    quizzes: 'क्विज़ और परीक्षाएँ',
    games: 'गेम वर्ल्ड्स',
    aiTutor: 'AI ट्यूटर',
    parentPortal: 'अभिभावक पोर्टल',
    teacherPortal: 'शिक्षक पोर्टल',
    adminPortal: 'एडमिन कंसोल',
    search: 'खोजें',
    notifications: 'सूचनाएँ',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉग आउट',
    login: 'लॉगिन',
    welcome: 'वापसी पर स्वागत है',
    dailyMissions: 'दैनिक मिशन',
    knowledgeTree: 'ज्ञान वृक्ष',
    subjects: 'आपके विषय',
    achievements: 'उपलब्धियाँ',
    pendingVerification: 'सत्यापन लंबित',
    verified: 'सत्यापित',
    startLearning: 'सीखना शुरू करें',
    playfulMode: 'प्लेफुल मोड (नर्सरी–5वीं)',
    explorerMode: 'एक्सप्लोरर मोड (6वीं–10वीं)',
  },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nCtx>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('eq_lang') as Lang) || 'en');
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem('eq_lang', l);
  };
  const t = (key: string) => dict[lang]?.[key] || dict.en[key] || key;
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
