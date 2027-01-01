package com.eduquest.config;

import com.eduquest.curriculum.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Idempotently populates additional chapter & topic syllabus entries
 * for subjects that have no chapters yet across MSB and CBSE.
 */
@Component
@Order(3)
public class SyllabusPackInitializer implements CommandLineRunner {
    private final EducationBoardRepository boardRepo;
    private final AcademicClassRepository classRepo;
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;

    public SyllabusPackInitializer(EducationBoardRepository boardRepo,
                                   AcademicClassRepository classRepo,
                                   SubjectRepository subjectRepo,
                                   ChapterRepository chapterRepo,
                                   TopicRepository topicRepo) {
        this.boardRepo = boardRepo;
        this.classRepo = classRepo;
        this.subjectRepo = subjectRepo;
        this.chapterRepo = chapterRepo;
        this.topicRepo = topicRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        addPack("MSB", "CLASS_5", "English", List.of(
                new String[]{"1", "Reading & Comprehension", "Finding Main Ideas", "Story Sequence & Moral", "PENDING_VERIFICATION"},
                new String[]{"2", "Grammar Essentials", "Nouns Pronouns & Verbs", "Simple Tenses", "PENDING_VERIFICATION"}
        ));
        addPack("MSB", "CLASS_5", "Marathi", List.of(
                new String[]{"1", "भाषा आणि व्याकरण", "नाम आणि सर्वनाम", "विशेषण व क्रियापद", "PENDING_VERIFICATION"},
                new String[]{"2", "वाचन आणि लेखन", "कविता आकलन", "निबंध लेखन परिचय", "PENDING_VERIFICATION"}
        ));
        addPack("MSB", "CLASS_5", "Hindi", List.of(
                new String[]{"1", "व्याकरण परिचय", "संज्ञा और सर्वनाम", "विशेषण और क्रिया", "PENDING_VERIFICATION"},
                new String[]{"2", "पठन एवं लेखन", "कहानी का सारांश", "पत्र लेखन परिचय", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_8", "Mathematics", List.of(
                new String[]{"1", "Rational Numbers", "Number Line Representation", "Properties of Operations", "PENDING_VERIFICATION"},
                new String[]{"2", "Linear Equations in One Variable", "Balancing Equations", "Word Problems", "PENDING_VERIFICATION"},
                new String[]{"3", "Understanding Quadrilaterals", "Angle Sum Property", "Parallelograms & Rhombus", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_8", "Chemistry", List.of(
                new String[]{"1", "Metals and Non-Metals", "Physical Properties", "Chemical Reactions with Air & Water", "PENDING_VERIFICATION"},
                new String[]{"2", "Combustion and Flame", "Types of Combustion", "Structure of a Candle Flame", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_8", "Computer Science", List.of(
                new String[]{"1", "Algorithms & Flowcharts", "Designing Step-by-Step Algorithms", "Flowchart Symbols", "VERIFIED"},
                new String[]{"2", "Introduction to Python", "Variables and Data Types", "Loops and Conditionals", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_10", "Biology (Life Processes & Genetics)", List.of(
                new String[]{"1", "Life Processes", "Autotrophic & Heterotrophic Nutrition", "Respiration & Transportation", "PENDING_VERIFICATION"},
                new String[]{"2", "Control and Coordination", "Human Nervous System", "Plant Hormones", "PENDING_VERIFICATION"},
                new String[]{"3", "Heredity", "Mendel's Laws of Inheritance", "Traits and Variations", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_10", "History & Geography", List.of(
                new String[]{"1", "Nationalism in India", "Non-Cooperation Movement", "Civil Disobedience Movement", "PENDING_VERIFICATION"},
                new String[]{"2", "Resources and Development", "Classification of Resources", "Soil Types & Conservation", "PENDING_VERIFICATION"}
        ));
        addPack("CBSE", "CLASS_10", "Information Technology", List.of(
                new String[]{"1", "Relational Databases (SQL)", "Primary & Foreign Keys", "SELECT WHERE & JOIN Basics", "VERIFIED"},
                new String[]{"2", "Web Applications & Safety", "HTML Forms & Accessibility", "Cyber Safety Best Practices", "PENDING_VERIFICATION"}
        ));
        addPack("MSB", "CLASS_10", "Mathematics (Algebra & Geometry)", List.of(
                new String[]{"1", "Linear Equations in Two Variables", "Graphical Method", "Cramer's Rule", "PENDING_VERIFICATION"},
                new String[]{"2", "Similarity (Geometry)", "Basic Proportionality Theorem", "Tests of Similarity", "PENDING_VERIFICATION"}
        ));
        addPack("MSB", "CLASS_6", "Science (Phy, Chem, Bio)", List.of(
                new String[]{"1", "Natural Resources", "Air Water and Land", "Conservation Practices", "PENDING_VERIFICATION"},
                new String[]{"2", "Motion and Types of Motion", "Linear & Circular Motion", "Oscillatory & Random Motion", "PENDING_VERIFICATION"}
        ));
        addPack("MSB", "CLASS_6", "Geography", List.of(
                new String[]{"1", "The Earth and the Graticule", "Latitudes and Longitudes", "Finding Locations on a Globe", "PENDING_VERIFICATION"},
                new String[]{"2", "Weather and Climate", "Temperature & Pressure", "Rainfall and Winds", "PENDING_VERIFICATION"}
        ));
    }

    private void addPack(String boardCode, String classCode, String subjectName, List<String[]> chapters) {
        EducationBoard board = boardRepo.findByCodeIgnoreCase(boardCode).orElse(null);
        AcademicClass cls = classRepo.findByCodeIgnoreCase(classCode).orElse(null);
        if (board == null || cls == null) return;
        Subject subject = subjectRepo.findByBoardIdAndAcademicClassId(board.getId(), cls.getId()).stream()
                .filter(s -> s.getName().equalsIgnoreCase(subjectName))
                .findFirst().orElse(null);
        if (subject == null) return;

        // Only populate if subject currently has no chapters (keeps it fully idempotent)
        if (!chapterRepo.findBySubjectIdOrderByChapterNumberAsc(subject.getId()).isEmpty()) return;

        for (String[] row : chapters) {
            Chapter ch = new Chapter();
            ch.setSubject(subject);
            ch.setChapterNumber(Integer.parseInt(row[0]));
            ch.setTitle(row[1]);
            ch.setSummary("Structured syllabus scaffold for " + boardCode + " " + cls.getName() + " — " + subjectName + ".");
            ch.setVerificationStatus(row[4]);
            ch.setPublished(true);
            ch.setSourceReference("EduQuest Syllabus Pack (" + row[4] + ")");
            ch = chapterRepo.save(ch);

            Topic t1 = new Topic();
            t1.setChapter(ch); t1.setTopicOrder(1); t1.setTitle(row[2]);
            t1.setDifficulty("MEDIUM"); t1.setEstimatedMinutes(20);
            t1.setVerificationStatus(row[4]); t1.setPublished(true);
            topicRepo.save(t1);

            Topic t2 = new Topic();
            t2.setChapter(ch); t2.setTopicOrder(2); t2.setTitle(row[3]);
            t2.setDifficulty("MEDIUM"); t2.setEstimatedMinutes(25);
            t2.setVerificationStatus(row[4]); t2.setPublished(true);
            topicRepo.save(t2);
        }
    }
}
