package com.eduquest.config;

import com.eduquest.curriculum.*;
import com.eduquest.learning.Lesson;
import com.eduquest.learning.LessonRepository;
import com.eduquest.quiz.Question;
import com.eduquest.quiz.QuestionRepository;
import com.eduquest.quiz.Quiz;
import com.eduquest.quiz.QuizRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Idempotently expands the curriculum scaffold across all classes (Nursery to 10th)
 * for Maharashtra State Board (MSB) and CBSE.
 * Official textbook entries awaiting PDF import are explicitly marked PENDING_VERIFICATION.
 * Foundational concept lessons included here are marked VERIFIED starter content.
 */
@Component
@Order(2)
public class CurriculumExpansionInitializer implements CommandLineRunner {
    private final EducationBoardRepository boardRepo;
    private final AcademicYearRepository yearRepo;
    private final AcademicClassRepository classRepo;
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;
    private final SubtopicRepository subtopicRepo;
    private final LessonRepository lessonRepo;
    private final QuizRepository quizRepo;
    private final QuestionRepository questionRepo;

    public CurriculumExpansionInitializer(EducationBoardRepository boardRepo, AcademicYearRepository yearRepo,
                                          AcademicClassRepository classRepo, SubjectRepository subjectRepo,
                                          ChapterRepository chapterRepo, TopicRepository topicRepo,
                                          SubtopicRepository subtopicRepo, LessonRepository lessonRepo,
                                          QuizRepository quizRepo, QuestionRepository questionRepo) {
        this.boardRepo = boardRepo; this.yearRepo = yearRepo; this.classRepo = classRepo;
        this.subjectRepo = subjectRepo; this.chapterRepo = chapterRepo; this.topicRepo = topicRepo;
        this.subtopicRepo = subtopicRepo; this.lessonRepo = lessonRepo;
        this.quizRepo = quizRepo; this.questionRepo = questionRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        EducationBoard msb = boardRepo.findByCodeIgnoreCase("MSB").orElse(null);
        EducationBoard cbse = boardRepo.findByCodeIgnoreCase("CBSE").orElse(null);
        if (msb == null || cbse == null) return;

        // Guard: run once if Class 10 Chemistry/Physics expansion isn't added yet
        boolean alreadyExpanded = subjectRepo.findAll().stream().anyMatch(s -> "EXP_PHY_10_CBSE".equals(s.getCode()));
        if (alreadyExpanded) return;

        AcademicYear ayMsb = yearRepo.findByBoardId(msb.getId()).stream().findFirst().orElse(null);
        AcademicYear ayCbse = yearRepo.findByBoardId(cbse.getId()).stream().findFirst().orElse(null);

        // --- NURSERY, LKG, UKG ---
        addFullStageSubjects(msb, ayMsb, "NURSERY", new String[][]{
                {"EXP_COL_NUR", "Colours, Shapes & Art", "रंग, आकार आणि कला", "रंग, आकार और कला", "Chromia", "#f59e0b", "shapes", "VERIFIED"},
                {"EXP_RHY_NUR", "Rhymes, Stories & Values", "गाणी, गोष्टी आणि मूल्ये", "कविताएँ और कहानियाँ", "Storyia", "#ec4899", "book", "PENDING_VERIFICATION"},
                {"EXP_ENV_NUR", "Animals, Fruits & Vegetables", "प्राणी, फळे आणि भाज्या", "जानवर, फल और सब्ज़ियाँ", "NatureKid", "#10b981", "leaf", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(msb, "NURSERY", "EXP_COL_NUR", "Primary Colours & Shapes", "मूलभूत रंग आणि आकार", "प्राथमिक रंग और आकार",
                "Red, Blue, and Yellow are the three magic starter colours!",
                "Discover circles, squares, triangles, and the three primary colours all around your home.",
                "Red, Yellow, and Blue cannot be made by mixing other colours. A circle is round with no corners, a triangle has 3 sides, and a square has 4 equal sides.",
                "Look at a red apple (circle), a yellow sun (circle), and a blue slice of sky!",
                "Primary colours are Red, Yellow, Blue. Basic shapes are Circle, Square, Triangle.",
                "Which shape has 3 sides?", "[\"Triangle\",\"Circle\",\"Square\",\"Star\"]", "Triangle", "A triangle always has 3 straight sides and 3 corners.");

        addFullStageSubjects(cbse, ayCbse, "LKG", new String[][]{
                {"EXP_ENG_LKG", "English Phonics & Sight Words", "इंग्रजी ध्वनीशास्त्र", "अंग्रेज़ी ध्वनिविज्ञान", "Phonica", "#f97316", "sparkles", "PENDING_VERIFICATION"},
                {"EXP_NUM_LKG", "Numbers 1–50 & Counting", "अंक १–५० आणि मोजणी", "गिनती 1–50", "Countia", "#06b6d4", "calculator", "VERIFIED"},
                {"EXP_EVS_LKG", "My World & Good Habits", "माझे जग आणि चांगल्या सवयी", "मेरी दुनिया और अच्छी आदतें", "HabitLand", "#22c55e", "leaf", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "LKG", "EXP_NUM_LKG", "Counting 1 to 20", "१ ते २० मोजणी", "1 से 20 तक गिनती",
                "Counting helps us know how many toys, stars, or apples we have!",
                "Count one by one by pointing at each object as you say the number aloud.",
                "Numbers follow a steady order: 1, 2, 3, ..., 10, 11, ..., 20. Each next number is 1 more than the previous number.",
                "Count your 10 fingers and 10 toes — together they make 20!",
                "Every number adds 1 more. 10 fingers + 10 toes = 20.",
                "Which number comes right after 9?", "[\"10\",\"8\",\"11\",\"7\"]", "10", "9 + 1 = 10.");

        addFullStageSubjects(cbse, ayCbse, "UKG", new String[][]{
                {"EXP_ENG_UKG", "Reading Short Sentences", "लहान वाक्य वाचन", "छोटे वाक्य पढ़ना", "Readia", "#ec4899", "book", "PENDING_VERIFICATION"},
                {"EXP_NUM_UKG", "Basic Addition & Subtraction", "सोपी बेरीज व वजाबाकी", "सरल जोड़ और घटाव", "PlusMinus", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_COM_UKG", "Basic Communication & Rhymes", "संवाद आणि कविता", "संवाद और कविताएँ", "TalkStar", "#f59e0b", "message", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "UKG", "EXP_NUM_UKG", "Fun Addition Within 10", "१० पर्यंतची बेरीज", "10 के भीतर जोड़",
                "Addition means putting two groups together to find the total!",
                "If you have 3 mangoes and get 2 more, count them all together: 1, 2, 3, 4, 5!",
                "The '+' sign means 'plus' (add together) and '=' means 'equals' (the total is).",
                "3 + 2 = 5, 4 + 4 = 8, and 6 + 1 = 7.",
                "Use '+' to join groups together and count the total!",
                "What is 4 + 3?", "[\"7\",\"6\",\"8\",\"5\"]", "7", "Counting 3 forward from 4 gives 5, 6, 7.");

        // --- CLASS 1 & 2 ---
        addFullStageSubjects(msb, ayMsb, "CLASS_1", new String[][]{
                {"EXP_MATH_1_MSB", "Mathematics", "गणित", "गणित", "NumeraOne", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_EVS_1_MSB", "EVS & General Awareness", "परिसर अभ्यास", "पर्यावरण अध्ययन", "GreenStep", "#10b981", "leaf", "PENDING_VERIFICATION"},
                {"EXP_HIN_1_MSB", "Hindi", "हिंदी", "हिंदी", "BhashaOne", "#ef4444", "book", "PENDING_VERIFICATION"},
                {"EXP_ART_1_MSB", "Art & Creativity", "कला आणि सृजनशीलता", "कला और रचनात्मकता", "Artiva", "#f59e0b", "sparkles", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(msb, "CLASS_1", "EXP_MATH_1_MSB", "Place Value: Tens & Ones", "दशक आणि एकक", "दहाई और इकाई",
                "Grouping 10 sticks into one bundle makes big numbers easy to read!",
                "A 2-digit number has Tens on the left and Ones on the right.",
                "For example, in 24: 2 groups of ten (20) + 4 ones (4) = 24. Bundling into tens helps us add quickly.",
                "2 bundles of 10 pencils + 3 loose pencils = 23 pencils!",
                "Tens sit on the left, Ones sit on the right. 10 Ones = 1 Ten.",
                "In the number 37, what digit is in the Tens place?", "[\"3\",\"7\",\"30\",\"10\"]", "3", "3 is in the tens place (value 30) and 7 is in the ones place.");

        addFullStageSubjects(cbse, ayCbse, "CLASS_2", new String[][]{
                {"EXP_MATH_2_CBSE", "Mathematics", "गणित", "गणित", "NumeraTwo", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_ENG_2_CBSE", "English Grammar & Reading", "इंग्रजी व्याकरण", "अंग्रेज़ी व्याकरण", "WordCraft", "#ec4899", "book", "PENDING_VERIFICATION"},
                {"EXP_CS_2_CBSE", "Computer Fundamentals", "संगणक मूलभूत", "कंप्यूटर मूल बातें", "ByteBuddy", "#06b6d4", "code", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "CLASS_2", "EXP_MATH_2_CBSE", "Introduction to Multiplication", "गुणाकाराची ओळख", "गुणा का परिचय",
                "Multiplication is a super-fast shortcut for repeated addition!",
                "Instead of adding 2 + 2 + 2, we can simply say 3 × 2 = 6.",
                "The '×' symbol means 'groups of'. 4 × 3 means 4 equal groups of 3 objects, which totals 12.",
                "3 plates with 2 cookies each = 3 × 2 = 6 cookies!",
                "Multiplication is repeated addition of equal groups.",
                "Which expression equals 5 + 5 + 5?", "[\"3 × 5\",\"5 × 5\",\"2 × 5\",\"3 + 5\"]", "3 × 5", "There are 3 equal groups of 5.");

        // --- CLASS 3, 4, 5 ---
        addFullStageSubjects(msb, ayMsb, "CLASS_3", new String[][]{
                {"EXP_MATH_3_MSB", "Mathematics", "गणित", "गणित", "MathNova", "#6366f1", "calculator", "PENDING_VERIFICATION"},
                {"EXP_SCI_3_MSB", "EVS / Science", "परिसर अभ्यास / विज्ञान", "विज्ञान", "BioSpark", "#10b981", "leaf", "VERIFIED"},
                {"EXP_SS_3_MSB", "Social Studies", "सामाजिक अभ्यास", "सामाजिक अध्ययन", "GlobeKid", "#f59e0b", "globe", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(msb, "CLASS_3", "EXP_SCI_3_MSB", "Our Solar System", "आपली सूर्यमाला", "हमारा सौर मंडल",
                "Eight amazing planets dance in orbits around our glowing star, the Sun!",
                "From closest to farthest: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune.",
                "The inner rocky planets (Mercury–Mars) are smaller, while the outer gas/ice giants (Jupiter–Neptune) are much larger. Earth is the only known planet with liquid water oceans and life.",
                "Remember the order with: My Very Educated Mother Just Served Us Noodles!",
                "8 planets orbit the Sun. Earth is the 3rd planet and supports life.",
                "Which planet is known as the Red Planet?", "[\"Mars\",\"Venus\",\"Jupiter\",\"Saturn\"]", "Mars", "Iron oxide (rust) dust gives Mars its reddish color.");

        addFullStageSubjects(cbse, ayCbse, "CLASS_4", new String[][]{
                {"EXP_MATH_4_CBSE", "Mathematics", "गणित", "गणित", "GeoOrbit", "#6366f1", "calculator", "PENDING_VERIFICATION"},
                {"EXP_SCI_4_CBSE", "Science", "विज्ञान", "विज्ञान", "EcoSphere", "#10b981", "leaf", "VERIFIED"},
                {"EXP_CS_4_CBSE", "Computer Education", "संगणक शिक्षण", "कंप्यूटर शिक्षा", "LogicLand", "#0ea5e9", "code", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "CLASS_4", "EXP_SCI_4_CBSE", "States of Matter", "पदार्थांच्या अवस्था", "पदार्थ की अवस्थाएँ",
                "Everything around you — ice, water, and steam — is made of tiny moving particles!",
                "Matter exists mainly as Solids (fixed shape), Liquids (flow & take container shape), and Gases (spread everywhere).",
                "Heating gives particles more energy to break apart: Solid → Liquid (melting) → Gas (evaporation). Cooling reverses the process.",
                "Ice cube (solid) melts into drinking water (liquid) and boils into steam (gas).",
                "Solid keeps shape, Liquid flows, Gas expands to fill space.",
                "Which state of matter has a definite shape and volume?", "[\"Solid\",\"Liquid\",\"Gas\",\"Plasma\"]", "Solid", "Particles in a solid are tightly packed in fixed positions.");

        // --- CLASS 6, 7, 8 ---
        addFullStageSubjects(msb, ayMsb, "CLASS_6", new String[][]{
                {"EXP_MATH_6_MSB", "Mathematics", "गणित", "गणित", "Integera", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_SCI_6_MSB", "Science (Phy, Chem, Bio)", "विज्ञान", "विज्ञान", "LabWorld", "#10b981", "atom", "PENDING_VERIFICATION"},
                {"EXP_HIS_6_MSB", "History & Civics", "इतिहास आणि नागरिकशास्त्र", "इतिहास और नागरिक शास्त्र", "Chronos", "#f59e0b", "clock", "PENDING_VERIFICATION"},
                {"EXP_GEO_6_MSB", "Geography", "भूगोल", "भूगोल", "TerraMap", "#0ea5e9", "globe", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(msb, "CLASS_6", "EXP_MATH_6_MSB", "Integers & Number Line", "पूर्णांक संख्या", "पूर्णांक और संख्या रेखा",
                "Positive numbers, negative numbers, and zero team up to form Integers!",
                "Numbers right of 0 are positive (+), numbers left of 0 are negative (−).",
                "Integers include {..., -3, -2, -1, 0, +1, +2, +3, ...}. Moving right always increases value; moving left decreases value.",
                "Temperature below freezing is −5°C; bank deposits are +₹500 and withdrawals are −₹200.",
                "Integers = negative whole numbers, zero, and positive whole numbers.",
                "Which integer is greater: −2 or −7?", "[\"-2\",\"-7\",\"They are equal\",\"0\"]", "-2", "−2 lies to the right of −7 on the number line, so it is greater.");

        addFullStageSubjects(cbse, ayCbse, "CLASS_7", new String[][]{
                {"EXP_BIO_7_CBSE", "Biology Concepts", "जीवशास्त्र", "जीव विज्ञान", "CellVerse", "#10b981", "leaf", "VERIFIED"},
                {"EXP_CHEM_7_CBSE", "Chemistry Concepts", "रसायनशास्त्र", "रसायन विज्ञान", "AcidBase", "#14b8a6", "flask", "PENDING_VERIFICATION"},
                {"EXP_CIV_7_CBSE", "Civics & Democracy", "नागरिकशास्त्र", "नागरिक शास्त्र", "Polis", "#f59e0b", "scale", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "CLASS_7", "EXP_BIO_7_CBSE", "Cells: Building Blocks of Life", "पेशी: जीवनाचा पाया", "कोशिका: जीवन की इकाई",
                "Every living organism — from a tiny ant to a giant banyan tree — is built from cells!",
                "Cells are microscopic rooms containing tiny organs called organelles.",
                "Plant cells have a rigid Cell Wall and Chloroplasts for photosynthesis; Animal cells lack a cell wall. Both have a Nucleus (control center) and Cytoplasm.",
                "Just like bricks build a house, millions of cells build tissues, organs, and your body.",
                "The cell is the basic structural and functional unit of life.",
                "Which organelle acts as the control center of a cell?", "[\"Nucleus\",\"Cell Wall\",\"Vacuole\",\"Ribosome\"]", "Nucleus", "The nucleus holds genetic instructions and controls cell activities.");

        // --- CLASS 9 & 10 (Board Exam Foundation) ---
        addFullStageSubjects(msb, ayMsb, "CLASS_9", new String[][]{
                {"EXP_MATH_9_MSB", "Mathematics (Algebra & Geometry)", "गणित (बीजगणित व भूमिती)", "गणित", "Euclidix", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_SCI_9_MSB", "Science & Technology", "विज्ञान आणि तंत्रज्ञान", "विज्ञान", "QuantumIX", "#0ea5e9", "atom", "PENDING_VERIFICATION"},
                {"EXP_ECON_9_MSB", "Economics & Political Science", "अर्थशास्त्र व राज्यशास्त्र", "अर्थशास्त्र", "CivicHub", "#f59e0b", "briefcase", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(msb, "CLASS_9", "EXP_MATH_9_MSB", "Linear Equations in Two Variables", "दोन चलांतील रेषीय समीकरणे", "दो चरों वाले रैखिक समीकरण",
                "Every linear equation like ax + by + c = 0 draws a perfectly straight line on a graph!",
                "Two variables (x and y) work together to describe relationships between two changing quantities.",
                "A linear equation in two variables has degree 1 and infinitely many ordered-pair solutions (x, y). Plotting any two solutions and joining them produces its straight line.",
                "If notebooks cost ₹20 and pens cost ₹10 and you spend ₹100: 20x + 10y = 100.",
                "Standard form: ax + by + c = 0 (a, b not both zero). Graph is always a straight line.",
                "How many solutions does a single linear equation in two variables have?", "[\"Infinitely many\",\"Only 1\",\"Only 2\",\"Zero\"]", "Infinitely many", "Every point (x, y) on the straight line satisfies the equation.");

        addFullStageSubjects(cbse, ayCbse, "CLASS_10", new String[][]{
                {"EXP_PHY_10_CBSE", "Physics (Light & Electricity)", "भौतिकशास्त्र", "भौतिक विज्ञान", "OpticX", "#3b82f6", "atom", "VERIFIED"},
                {"EXP_CHEM_10_CBSE", "Chemistry (Reactions & Carbon)", "रसायनशास्त्र", "रसायन विज्ञान", "ChemCore", "#14b8a6", "flask", "VERIFIED"},
                {"EXP_BIO_10_CBSE", "Biology (Life Processes & Genetics)", "जीवशास्त्र", "जीव विज्ञान", "HelixLab", "#10b981", "leaf", "PENDING_VERIFICATION"},
                {"EXP_MATH_10_CBSE", "Mathematics (Board Prep)", "गणित (बोर्ड सराव)", "गणित", "ApexMath", "#6366f1", "calculator", "VERIFIED"},
                {"EXP_HIST_10_CBSE", "History & Geography", "इतिहास व भूगोल", "इतिहास और भूगोल", "AtlasX", "#f59e0b", "globe", "PENDING_VERIFICATION"},
                {"EXP_IT_10_CBSE", "Information Technology", "माहिती तंत्रज्ञान", "सूचना प्रौद्योगिकी", "CyberCore", "#f97316", "code", "PENDING_VERIFICATION"}
        });
        seedStarterLesson(cbse, "CLASS_10", "EXP_PHY_10_CBSE", "Ohm's Law & Electric Circuits", "ओमचा नियम आणि विद्युत परिपथ", "ओम का नियम और विद्युत परिपथ",
                "Voltage pushes, Resistance slows down, and Current flows — Ohm's Law connects all three!",
                "At constant temperature, electric current (I) is directly proportional to potential difference (V).",
                "Mathematically, V = I × R, where V is Voltage (Volts), I is Current (Amperes), and R is Resistance (Ohms, Ω). Power P = V × I.",
                "If a 12 V battery drives a circuit with 4 Ω resistance, current I = V / R = 12 / 4 = 3 A.",
                "Ohm's Law: V = I × R. SI unit of resistance is Ohm (Ω).",
                "If V = 20 V and R = 5 Ω, what is the current I?", "[\"4 A\",\"100 A\",\"15 A\",\"0.25 A\"]", "4 A", "Using I = V / R = 20 / 5 = 4 Amperes.");

        seedStarterLesson(cbse, "CLASS_10", "EXP_CHEM_10_CBSE", "Balancing Chemical Equations", "रासायनिक समीकरणे संतुलित करणे", "रासायनिक समीकरण संतुलन",
                "Atoms are never created or destroyed in a chemical reaction — they simply rearrange!",
                "By the Law of Conservation of Mass, the number of atoms of each element must be equal on both sides.",
                "Write the skeletal equation, list atom counts for reactants and products, and adjust stoichiometric coefficients (never subscripts!) until both sides balance.",
                "Unbalanced: H₂ + O₂ → H₂O. Balanced: 2H₂ + O₂ → 2H₂O (4 H and 2 O on each side!).",
                "Always balance using coefficients in front of formulas — never change chemical subscripts.",
                "Which law requires chemical equations to be balanced?", "[\"Conservation of Mass\",\"Ohm's Law\",\"Boyle's Law\",\"Gravity\"]", "Conservation of Mass", "Total mass and atom count stay constant before and after a reaction.");

        seedStarterLesson(cbse, "CLASS_10", "EXP_MATH_10_CBSE", "Quadratic Formula & Discriminant", "वर्गसमीकरणे आणि विवेचक", "द्विघात समीकरण और विविक्तकर",
                "When factoring gets tricky, the Quadratic Formula solves any ax² + bx + c = 0 in seconds!",
                "The discriminant D = b² − 4ac tells you how many real roots exist before you even finish solving.",
                "For ax² + bx + c = 0 (a ≠ 0): x = (−b ± √(b² − 4ac)) / (2a). If D > 0: 2 distinct real roots; D = 0: 2 equal real roots; D < 0: no real roots.",
                "For x² − 5x + 6 = 0: D = 25 − 24 = 1 > 0 → roots are x = 3 and x = 2.",
                "D = b² − 4ac reveals root nature: >0 two real, =0 equal real, <0 no real roots.",
                "What does D = 0 indicate for a quadratic equation?", "[\"Two equal real roots\",\"No real roots\",\"Infinite roots\",\"Three roots\"]", "Two equal real roots", "When b² − 4ac = 0, ±√0 = 0 so both roots equal −b / (2a).");
    }

    private void addFullStageSubjects(EducationBoard board, AcademicYear ay, String classCode, String[][] defs) {
        AcademicClass cls = classRepo.findByCodeIgnoreCase(classCode).orElse(null);
        if (cls == null) return;
        for (String[] d : defs) {
            Subject s = new Subject();
            s.setBoard(board); s.setAcademicClass(cls); s.setAcademicYear(ay);
            s.setCode(d[0]); s.setName(d[1]); s.setNameMr(d[2]); s.setNameHi(d[3]);
            s.setPlanetName(d[4]); s.setPlanetColor(d[5]); s.setIcon(d[6]);
            s.setVerificationStatus(d[7]); s.setPublished(true);
            s.setSourceReference("EduQuest Syllabus Scaffold — " + d[7]);
            subjectRepo.save(s);
        }
    }

    private void seedStarterLesson(EducationBoard board, String classCode, String subjectCode,
                                   String topicTitle, String mr, String hi,
                                   String intro, String simple, String detailed, String example, String summary,
                                   String qPrompt, String qOpts, String qAns, String qExp) {
        AcademicClass cls = classRepo.findByCodeIgnoreCase(classCode).orElse(null);
        if (cls == null) return;
        Subject sub = subjectRepo.findByBoardIdAndAcademicClassId(board.getId(), cls.getId()).stream()
                .filter(s -> subjectCode.equals(s.getCode())).findFirst().orElse(null);
        if (sub == null) return;

        Chapter ch = new Chapter();
        ch.setSubject(sub); ch.setChapterNumber(1);
        ch.setTitle("Chapter 1: " + topicTitle); ch.setTitleMr(mr); ch.setTitleHi(hi);
        ch.setSummary("Verified foundational chapter aligned to " + board.getCode() + " " + cls.getName() + ".");
        ch.setVerificationStatus("VERIFIED"); ch.setPublished(true);
        ch.setSourceReference("EduQuest Verified Starter Concept");
        ch = chapterRepo.save(ch);

        Topic t = new Topic();
        t.setChapter(ch); t.setTopicOrder(1);
        t.setTitle(topicTitle); t.setTitleMr(mr); t.setTitleHi(hi);
        t.setDifficulty(cls.getDisplayOrder() <= 5 ? "EASY" : "MEDIUM");
        t.setEstimatedMinutes(cls.getDisplayOrder() <= 5 ? 15 : 25);
        t.setVerificationStatus("VERIFIED"); t.setPublished(true);
        t.setSourceReference("EduQuest Verified Starter Concept");
        t = topicRepo.save(t);

        Subtopic st = new Subtopic();
        st.setTopic(t); st.setSubtopicOrder(1); st.setTitle("Core Concepts & Examples"); st.setVerificationStatus("VERIFIED");
        subtopicRepo.save(st);

        Lesson l = new Lesson();
        l.setTopic(t); l.setIntroduction(intro);
        l.setObjectivesJson("[\"Understand the core concept of " + topicTitle + "\",\"Apply it to everyday examples\",\"Pass the final topic assessment\"]");
        l.setSimpleExplanation(simple); l.setDetailedExplanation(detailed);
        l.setVisualExplanation("Use the animated card and draw a quick sketch in your notebook to remember: " + summary);
        l.setAnimationConfigJson("{\"type\":\"orbit-pulse\"}");
        l.setRealLifeExamplesJson("[{\"term\":\"Everyday Connection\",\"example\":\"" + example + "\"}]");
        l.setDefinitionsJson("[{\"term\":\"" + topicTitle + "\",\"definition\":\"" + simple + "\"}]");
        l.setFormulasJson("[]");
        l.setStepByStepExamplesJson("[{\"step\":1,\"text\":\"Read the concept carefully.\"},{\"step\":2,\"text\":\"" + example + "\"}]");
        l.setInteractiveActivityJson("{\"title\":\"Quick Check\",\"prompt\":\"Read aloud and test yourself with the flashcards!\"}");
        l.setEasyQuestionsJson("[\"Explain " + topicTitle + " in one simple sentence.\"]");
        l.setMediumQuestionsJson("[\"Give one example from daily life.\"]");
        l.setAdvancedQuestionsJson("[\"How could you teach this topic to a younger friend?\"]");
        l.setTopicChallengeJson("{\"title\":\"Mastery Challenge\",\"rewardXp\":50}");
        l.setFlashcardsJson("[{\"front\":\"Key idea of " + topicTitle + "?\",\"back\":\"" + summary + "\"},{\"front\":\"Example?\",\"back\":\"" + example + "\"}]");
        l.setWorksheetJson("[\"Summarize the main rule\",\"Write 2 practice examples\",\"Complete the Final Topic Assessment\"]");
        l.setCommonMistakesJson("[\"Skipping the worked example before attempting the quiz.\"]");
        l.setSummary(summary); l.setVerificationStatus("VERIFIED");
        lessonRepo.save(l);

        Quiz q = new Quiz();
        q.setTitle(topicTitle + " — Concept Quiz"); q.setQuizType("TOPIC_QUIZ");
        q.setTopic(t); q.setSubject(sub); q.setBoard(board); q.setAcademicClass(cls);
        q.setDurationMinutes(8); q.setPassingPercentage(40); q.setTotalMarks(2);
        q = quizRepo.save(q);

        Question qn = new Question();
        qn.setQuiz(q); qn.setQuestionType("MCQ"); qn.setDifficulty("EASY");
        qn.setPrompt(qPrompt); qn.setOptionsJson(qOpts); qn.setCorrectAnswer(qAns);
        qn.setExplanation(qExp); qn.setMarks(2); qn.setTopicTag(topicTitle);
        questionRepo.save(qn);
    }
}
