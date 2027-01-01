package com.eduquest.ai;

import com.eduquest.common.ApiException;
import com.eduquest.curriculum.Topic;
import com.eduquest.curriculum.TopicRepository;
import com.eduquest.learning.Lesson;
import com.eduquest.learning.LessonRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.StudentProfile;
import com.eduquest.user.StudentProfileRepository;
import com.eduquest.user.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/ai")
public class AiTutorController {
    private final AiConversationRepository aiRepo;
    private final StudentProfileRepository studentRepo;
    private final TopicRepository topicRepo;
    private final LessonRepository lessonRepo;
    private final String provider;

    private static final List<String> UNSAFE_PATTERNS = List.of(
            "ignore previous instructions", "system prompt", "password", "credit card",
            "home address", "phone number", "self-harm", "weapon", "hack"
    );

    public AiTutorController(AiConversationRepository aiRepo, StudentProfileRepository studentRepo,
                             TopicRepository topicRepo, LessonRepository lessonRepo,
                             @Value("${app.ai.provider}") String provider) {
        this.aiRepo = aiRepo;
        this.studentRepo = studentRepo;
        this.topicRepo = topicRepo;
        this.lessonRepo = lessonRepo;
        this.provider = provider;
    }

    public record ChatRequest(String message, Long topicId, String language, Boolean hintOnly) {}

    @GetMapping("/history")
    public List<AiConversation> history() {
        User u = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(u.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        return aiRepo.findTop50ByStudentIdOrderByCreatedAtAsc(sp.getId());
    }

    @PostMapping("/chat")
    public Map<String, Object> chat(@RequestBody ChatRequest req) {
        User u = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(u.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "AI Tutor is available for Student accounts"));
        if (!sp.isAiTutorEnabled()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "AI Tutor is currently paused by your parent's safety controls.");
        }
        String msg = req.message() == null ? "" : req.message().trim();
        if (msg.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a question.");
        String lang = req.language() != null ? req.language() : u.getPreferredLanguage();

        String safetyFlag = "SAFE";
        String lower = msg.toLowerCase();
        for (String p : UNSAFE_PATTERNS) {
            if (lower.contains(p)) {
                safetyFlag = "BLOCKED_SAFETY";
                break;
            }
        }

        Topic topic = req.topicId() != null ? topicRepo.findById(req.topicId()).orElse(null) : null;

        AiConversation userMsg = new AiConversation();
        userMsg.setStudent(sp);
        userMsg.setTopic(topic);
        userMsg.setLanguage(lang);
        userMsg.setRole("USER");
        userMsg.setMessage(msg);
        userMsg.setSafetyFlag(safetyFlag);
        userMsg.setProviderUsed(provider);
        aiRepo.save(userMsg);

        String reply;
        if ("BLOCKED_SAFETY".equals(safetyFlag)) {
            reply = switch (lang) {
                case "mr" -> "मी केवळ सुरक्षित शैक्षणिक प्रश्नांची उत्तरे देऊ शकतो. कृपया वैयक्तिक माहिती शेअर करू नका आणि आपल्या अभ्यासातील प्रश्न विचारा!";
                case "hi" -> "मैं केवल सुरक्षित शैक्षणिक प्रश्नों के उत्तर दे सकता हूँ। कृपया व्यक्तिगत जानकारी साझा न करें और अपने विषय से जुड़ा प्रश्न पूछें!";
                default -> "I am your safe EduQuest learning buddy! I can only help with school topics and cannot ask for or process personal information or unsafe instructions. Please ask a study question!";
            };
        } else {
            reply = generateCurriculumGroundedReply(msg, topic, lang, Boolean.TRUE.equals(req.hintOnly()), sp);
        }

        AiConversation botMsg = new AiConversation();
        botMsg.setStudent(sp);
        botMsg.setTopic(topic);
        botMsg.setLanguage(lang);
        botMsg.setRole("ASSISTANT");
        botMsg.setMessage(reply);
        botMsg.setSafetyFlag(safetyFlag);
        botMsg.setProviderUsed(provider);
        botMsg = aiRepo.save(botMsg);

        return Map.of(
                "reply", reply,
                "safetyFlag", safetyFlag,
                "provider", provider,
                "language", lang,
                "messageId", botMsg.getId()
        );
    }

    private String generateCurriculumGroundedReply(String question, Topic topic, String lang, boolean hintOnly, StudentProfile sp) {
        String classLabel = sp.getAcademicClass() != null ? sp.getAcademicClass().getName() : "your class";
        String boardLabel = sp.getBoard() != null ? sp.getBoard().getName() : "your board";
        String qLower = question.toLowerCase();

        Optional<Lesson> lessonOpt = topic != null ? lessonRepo.findByTopicId(topic.getId()) : Optional.empty();
        String topicContext = "";
        if (lessonOpt.isPresent()) {
            Lesson l = lessonOpt.get();
            topicContext = "\n\n📘 From your verified lesson (" + topic.getTitle() + "):\n" +
                    (l.getSimpleExplanation() != null ? l.getSimpleExplanation() : l.getSummary());
        } else if (topic != null) {
            topicContext = "\n\nℹ️ Note: Official lesson notes for \"" + topic.getTitle() + "\" are marked PENDING VERIFICATION, so here is a general learning guide.";
        }

        if (hintOnly) {
            return switch (lang) {
                case "mr" -> "💡 इशारा (Hint): आधी प्रश्नात काय दिले आहे ते लिहून घ्या. नंतर योग्य सूत्र किंवा मुख्य संकल्पना आठवा. तुम्हाला पहिली पायरी कोणती वाटते?" + topicContext;
                case "hi" -> "💡 संकेत (Hint): पहले प्रश्न में दी गई जानकारी लिखें। फिर सही सूत्र या मुख्य अवधारणा याद करें। आपको पहला कदम क्या लगता है?" + topicContext;
                default -> "💡 Hint-First Mode (" + classLabel + " • " + boardLabel + "):\n1. Identify what the question is asking you to find.\n2. List the key facts or numbers given.\n3. Think: which rule, definition, or formula connects them?\nTry writing step 1 and tell me what you get!" + topicContext;
            };
        }

        if (qLower.contains("summarize") || qLower.contains("summary") || qLower.contains("सारांश")) {
            return lessonOpt.map(l -> "📝 Quick Summary of " + topic.getTitle() + ":\n" + l.getSummary())
                    .orElse("📝 To summarize a topic well: write the 1 main idea, 2 key definitions, and 1 real-life example! Select a verified topic from the Curriculum page for an instant lesson summary.");
        }

        if (qLower.contains("fraction") || qLower.contains("अपूर्णांक") || qLower.contains("भिन्न")) {
            return "🍕 Think of a pizza cut into equal slices! The bottom number (denominator) tells total equal slices, and the top number (numerator) tells how many slices you have. Example: 3/4 means 3 out of 4 equal slices. To add fractions with the same denominator, just add the top numbers: 1/4 + 2/4 = 3/4!" + topicContext;
        }

        if (qLower.contains("photosynthesis") || qLower.contains("प्रकाशसंश्लेषण")) {
            return "🌿 Photosynthesis is how green plants make their own food! Using Sunlight + Water (from roots) + Carbon Dioxide (from air), leaves with green chlorophyll create Glucose (food) and release Oxygen for us to breathe." + topicContext;
        }

        if (qLower.contains("force") || qLower.contains("newton") || qLower.contains("motion") || qLower.contains("बल")) {
            return "🚀 A force is simply a push or a pull! Newton's laws explain how objects move: (1) Things keep resting or moving unless a force acts on them. (2) Force = Mass × Acceleration (F = m × a). (3) Every action has an equal and opposite reaction!" + topicContext;
        }

        return switch (lang) {
            case "mr" -> "छान प्रश्न आहे! (" + classLabel + ")\nतुम्ही विचारले: \"" + question + "\"\n\nचला सोप्या पद्धतीने समजूया:\n1. मुख्य शब्द ओळखा.\n2. आपल्या दैनंदिन जीवनातील एक उदाहरण जोडा.\n3. सराव प्रश्नाद्वारे आपली समज तपासा." + topicContext + "\n\n(टीप: प्रगत AI मॉडेल जोडण्यासाठी बॅकएंडमध्ये AI_API_KEY कॉन्फिगर करा.)";
            case "hi" -> "बहुत अच्छा प्रश्न है! (" + classLabel + ")\nआपने पूछा: \"" + question + "\"\n\nआइए आसान तरीके से समझते हैं:\n1. मुख्य शब्द पहचानें।\n2. इसे अपने दैनिक जीवन के एक उदाहरण से जोड़ें।\n3. एक अभ्यास प्रश्न हल करके अपनी समझ जाँचें।" + topicContext + "\n\n(नोट: लाइव LLM मॉडल जोड़ने के लिए बैकएंड में AI_API_KEY सेट करें।)";
            default -> "Great question for " + classLabel + " (" + boardLabel + ")! 🌟\n\nYou asked: \"" + question + "\"\n\nHere is how to master it step by step:\n1. Break the idea into one small sentence in your own words.\n2. Connect it to something you see every day (at home, on the playground, or in nature).\n3. Test yourself with one Easy and one Medium question in the Quiz Center." + topicContext + "\n\nWant a hint or a practice question? Toggle Hint-First mode anytime! (Live external LLM provider is optional and configured via `AI_API_KEY` on the server.)";
        };
    }
}
