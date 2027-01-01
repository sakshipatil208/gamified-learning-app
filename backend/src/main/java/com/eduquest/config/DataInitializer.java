package com.eduquest.config;

import com.eduquest.curriculum.*;
import com.eduquest.gamification.*;
import com.eduquest.learning.*;
import com.eduquest.quiz.*;
import com.eduquest.teacher.*;
import com.eduquest.user.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
    private final RoleRepository roleRepo;
    private final UserRepository userRepo;
    private final StudentProfileRepository studentRepo;
    private final ParentProfileRepository parentRepo;
    private final TeacherProfileRepository teacherRepo;
    private final ParentChildLinkRepository linkRepo;
    private final EducationBoardRepository boardRepo;
    private final AcademicYearRepository yearRepo;
    private final AcademicClassRepository classRepo;
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;
    private final SubtopicRepository subtopicRepo;
    private final CurriculumVersionRepository versionRepo;
    private final LessonRepository lessonRepo;
    private final QuizRepository quizRepo;
    private final QuestionRepository questionRepo;
    private final MissionRepository missionRepo;
    private final AchievementRepository achievementRepo;
    private final LearningStreakRepository streakRepo;
    private final ClassroomRepository classroomRepo;
    private final ClassroomStudentRepository csRepo;
    private final AssignmentRepository assignmentRepo;
    private final NotificationRepository notifRepo;
    private final PasswordEncoder encoder;

    public DataInitializer(RoleRepository roleRepo, UserRepository userRepo,
                           StudentProfileRepository studentRepo, ParentProfileRepository parentRepo,
                           TeacherProfileRepository teacherRepo, ParentChildLinkRepository linkRepo,
                           EducationBoardRepository boardRepo, AcademicYearRepository yearRepo,
                           AcademicClassRepository classRepo, SubjectRepository subjectRepo,
                           ChapterRepository chapterRepo, TopicRepository topicRepo,
                           SubtopicRepository subtopicRepo, CurriculumVersionRepository versionRepo,
                           LessonRepository lessonRepo, QuizRepository quizRepo,
                           QuestionRepository questionRepo, MissionRepository missionRepo,
                           AchievementRepository achievementRepo, LearningStreakRepository streakRepo,
                           ClassroomRepository classroomRepo, ClassroomStudentRepository csRepo,
                           AssignmentRepository assignmentRepo, NotificationRepository notifRepo,
                           PasswordEncoder encoder) {
        this.roleRepo = roleRepo; this.userRepo = userRepo; this.studentRepo = studentRepo;
        this.parentRepo = parentRepo; this.teacherRepo = teacherRepo; this.linkRepo = linkRepo;
        this.boardRepo = boardRepo; this.yearRepo = yearRepo; this.classRepo = classRepo;
        this.subjectRepo = subjectRepo; this.chapterRepo = chapterRepo; this.topicRepo = topicRepo;
        this.subtopicRepo = subtopicRepo; this.versionRepo = versionRepo; this.lessonRepo = lessonRepo;
        this.quizRepo = quizRepo; this.questionRepo = questionRepo; this.missionRepo = missionRepo;
        this.achievementRepo = achievementRepo; this.streakRepo = streakRepo;
        this.classroomRepo = classroomRepo; this.csRepo = csRepo; this.assignmentRepo = assignmentRepo;
        this.notifRepo = notifRepo; this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepo.count() > 0) return;

        Role rStudent = roleRepo.save(new Role("STUDENT", "Student learner (Nursery to 10th)"));
        Role rParent = roleRepo.save(new Role("PARENT", "Parent / Guardian"));
        Role rTeacher = roleRepo.save(new Role("TEACHER", "Educator / Teacher"));
        Role rAdmin = roleRepo.save(new Role("ADMIN", "Platform Administrator"));

        // Boards
        EducationBoard msb = makeBoard("MSB", "Maharashtra State Board (SSC)", "India",
                "Balbharati & MSBSHSE syllabus slot. Import official PDF/CSV per academic year to mark VERIFIED.", "PENDING_VERIFICATION");
        EducationBoard cbse = makeBoard("CBSE", "Central Board of Secondary Education (CBSE)", "India",
                "NCERT & CBSE syllabus slot. Import official PDF/CSV per academic year to mark VERIFIED.", "PENDING_VERIFICATION");
        EducationBoard ibExt = makeBoard("IB_EXT", "International / Other State Boards (Extensible)", "Global",
                "Extensible curriculum container ready for ICSE, IGCSE, or IB imports.", "PENDING_VERIFICATION");

        AcademicYear ayMsb = makeYear(msb, "2026-27");
        AcademicYear ayCbse = makeYear(cbse, "2026-27");
        makeYear(ibExt, "2026-27");

        makeVersion(msb, ayMsb, "v1.0-pending", "PENDING_VERIFICATION", "Official Maharashtra Balbharati Syllabus (Awaiting Admin Import)");
        makeVersion(cbse, ayCbse, "v1.0-pending", "PENDING_VERIFICATION", "Official NCERT/CBSE Syllabus (Awaiting Admin Import)");

        // Classes: Nursery to 10th
        AcademicClass nursery = makeClass("NURSERY", "Nursery", 1, "NURSERY_UKG", "PLAYFUL");
        makeClass("LKG", "LKG", 2, "NURSERY_UKG", "PLAYFUL");
        makeClass("UKG", "UKG", 3, "NURSERY_UKG", "PLAYFUL");
        AcademicClass c1 = makeClass("CLASS_1", "Class 1", 4, "PRIMARY_1_2", "PLAYFUL");
        makeClass("CLASS_2", "Class 2", 5, "PRIMARY_1_2", "PLAYFUL");
        makeClass("CLASS_3", "Class 3", 6, "PRIMARY_3_5", "PLAYFUL");
        makeClass("CLASS_4", "Class 4", 7, "PRIMARY_3_5", "PLAYFUL");
        AcademicClass c5 = makeClass("CLASS_5", "Class 5", 8, "PRIMARY_3_5", "PLAYFUL");
        makeClass("CLASS_6", "Class 6", 9, "MIDDLE_6_8", "EXPLORER");
        makeClass("CLASS_7", "Class 7", 10, "MIDDLE_6_8", "EXPLORER");
        AcademicClass c8 = makeClass("CLASS_8", "Class 8", 11, "MIDDLE_6_8", "EXPLORER");
        makeClass("CLASS_9", "Class 9", 12, "SECONDARY_9_10", "EXPLORER");
        AcademicClass c10 = makeClass("CLASS_10", "Class 10", 13, "SECONDARY_9_10", "EXPLORER");

        // Sample verified subjects + chapters + 20-section lessons + quizzes
        // --- NURSERY (Playful) ---
        Subject nEng = makeSubject(msb, nursery, ayMsb, "ENG_NUR", "Alphabet & Phonics", "अक्षर ओळख आणि ध्वनी", "अक्षर और ध्वनि", "Letteria", "#f97316", "sparkles", "PENDING_VERIFICATION", true);
        makeSubject(msb, nursery, ayMsb, "NUM_NUR", "Numbers, Shapes & Colours", "अंक, आकार आणि रंग", "संख्याएँ, आकार और रंग", "Numberia", "#06b6d4", "shapes", "PENDING_VERIFICATION", true);
        Chapter nCh1 = makeChapter(nEng, 1, "Fun with Alphabet A–E", "ए ते ई अक्षर मजा", "अक्षर ए–ई का खेल", "Sample interactive phonics starter (pending official board import).", "PENDING_VERIFICATION");
        Topic tPhonics = makeTopic(nCh1, 1, "Vowel Sounds & Words", "स्वर ध्वनी व शब्द", "स्वर ध्वनि और शब्द", "EASY", 15, "VERIFIED");
        makeLesson(tPhonics,
                "Welcome little explorer! Today we will listen, say, and play with the friendly letter sounds A, E, I, O, U.",
                "[\"Recognize letter sounds A to E\",\"Match words to their starting sound\",\"Have fun speaking words out loud\"]",
                "Letters make music! A says 'aah' like Apple, E says 'eh' like Elephant.",
                "Every word starts with a sound. Vowels (A, E, I, O, U) are the singing letters that help build every word you read.",
                "Imagine 5 colorful balloons floating with A, E, I, O, U printed on them!",
                "[{\"term\":\"Apple\",\"example\":\"Starts with A sound\"},{\"term\":\"Elephant\",\"example\":\"Starts with E sound\"}]",
                "[{\"term\":\"Vowel\",\"definition\":\"A special letter sound made with an open mouth: A, E, I, O, U.\"}]",
                "[]",
                "[{\"step\":1,\"text\":\"Say A-A-Apple slowly.\"},{\"step\":2,\"text\":\"Clap when you hear the E in Elephant!\"}]",
                "[{\"front\":\"Which sound starts 'Apple'?\",\"back\":\"A (aah)\"},{\"front\":\"How many vowels are there?\",\"back\":\"5 (A, E, I, O, U)\"}]",
                "[\"Confusing the letter name with its sound.\"]",
                "A, E, I, O, U are the 5 vowel friends. Saying them slowly helps us read!",
                "VERIFIED");
        makeSampleQuiz(tPhonics, nEng, "Phonics Starter Check", "TOPIC_QUIZ", List.of(
                new String[]{"MCQ", "EASY", "Which word starts with the 'A' sound?", "[\"Apple\",\"Ball\",\"Cat\",\"Dog\"]", "Apple", "Apple begins with the vowel sound A!", "2", "Vowel Sounds"},
                new String[]{"TRUE_FALSE", "EASY", "There are 5 vowels in the English alphabet.", "[\"True\",\"False\"]", "True", "The 5 vowels are A, E, I, O, U.", "2", "Vowel Sounds"}
        ));

        // --- CLASS 5 (Maharashtra State Board & CBSE) ---
        Subject c5Math = makeSubject(msb, c5, ayMsb, "MATH_5", "Mathematics", "गणित", "गणित", "Numeron", "#6366f1", "calculator", "VERIFIED", true);
        Subject c5Sci = makeSubject(msb, c5, ayMsb, "EVS_5", "EVS & Science", "परिसर अभ्यास आणि विज्ञान", "पर्यावरण एवं विज्ञान", "BioTerra", "#10b981", "leaf", "VERIFIED", true);
        makeSubject(msb, c5, ayMsb, "ENG_5", "English", "इंग्रजी", "अंग्रेज़ी", "Verbia", "#ec4899", "book", "PENDING_VERIFICATION", true);
        makeSubject(msb, c5, ayMsb, "MAR_5", "Marathi", "मराठी", "मराठी", "Sahitya", "#f59e0b", "feather", "PENDING_VERIFICATION", true);
        makeSubject(msb, c5, ayMsb, "HIN_5", "Hindi", "हिंदी", "हिंदी", "Bhasha", "#ef4444", "message", "PENDING_VERIFICATION", true);

        Chapter mCh1 = makeChapter(c5Math, 1, "Fractions & Equal Parts", "अपूर्णांक आणि समान भाग", "भिन्न और समान भाग", "Sample verified chapter demonstrating the full 20-section EduQuest Learning Engine.", "VERIFIED");
        Topic tFrac = makeTopic(mCh1, 1, "Understanding Fractions", "अपूर्णांकांची ओळख", "भिन्न की समझ", "MEDIUM", 25, "VERIFIED");
        makeSubtopic(tFrac, 1, "Numerator and Denominator");
        makeSubtopic(tFrac, 2, "Like and Unlike Fractions");
        makeLesson(tFrac,
                "Fractions help us share things fairly — like pizzas, chocolates, and ribbons! Let's turn fractions into a superpower.",
                "[\"Identify numerator and denominator\",\"Compare like fractions accurately\",\"Solve real-life sharing problems\"]",
                "A fraction shows a part of a whole. If a chocolate bar has 4 equal pieces and you eat 1, you ate 1/4 of it!",
                "Every fraction is written as a/b where 'a' (numerator) is the number of selected equal parts and 'b' (denominator, b ≠ 0) is the total number of equal parts in one whole. Like fractions share the same denominator, making them easy to add and compare.",
                "Picture a circle cut into 4 equal slices with 3 shaded in indigo — that visual represents 3/4.",
                "[{\"term\":\"Sharing a Pizza\",\"example\":\"2 out of 8 equal slices = 2/8 = 1/4\"},{\"term\":\"Half a Glass of Water\",\"example\":\"1 out of 2 equal parts = 1/2\"}]",
                "[{\"term\":\"Numerator\",\"definition\":\"The top number showing how many equal parts are counted.\"},{\"term\":\"Denominator\",\"definition\":\"The bottom number showing total equal parts in the whole.\"}]",
                "[{\"name\":\"Adding Like Fractions\",\"formula\":\"a/d + b/d = (a + b) / d\"}]",
                "[{\"step\":1,\"text\":\"Problem: Add 1/5 + 2/5.\"},{\"step\":2,\"text\":\"Both have denominator 5 (like fractions).\"},{\"step\":3,\"text\":\"Add numerators: 1 + 2 = 3. Keep denominator 5 → Answer: 3/5.\"}]",
                "[{\"front\":\"In 5/8, which number is the denominator?\",\"back\":\"8 (total equal parts)\"},{\"front\":\"What is 1/4 + 2/4?\",\"back\":\"3/4\"},{\"front\":\"Can a denominator be zero?\",\"back\":\"No! Division by zero is undefined.\"}]",
                "[\"Adding the denominators together (wrong: 1/4 + 1/4 = 2/8).\",\"Thinking pieces do not need to be equal in size.\"]",
                "A fraction represents equal parts of a whole. Numerator sits on top, denominator sits on the bottom. For like fractions, add only the numerators!",
                "VERIFIED");
        makeSampleQuiz(tFrac, c5Math, "Fractions Mastery Quiz", "TOPIC_QUIZ", List.of(
                new String[]{"MCQ", "EASY", "In the fraction 3/7, what is the numerator?", "[\"3\",\"7\",\"10\",\"4\"]", "3", "The numerator is the top number (3).", "2", "Numerator & Denominator"},
                new String[]{"MCQ", "MEDIUM", "What is 2/5 + 1/5?", "[\"3/5\",\"3/10\",\"1/5\",\"2/10\"]", "3/5", "When denominators match, add only the numerators: 2+1=3, so 3/5.", "2", "Adding Like Fractions"},
                new String[]{"TRUE_FALSE", "EASY", "In a fraction, all parts of the whole must be equal in size.", "[\"True\",\"False\"]", "True", "Equal parts are required for a valid fraction.", "2", "Understanding Fractions"},
                new String[]{"FILL_BLANK", "MEDIUM", "The bottom number of a fraction is called the ________.", "[]", "denominator", "The denominator tells total equal parts.", "2", "Numerator & Denominator"},
                new String[]{"SHORT_ANSWER", "ADVANCED", "Explain briefly how you compare 2/6 and 5/6.", "[]", "numerator", "Compare the numerators because both have the same denominator 6: 5 > 2 so 5/6 is larger.", "2", "Comparing Fractions"}
        ));

        Chapter sCh1 = makeChapter(c5Sci, 1, "Plants & Photosynthesis", "वनस्पती आणि प्रकाशसंश्लेषण", "पौधे और प्रकाश संश्लेषण", "Sample verified chapter on how green plants make food.", "VERIFIED");
        Topic tPhoto = makeTopic(sCh1, 1, "How Plants Make Food", "वनस्पती अन्न कसे बनवतात", "पौधे भोजन कैसे बनाते हैं", "EASY", 20, "VERIFIED");
        makeLesson(tPhoto,
                "Plants don't walk to a kitchen — they have solar-powered kitchens right inside their leaves!",
                "[\"List the 4 ingredients needed for photosynthesis\",\"Describe the role of chlorophyll\",\"Explain why plants are called producers\"]",
                "Leaves use sunlight, water, and air (CO₂) to cook food (glucose) and give us fresh oxygen to breathe!",
                "Photosynthesis occurs mainly in the chloroplasts of green leaves containing chlorophyll. Roots absorb water, stomata take in carbon dioxide, and sunlight powers the chemical reaction to produce glucose and release oxygen.",
                "Draw a green leaf with arrows IN (Sunlight, Water, CO₂) and arrows OUT (Glucose, Oxygen).",
                "[{\"term\":\"Forests & Parks\",\"example\":\"Trees keep air fresh by releasing oxygen.\"},{\"term\":\"Vegetable Gardens\",\"example\":\"Sunlight helps spinach and tomato plants grow.\"}]",
                "[{\"term\":\"Chlorophyll\",\"definition\":\"The green pigment in leaves that traps sunlight.\"},{\"term\":\"Stomata\",\"definition\":\"Tiny pores on leaves through which air enters and exits.\"}]",
                "[{\"name\":\"Word Equation\",\"formula\":\"CO₂ + Water + Sunlight (Chlorophyll) → Glucose + Oxygen\"}]",
                "[{\"step\":1,\"text\":\"Roots drink water from soil.\"},{\"step\":2,\"text\":\"Leaves breathe in CO₂ via stomata.\"},{\"step\":3,\"text\":\"Sunlight triggers food creation and O₂ release.\"}]",
                "[{\"front\":\"Which gas do plants release during photosynthesis?\",\"back\":\"Oxygen (O₂)\"},{\"front\":\"Why are leaves green?\",\"back\":\"Because of Chlorophyll.\"}]",
                "[\"Thinking plants only get food from soil.\",\"Forgetting sunlight is essential for photosynthesis.\"]",
                "Green plants are Earth's food makers. With sunlight, water, and CO₂, chlorophyll-rich leaves create glucose and oxygen.",
                "VERIFIED");
        makeSampleQuiz(tPhoto, c5Sci, "Photosynthesis Check", "TOPIC_QUIZ", List.of(
                new String[]{"MCQ", "EASY", "Which pigment gives leaves their green color?", "[\"Chlorophyll\",\"Hemoglobin\",\"Melanin\",\"Insulin\"]", "Chlorophyll", "Chlorophyll absorbs sunlight for photosynthesis.", "2", "Chlorophyll"},
                new String[]{"TRUE_FALSE", "EASY", "Plants release Oxygen during photosynthesis.", "[\"True\",\"False\"]", "True", "Oxygen is released as a vital byproduct.", "2", "Photosynthesis"}
        ));

        // --- CLASS 8 (CBSE Explorer Mode) ---
        Subject c8Phys = makeSubject(cbse, c8, ayCbse, "PHY_8", "Physics & Force", "भौतिकशास्त्र", "भौतिक विज्ञान", "Gravitas", "#3b82f6", "atom", "VERIFIED", true);
        makeSubject(cbse, c8, ayCbse, "MATH_8", "Mathematics", "गणित", "गणित", "Algorithma", "#8b5cf6", "calculator", "PENDING_VERIFICATION", true);
        makeSubject(cbse, c8, ayCbse, "CHEM_8", "Chemistry", "रसायनशास्त्र", "रसायन विज्ञान", "Molecula", "#14b8a6", "flask", "PENDING_VERIFICATION", true);
        makeSubject(cbse, c8, ayCbse, "CS_8", "Computer Science", "संगणक शास्त्र", "कंप्यूटर विज्ञान", "Cyberia", "#f97316", "code", "PENDING_VERIFICATION", true);
        Chapter pCh1 = makeChapter(c8Phys, 1, "Force and Pressure", "बल आणि दाब", "बल तथा दाब", "Explore how pushes, pulls, and pressure shape motion in our universe.", "VERIFIED");
        Topic tForce = makeTopic(pCh1, 1, "Force, Mass & Motion", "बल, वस्तुमान आणि गती", "बल, द्रव्यमान और गति", "MEDIUM", 30, "VERIFIED");
        makeLesson(tForce,
                "From kicking a football to launching a rocket, forces govern every motion around us.",
                "[\"Define force and its SI unit\",\"Apply F = m × a to simple problems\",\"Distinguish contact and non-contact forces\"]",
                "A force is a push or pull. Heavier objects need more force to speed up!",
                "Force is a vector quantity measured in Newtons (N). It can change an object's speed, direction, or shape. Contact forces include friction and muscular force; non-contact forces include gravity, magnetic, and electrostatic forces.",
                "Use the Virtual Science Lab Force Simulator to vary mass and applied force and watch acceleration respond live.",
                "[{\"term\":\"Friction\",\"example\":\"Car brakes slow down wheels using friction.\"},{\"term\":\"Gravity\",\"example\":\"Earth pulls falling apples downward.\"}]",
                "[{\"term\":\"Newton (N)\",\"definition\":\"The SI unit of force.\"},{\"term\":\"Pressure\",\"definition\":\"Force applied per unit area (P = F / A).\"}]",
                "[{\"name\":\"Force Formula\",\"formula\":\"F = m × a\"},{\"name\":\"Pressure Formula\",\"formula\":\"P = F / A\"}]",
                "[{\"step\":1,\"text\":\"Given mass m = 4 kg, acceleration a = 3 m/s².\"},{\"step\":2,\"text\":\"Use F = m × a = 4 × 3 = 12 N.\"}]",
                "[{\"front\":\"SI unit of force?\",\"back\":\"Newton (N)\"},{\"front\":\"Formula for pressure?\",\"back\":\"P = F / A (Force divided by Area)\"}]",
                "[\"Forgetting to divide by area when calculating pressure.\",\"Confusing mass (kg) with weight/force (N).\"]",
                "Forces push or pull objects and are measured in Newtons. Use F = m×a for motion and P = F/A for pressure.",
                "VERIFIED");
        makeSampleQuiz(tForce, c8Phys, "Force & Pressure Assessment", "CHAPTER_TEST", List.of(
                new String[]{"MCQ", "EASY", "What is the SI unit of Force?", "[\"Newton\",\"Joule\",\"Watt\",\"Pascal\"]", "Newton", "Force is measured in Newtons (N).", "2", "Units"},
                new String[]{"MCQ", "MEDIUM", "If m = 5 kg and a = 4 m/s², what is Force F?", "[\"20 N\",\"9 N\",\"1.25 N\",\"40 N\"]", "20 N", "F = m × a = 5 × 4 = 20 N.", "3", "Force Formula"}
        ));

        // Class 1 & Class 10 placeholder subjects showing PENDING_VERIFICATION workflow clearly
        makeSubject(msb, c1, ayMsb, "ENG_1", "English", "इंग्रजी", "अंग्रेज़ी", "WordWorld", "#ec4899", "book", "PENDING_VERIFICATION", false);
        makeSubject(msb, c10, ayMsb, "MATH_10", "Mathematics (Algebra & Geometry)", "गणित", "गणित", "Tensoris", "#6366f1", "calculator", "PENDING_VERIFICATION", false);
        makeSubject(cbse, c10, ayCbse, "SCI_10", "Science (Physics, Chem, Bio)", "विज्ञान", "विज्ञान", "CosmosLab", "#0ea5e9", "atom", "PENDING_VERIFICATION", false);

        // Missions & Achievements
        makeMission("DAILY_LESSON", "Explore a Lesson", "Open and complete 1 topic lesson today.", "DAILY", 1, 40, 20, "LESSON_COMPLETE");
        makeMission("DAILY_QUIZ", "Quiz Challenger", "Complete 1 quiz or chapter test today.", "DAILY", 1, 50, 25, "QUIZ");
        makeMission("DAILY_GAME", "Play & Learn", "Finish 1 interactive learning game mission.", "DAILY", 1, 35, 15, "GAME");
        makeAchievement("FIRST_100_XP", "Rising Star", "Earned your first 100 XP in EduQuest!", "star", "XP", 30, 15);
        makeAchievement("GALAXY_EXPLORER", "Galaxy Explorer", "Reached 500 XP across learning planets.", "rocket", "XP", 60, 40);
        makeAchievement("LEVEL_3_STAR", "Level 3 Scholar", "Reached Level 3 through verified learning.", "crown", "LEVEL", 75, 50);
        makeAchievement("QUIZ_MASTER", "Quiz Ace", "Scored 80% or higher on an assessment.", "trophy", "QUIZ", 50, 30);
        makeAchievement("FIRST_GAME_WIN", "Game Adventurer", "Completed your first educational game mission.", "gamepad", "GAME", 30, 20);

        // Non-production Demo Accounts
        String demoPw = encoder.encode("EduQuest@123");

        User uStu5 = makeUser("student@eduquest.demo", demoPw, "Aarav Sharma", rStudent, "en");
        StudentProfile sp5 = new StudentProfile();
        sp5.setUser(uStu5); sp5.setStudentCode("EQ-DEMO05");
        sp5.setBoard(msb); sp5.setAcademicClass(c5);
        sp5.setAvatarId("astronaut-blue"); sp5.setXp(240); sp5.setCoins(135); sp5.setLevel(2);
        sp5.setParentalConsentGiven(true);
        sp5 = studentRepo.save(sp5);
        makeStreak(sp5, 4, 7);

        User uStu8 = makeUser("explorer@eduquest.demo", demoPw, "Meera Deshmukh", rStudent, "mr");
        StudentProfile sp8 = new StudentProfile();
        sp8.setUser(uStu8); sp8.setStudentCode("EQ-DEMO08");
        sp8.setBoard(cbse); sp8.setAcademicClass(c8);
        sp8.setAvatarId("scientist-purple"); sp8.setXp(520); sp8.setCoins(280); sp8.setLevel(3);
        sp8.setParentalConsentGiven(true);
        sp8 = studentRepo.save(sp8);
        makeStreak(sp8, 6, 12);

        User uParent = makeUser("parent@eduquest.demo", demoPw, "Priya Sharma", rParent, "en");
        ParentProfile pp = new ParentProfile(); pp.setUser(uParent); pp = parentRepo.save(pp);
        ParentChildLink link = new ParentChildLink();
        link.setParent(pp); link.setStudent(sp5); link.setRelationshipLabel("Mother");
        linkRepo.save(link);

        User uTeacher = makeUser("teacher@eduquest.demo", demoPw, "Prof. Rajesh Kulkarni", rTeacher, "en");
        TeacherProfile tp = new TeacherProfile();
        tp.setUser(uTeacher); tp.setSpecialization("Mathematics & Science"); tp.setSchoolName("EduQuest Demo Academy");
        tp = teacherRepo.save(tp);

        Classroom cr = new Classroom();
        cr.setTeacher(tp); cr.setName("Class 5 Galaxy Batch A"); cr.setInviteCode("CLS-EQ5A");
        cr.setBoard(msb); cr.setAcademicClass(c5);
        cr = classroomRepo.save(cr);
        ClassroomStudent cs = new ClassroomStudent();
        cs.setClassroom(cr); cs.setStudent(sp5); csRepo.save(cs);

        Assignment asgn = new Assignment();
        asgn.setClassroom(cr); asgn.setTeacher(tp);
        asgn.setTitle("Complete Understanding Fractions Lesson");
        asgn.setDescription("Read the 20-section topic page and take the Fractions Mastery Quiz.");
        asgn.setAssignmentType("LESSON"); asgn.setTopic(tFrac);
        asgn.setDueDate(LocalDate.now().plusDays(4));
        assignmentRepo.save(asgn);

        makeUser("admin@eduquest.demo", demoPw, "EduQuest Administrator", rAdmin, "en");

        Notification n1 = new Notification();
        n1.setUser(uStu5);
        n1.setTitle("Welcome to EduQuest Universe!");
        n1.setBody("Start your first daily mission or visit the Learning Galaxy to earn XP and EduCoins.");
        n1.setCategory("MISSION");
        notifRepo.save(n1);
    }

    private EducationBoard makeBoard(String code, String name, String country, String desc, String status) {
        EducationBoard b = new EducationBoard();
        b.setCode(code); b.setName(name); b.setCountry(country); b.setDescription(desc); b.setVerificationStatus(status);
        return boardRepo.save(b);
    }
    private AcademicYear makeYear(EducationBoard b, String label) {
        AcademicYear y = new AcademicYear(); y.setBoard(b); y.setLabel(label); y.setCurrentYear(true);
        return yearRepo.save(y);
    }
    private void makeVersion(EducationBoard b, AcademicYear y, String tag, String status, String source) {
        CurriculumVersion v = new CurriculumVersion();
        v.setBoard(b); v.setAcademicYear(y); v.setVersionTag(tag); v.setStatus(status); v.setSourceTitle(source);
        versionRepo.save(v);
    }
    private AcademicClass makeClass(String code, String name, int order, String stage, String uiMode) {
        AcademicClass c = new AcademicClass();
        c.setCode(code); c.setName(name); c.setDisplayOrder(order); c.setStage(stage); c.setUiMode(uiMode);
        return classRepo.save(c);
    }
    private Subject makeSubject(EducationBoard b, AcademicClass c, AcademicYear y, String code, String name,
                                String mr, String hi, String planet, String color, String icon, String status, boolean pub) {
        Subject s = new Subject();
        s.setBoard(b); s.setAcademicClass(c); s.setAcademicYear(y);
        s.setCode(code); s.setName(name); s.setNameMr(mr); s.setNameHi(hi);
        s.setPlanetName(planet); s.setPlanetColor(color); s.setIcon(icon);
        s.setVerificationStatus(status); s.setPublished(pub);
        s.setSourceReference("Demo Seed — " + status);
        return subjectRepo.save(s);
    }
    private Chapter makeChapter(Subject s, int num, String title, String mr, String hi, String sum, String status) {
        Chapter ch = new Chapter();
        ch.setSubject(s); ch.setChapterNumber(num); ch.setTitle(title); ch.setTitleMr(mr); ch.setTitleHi(hi);
        ch.setSummary(sum); ch.setVerificationStatus(status); ch.setPublished(true);
        return chapterRepo.save(ch);
    }
    private Topic makeTopic(Chapter ch, int order, String title, String mr, String hi, String diff, int mins, String status) {
        Topic t = new Topic();
        t.setChapter(ch); t.setTopicOrder(order); t.setTitle(title); t.setTitleMr(mr); t.setTitleHi(hi);
        t.setDifficulty(diff); t.setEstimatedMinutes(mins); t.setVerificationStatus(status); t.setPublished(true);
        return topicRepo.save(t);
    }
    private void makeSubtopic(Topic t, int order, String title) {
        Subtopic st = new Subtopic(); st.setTopic(t); st.setSubtopicOrder(order); st.setTitle(title); st.setVerificationStatus("VERIFIED");
        subtopicRepo.save(st);
    }
    private void makeLesson(Topic t, String intro, String obj, String simple, String detailed, String visual,
                            String examples, String defs, String formulas, String steps, String flashcards,
                            String mistakes, String summary, String status) {
        Lesson l = new Lesson();
        l.setTopic(t); l.setIntroduction(intro); l.setObjectivesJson(obj);
        l.setSimpleExplanation(simple); l.setDetailedExplanation(detailed); l.setVisualExplanation(visual);
        l.setAnimationConfigJson("{\"type\":\"orbit-pulse\"}");
        l.setRealLifeExamplesJson(examples); l.setDefinitionsJson(defs); l.setFormulasJson(formulas);
        l.setStepByStepExamplesJson(steps);
        l.setInteractiveActivityJson("{\"title\":\"Quick Concept Match\",\"prompt\":\"Read each card and mark your confidence!\"}");
        l.setEasyQuestionsJson("[\"Recall the main definition in one sentence.\"]");
        l.setMediumQuestionsJson("[\"Give one real-life example from your home or school.\"]");
        l.setAdvancedQuestionsJson("[\"Explain what would happen if the key rule changed.\"]");
        l.setTopicChallengeJson("{\"title\":\"Topic Boss Challenge\",\"rewardXp\":50}");
        l.setFlashcardsJson(flashcards);
        l.setWorksheetJson("[\"Write 2 key definitions\",\"Solve 1 example step by step\",\"Draw a quick diagram\"]");
        l.setCommonMistakesJson(mistakes);
        l.setSummary(summary);
        l.setVerificationStatus(status);
        lessonRepo.save(l);
    }
    private void makeSampleQuiz(Topic t, Subject s, String title, String type, List<String[]> qns) {
        Quiz q = new Quiz();
        q.setTitle(title); q.setQuizType(type); q.setTopic(t); q.setSubject(s);
        q.setBoard(s.getBoard()); q.setAcademicClass(s.getAcademicClass());
        q.setDurationMinutes(10); q.setPassingPercentage(40);
        q = quizRepo.save(q);
        int total = 0;
        for (String[] row : qns) {
            Question qn = new Question();
            qn.setQuiz(q); qn.setQuestionType(row[0]); qn.setDifficulty(row[1]);
            qn.setPrompt(row[2]); qn.setOptionsJson(row[3]); qn.setCorrectAnswer(row[4]);
            qn.setExplanation(row[5]); int m = Integer.parseInt(row[6]); qn.setMarks(m); qn.setTopicTag(row[7]);
            total += m;
            questionRepo.save(qn);
        }
        q.setTotalMarks(total);
        quizRepo.save(q);
    }
    private void makeMission(String code, String title, String desc, String type, int target, int xp, int coins, String action) {
        Mission m = new Mission(); m.setCode(code); m.setTitle(title); m.setDescription(desc);
        m.setMissionType(type); m.setTargetCount(target); m.setXpReward(xp); m.setCoinReward(coins); m.setActionType(action);
        missionRepo.save(m);
    }
    private void makeAchievement(String code, String title, String desc, String icon, String cat, int xp, int coins) {
        Achievement a = new Achievement(); a.setCode(code); a.setTitle(title); a.setDescription(desc);
        a.setIcon(icon); a.setCategory(cat); a.setXpReward(xp); a.setCoinReward(coins);
        achievementRepo.save(a);
    }
    private User makeUser(String email, String hash, String name, Role role, String lang) {
        User u = new User(); u.setEmail(email); u.setPasswordHash(hash); u.setFullName(name);
        u.setRole(role); u.setPreferredLanguage(lang); u.setActive(true); u.setEmailVerified(true);
        return userRepo.save(u);
    }
    private void makeStreak(StudentProfile sp, int cur, int best) {
        LearningStreak ls = new LearningStreak(); ls.setStudent(sp); ls.setCurrentStreak(cur);
        ls.setLongestStreak(best); ls.setLastActivityDate(LocalDate.now());
        streakRepo.save(ls);
    }
}
