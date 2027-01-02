// Client-side fallback data used ONLY when the Spring Boot backend is unreachable
// (e.g., when viewing the static GitHub Pages build without a hosted backend URL).

export const DEMO_USERS: Record<string, any> = {
  'student@eduquest.demo': {
    id: 1,
    email: 'student@eduquest.demo',
    fullName: 'Aarav Sharma',
    role: 'STUDENT',
    preferredLanguage: 'en',
    studentProfile: {
      studentId: 1,
      studentCode: 'EQ-DEMO05',
      avatarId: 'astronaut-blue',
      xp: 240,
      coins: 135,
      level: 2,
      boardId: 1,
      boardName: 'Maharashtra State Board (SSC)',
      boardCode: 'MSB',
      classId: 8,
      className: 'Class 5',
      classStage: 'PRIMARY_3_5',
      uiMode: 'PLAYFUL',
      cityStateJson: JSON.stringify({ buildings: ['Library'] }),
    },
  },
  'explorer@eduquest.demo': {
    id: 2,
    email: 'explorer@eduquest.demo',
    fullName: 'Meera Deshmukh',
    role: 'STUDENT',
    preferredLanguage: 'mr',
    studentProfile: {
      studentId: 2,
      studentCode: 'EQ-DEMO08',
      avatarId: 'scientist-purple',
      xp: 520,
      coins: 280,
      level: 3,
      boardId: 2,
      boardName: 'Central Board of Secondary Education (CBSE)',
      boardCode: 'CBSE',
      classId: 11,
      className: 'Class 8',
      classStage: 'MIDDLE_6_8',
      uiMode: 'EXPLORER',
      cityStateJson: JSON.stringify({ buildings: ['Library', 'Science Lab'] }),
    },
  },
  'parent@eduquest.demo': {
    id: 3, email: 'parent@eduquest.demo', fullName: 'Priya Sharma', role: 'PARENT', preferredLanguage: 'en',
  },
  'teacher@eduquest.demo': {
    id: 4, email: 'teacher@eduquest.demo', fullName: 'Prof. Rajesh Kulkarni', role: 'TEACHER', preferredLanguage: 'en',
  },
  'admin@eduquest.demo': {
    id: 5, email: 'admin@eduquest.demo', fullName: 'LumiLand Administrator', role: 'ADMIN', preferredLanguage: 'en',
  },
};

export const DEMO_BOARDS = [
  { id: 1, code: 'MSB', name: 'Maharashtra State Board (SSC)', country: 'India', verificationStatus: 'PENDING_VERIFICATION' },
  { id: 2, code: 'CBSE', name: 'Central Board of Secondary Education (CBSE)', country: 'India', verificationStatus: 'PENDING_VERIFICATION' },
  { id: 3, code: 'IB_EXT', name: 'International / Other State Boards (Extensible)', country: 'Global', verificationStatus: 'PENDING_VERIFICATION' },
];

export const DEMO_CLASSES = [
  { id: 1, code: 'NURSERY', name: 'Nursery', displayOrder: 1, uiMode: 'PLAYFUL' },
  { id: 2, code: 'LKG', name: 'LKG', displayOrder: 2, uiMode: 'PLAYFUL' },
  { id: 3, code: 'UKG', name: 'UKG', displayOrder: 3, uiMode: 'PLAYFUL' },
  { id: 4, code: 'CLASS_1', name: 'Class 1', displayOrder: 4, uiMode: 'PLAYFUL' },
  { id: 5, code: 'CLASS_2', name: 'Class 2', displayOrder: 5, uiMode: 'PLAYFUL' },
  { id: 6, code: 'CLASS_3', name: 'Class 3', displayOrder: 6, uiMode: 'PLAYFUL' },
  { id: 7, code: 'CLASS_4', name: 'Class 4', displayOrder: 7, uiMode: 'PLAYFUL' },
  { id: 8, code: 'CLASS_5', name: 'Class 5', displayOrder: 8, uiMode: 'PLAYFUL' },
  { id: 9, code: 'CLASS_6', name: 'Class 6', displayOrder: 9, uiMode: 'EXPLORER' },
  { id: 10, code: 'CLASS_7', name: 'Class 7', displayOrder: 10, uiMode: 'EXPLORER' },
  { id: 11, code: 'CLASS_8', name: 'Class 8', displayOrder: 11, uiMode: 'EXPLORER' },
  { id: 12, code: 'CLASS_9', name: 'Class 9', displayOrder: 12, uiMode: 'EXPLORER' },
  { id: 13, code: 'CLASS_10', name: 'Class 10', displayOrder: 13, uiMode: 'EXPLORER' },
];

export const DEMO_SUBJECTS = [
  { id: 1, name: 'Mathematics', nameMr: 'गणित', nameHi: 'गणित', planetName: 'Numeron', planetColor: '#6366f1', verificationStatus: 'VERIFIED', board: DEMO_BOARDS[0], academicClass: DEMO_CLASSES[7], sourceReference: 'LumiLand Demo Preview' },
  { id: 2, name: 'EVS & Science', nameMr: 'परिसर अभ्यास आणि विज्ञान', nameHi: 'पर्यावरण एवं विज्ञान', planetName: 'BioTerra', planetColor: '#10b981', verificationStatus: 'VERIFIED', board: DEMO_BOARDS[0], academicClass: DEMO_CLASSES[7], sourceReference: 'LumiLand Demo Preview' },
  { id: 3, name: 'English', nameMr: 'इंग्रजी', nameHi: 'अंग्रेज़ी', planetName: 'Verbia', planetColor: '#ec4899', verificationStatus: 'PENDING_VERIFICATION', board: DEMO_BOARDS[0], academicClass: DEMO_CLASSES[7], sourceReference: 'Pending Official Import' },
  { id: 4, name: 'Physics & Force', nameMr: 'भौतिकशास्त्र', nameHi: 'भौतिक विज्ञान', planetName: 'Gravitas', planetColor: '#3b82f6', verificationStatus: 'VERIFIED', board: DEMO_BOARDS[1], academicClass: DEMO_CLASSES[10], sourceReference: 'LumiLand Demo Preview' },
  { id: 5, name: 'Computer Science', nameMr: 'संगणक शास्त्र', nameHi: 'कंप्यूटर विज्ञान', planetName: 'Cyberia', planetColor: '#f97316', verificationStatus: 'VERIFIED', board: DEMO_BOARDS[1], academicClass: DEMO_CLASSES[10], sourceReference: 'LumiLand Demo Preview' },
  { id: 6, name: 'Physics (Light & Electricity)', nameMr: 'भौतिकशास्त्र', nameHi: 'भौतिक विज्ञान', planetName: 'OpticX', planetColor: '#0ea5e9', verificationStatus: 'VERIFIED', board: DEMO_BOARDS[1], academicClass: DEMO_CLASSES[12], sourceReference: 'LumiLand Demo Preview' },
];

export const DEMO_CHAPTERS: Record<number, any[]> = {
  1: [{
    id: 1, chapterNumber: 1, title: 'Fractions & Equal Parts', titleMr: 'अपूर्णांक आणि समान भाग', titleHi: 'भिन्न और समान भाग',
    summary: 'Demo preview chapter. Connect a live Spring Boot backend for full database persistence.',
    verificationStatus: 'VERIFIED',
    topics: [{ id: 1, topicOrder: 1, title: 'Understanding Fractions', difficulty: 'MEDIUM', estimatedMinutes: 25, hasLesson: true, hasQuiz: true }],
  }],
  2: [{
    id: 2, chapterNumber: 1, title: 'Plants & Photosynthesis', titleMr: 'वनस्पती आणि प्रकाशसंश्लेषण', titleHi: 'पौधे और प्रकाश संश्लेषण',
    summary: 'How green plants make food using sunlight, water, and CO₂.',
    verificationStatus: 'VERIFIED',
    topics: [{ id: 2, topicOrder: 1, title: 'How Plants Make Food', difficulty: 'EASY', estimatedMinutes: 20, hasLesson: true, hasQuiz: true }],
  }],
  4: [{
    id: 4, chapterNumber: 1, title: 'Force and Pressure', summary: 'Pushes, pulls, and Newton’s laws.',
    verificationStatus: 'VERIFIED',
    topics: [{ id: 4, topicOrder: 1, title: 'Force, Mass & Motion', difficulty: 'MEDIUM', estimatedMinutes: 30, hasLesson: true, hasQuiz: true }],
  }],
};

const DAILY_MISSION_POOL = [
  { id: 1, code: 'DAILY_LESSON', title: 'Explore a Lesson', description: 'Open and complete 1 topic lesson today.', targetCount: 1, currentCount: 0, completed: false, xpReward: 40, coinReward: 20 },
  { id: 2, code: 'DAILY_QUIZ', title: 'Quiz Challenger', description: 'Complete 1 quiz or chapter test today.', targetCount: 1, currentCount: 0, completed: false, xpReward: 50, coinReward: 25 },
  { id: 3, code: 'DAILY_GAME', title: 'Play & Learn', description: 'Finish 1 interactive learning game mission.', targetCount: 1, currentCount: 0, completed: false, xpReward: 35, coinReward: 15 },
  { id: 4, code: 'DAILY_MATH_BLITZ', title: 'Math Blitz Hero', description: 'Beat the 30-second Math Speed Blitz arcade.', targetCount: 1, currentCount: 0, completed: false, xpReward: 45, coinReward: 20 },
  { id: 5, code: 'DAILY_WORD_QUEST', title: 'Word Master', description: 'Unscramble a new vocabulary word in Word Scramble.', targetCount: 1, currentCount: 0, completed: false, xpReward: 35, coinReward: 20 },
  { id: 6, code: 'DAILY_MYSTERY', title: 'Mystery Detective', description: 'Solve 1 unseen detective case in Mystery Missions.', targetCount: 1, currentCount: 0, completed: false, xpReward: 50, coinReward: 25 },
  { id: 7, code: 'DAILY_ECO', title: 'Eco Planet Saver', description: 'Complete an Eco Warriors sustainability mission.', targetCount: 1, currentCount: 0, completed: false, xpReward: 40, coinReward: 20 },
  { id: 8, code: 'DAILY_CODE', title: 'CodeQuest Builder', description: 'Program the rover to reach the star in CodeQuest.', targetCount: 1, currentCount: 0, completed: false, xpReward: 45, coinReward: 25 },
];

export function getDailyMissionsForToday() {
  const daySeed = Math.floor(Date.now() / 86400000);
  const start = (daySeed * 3) % DAILY_MISSION_POOL.length;
  return [0, 1, 2].map((offset) => DAILY_MISSION_POOL[(start + offset) % DAILY_MISSION_POOL.length]);
}

export const DEMO_OVERVIEW = {
  xp: 240,
  coins: 135,
  level: 2,
  currentStreak: 4,
  dailyMissionDate: new Date().toISOString().slice(0, 10),
  missions: getDailyMissionsForToday(),
  achievements: [
    { code: 'FIRST_100_XP', title: 'Rising Star', description: 'Earned your first 100 XP!' },
  ],
  knowledgeTree: { branches: 3, leaves: 12, fruits: 2 },
};

export function isDemoToken(): boolean {
  return (localStorage.getItem('eq_access_token') || '').startsWith('DEMO_MODE_');
}
