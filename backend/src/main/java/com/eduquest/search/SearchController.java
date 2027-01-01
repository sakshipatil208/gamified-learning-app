package com.eduquest.search;

import com.eduquest.curriculum.*;
import com.eduquest.quiz.Quiz;
import com.eduquest.quiz.QuizRepository;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/search")
public class SearchController {
    private final SubjectRepository subjectRepo;
    private final ChapterRepository chapterRepo;
    private final TopicRepository topicRepo;
    private final QuizRepository quizRepo;

    private static final List<Map<String, String>> GAMES = List.of(
            Map.of("id", "galaxy", "title", "Learning Galaxy", "category", "Exploration"),
            Map.of("id", "knowledge-tree", "title", "Knowledge Tree", "category", "Mastery"),
            Map.of("id", "mystery", "title", "Mystery Learning Missions", "category", "Reasoning"),
            Map.of("id", "city", "title", "Build Your Learning City", "category", "Strategy"),
            Map.of("id", "time-travel", "title", "Time Travel Classroom", "category", "History & Science"),
            Map.of("id", "science-lab", "title", "Virtual Science Lab", "category", "STEM"),
            Map.of("id", "smart-money", "title", "Smart Money World", "category", "Financial Literacy"),
            Map.of("id", "codequest", "title", "CodeQuest", "category", "Coding & Logic"),
            Map.of("id", "eco-warriors", "title", "Eco Warriors", "category", "Sustainability"),
            Map.of("id", "inventor", "title", "Inventor Studio", "category", "Design"),
            Map.of("id", "confidence", "title", "Confidence Academy", "category", "Communication"),
            Map.of("id", "careers", "title", "Future Career Explorer", "category", "Careers")
    );

    public SearchController(SubjectRepository subjectRepo, ChapterRepository chapterRepo,
                            TopicRepository topicRepo, QuizRepository quizRepo) {
        this.subjectRepo = subjectRepo;
        this.chapterRepo = chapterRepo;
        this.topicRepo = topicRepo;
        this.quizRepo = quizRepo;
    }

    @GetMapping
    public Map<String, Object> search(@RequestParam(defaultValue = "") String q) {
        String query = q.trim();
        String lower = query.toLowerCase();
        List<Subject> subjects = query.isEmpty() ? subjectRepo.findAll().stream().limit(8).toList()
                : subjectRepo.findByNameContainingIgnoreCase(query);
        List<Chapter> chapters = query.isEmpty() ? List.of() : chapterRepo.findByTitleContainingIgnoreCase(query);
        List<Topic> topics = query.isEmpty() ? topicRepo.findAll().stream().limit(8).toList()
                : topicRepo.findByTitleContainingIgnoreCase(query);
        List<Quiz> quizzes = query.isEmpty() ? quizRepo.findAll().stream().limit(5).toList()
                : quizRepo.findByTitleContainingIgnoreCase(query);
        List<Map<String, String>> games = GAMES.stream()
                .filter(g -> query.isEmpty() || g.get("title").toLowerCase().contains(lower) || g.get("category").toLowerCase().contains(lower))
                .toList();

        return Map.of(
                "subjects", subjects,
                "chapters", chapters,
                "topics", topics,
                "quizzes", quizzes,
                "games", games
        );
    }
}
