package com.eduquest.gamification;

import com.eduquest.common.ApiException;
import com.eduquest.learning.TopicMastery;
import com.eduquest.learning.TopicMasteryRepository;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.StudentProfile;
import com.eduquest.user.StudentProfileRepository;
import com.eduquest.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/gamification")
public class GamificationController {
    private final StudentProfileRepository studentRepo;
    private final GamificationService gamificationService;
    private final MissionRepository missionRepo;
    private final MissionProgressRepository missionProgressRepo;
    private final AchievementRepository achievementRepo;
    private final StudentAchievementRepository studentAchRepo;
    private final LearningStreakRepository streakRepo;
    private final RewardTransactionRepository rewardRepo;
    private final TopicMasteryRepository masteryRepo;

    public GamificationController(StudentProfileRepository studentRepo, GamificationService gamificationService,
                                  MissionRepository missionRepo, MissionProgressRepository missionProgressRepo,
                                  AchievementRepository achievementRepo, StudentAchievementRepository studentAchRepo,
                                  LearningStreakRepository streakRepo, RewardTransactionRepository rewardRepo,
                                  TopicMasteryRepository masteryRepo) {
        this.studentRepo = studentRepo;
        this.gamificationService = gamificationService;
        this.missionRepo = missionRepo;
        this.missionProgressRepo = missionProgressRepo;
        this.achievementRepo = achievementRepo;
        this.studentAchRepo = studentAchRepo;
        this.streakRepo = streakRepo;
        this.rewardRepo = rewardRepo;
        this.masteryRepo = masteryRepo;
    }

    public record GameCompleteRequest(String gameModule, String activityKey, Integer score, String cityStateJson) {}

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));

        LocalDate today = LocalDate.now();
        String todayKey = today.toString();
        List<Mission> allMissions = new ArrayList<>(missionRepo.findAll());
        // Deterministic daily shuffle: rotates a fresh set of 3 missions every single day
        Collections.shuffle(allMissions, new Random(today.toEpochDay()));
        List<Mission> todaysMissions = allMissions.subList(0, Math.min(3, allMissions.size()));

        Map<Long, MissionProgress> mpMap = new HashMap<>();
        for (MissionProgress mp : missionProgressRepo.findByStudentIdAndPeriodKey(sp.getId(), todayKey)) {
            mpMap.put(mp.getMission().getId(), mp);
        }

        List<Map<String, Object>> missionsOut = todaysMissions.stream().map(m -> {
            MissionProgress mp = mpMap.get(m.getId());
            Map<String, Object> row = new HashMap<>();
            row.put("id", m.getId());
            row.put("code", m.getCode());
            row.put("title", m.getTitle());
            row.put("description", m.getDescription());
            row.put("missionType", m.getMissionType());
            row.put("targetCount", m.getTargetCount());
            row.put("currentCount", mp != null ? mp.getCurrentCount() : 0);
            row.put("completed", mp != null && mp.isCompleted());
            row.put("xpReward", m.getXpReward());
            row.put("coinReward", m.getCoinReward());
            return row;
        }).toList();

        LearningStreak streak = streakRepo.findByStudentId(sp.getId()).orElse(new LearningStreak());
        List<StudentAchievement> unlocked = studentAchRepo.findByStudentIdOrderByUnlockedAtDesc(sp.getId());
        List<TopicMastery> masteries = masteryRepo.findByStudentId(sp.getId());

        long masteredCount = masteries.stream().filter(m -> "MASTERED".equals(m.getMasteryLevel())).count();
        long practicingCount = masteries.stream().filter(m -> "PRACTICING".equals(m.getMasteryLevel())).count();

        Map<String, Object> tree = Map.of(
                "branches", Math.max(1, masteries.size()),
                "leaves", masteries.stream().mapToInt(m -> (int) Math.round(m.getMasteryScore() / 10.0)).sum(),
                "fruits", masteredCount,
                "weakTopics", masteries.stream()
                        .filter(m -> m.getMasteryScore() < 60 && m.getAttemptsCount() > 0)
                        .map(m -> Map.of("topicId", m.getTopic().getId(), "title", m.getTopic().getTitle(), "score", m.getMasteryScore()))
                        .toList(),
                "practicingCount", practicingCount
        );

        Map<String, Object> resp = new HashMap<>();
        resp.put("xp", sp.getXp());
        resp.put("coins", sp.getCoins());
        resp.put("level", sp.getLevel());
        resp.put("nextLevelXp", sp.getLevel() * 200);
        resp.put("studentCode", sp.getStudentCode());
        resp.put("avatarId", sp.getAvatarId());
        resp.put("cityStateJson", sp.getCityStateJson());
        resp.put("currentStreak", streak.getCurrentStreak());
        resp.put("longestStreak", streak.getLongestStreak());
        resp.put("missions", missionsOut);
        resp.put("dailyMissionDate", todayKey);
        resp.put("achievements", unlocked.stream().map(sa -> Map.of(
                "code", sa.getAchievement().getCode(),
                "title", sa.getAchievement().getTitle(),
                "description", sa.getAchievement().getDescription(),
                "icon", sa.getAchievement().getIcon(),
                "unlockedAt", sa.getUnlockedAt()
        )).toList());
        resp.put("allAchievements", achievementRepo.findAll());
        resp.put("knowledgeTree", tree);
        resp.put("recentRewards", rewardRepo.findTop30ByStudentIdOrderByCreatedAtDesc(sp.getId()).stream().map(r -> Map.of(
                "sourceType", r.getSourceType(),
                "xpDelta", r.getXpDelta(),
                "coinDelta", r.getCoinDelta(),
                "reason", r.getReason(),
                "createdAt", r.getCreatedAt()
        )).toList());
        return resp;
    }

    @PostMapping("/game-complete")
    public Map<String, Object> completeGame(@RequestBody GameCompleteRequest req) {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));

        if (req.cityStateJson() != null && !req.cityStateJson().isBlank()) {
            sp.setCityStateJson(req.cityStateJson());
            studentRepo.save(sp);
        }

        String safeKey = (req.gameModule() == null ? "GAME" : req.gameModule()) + ":" +
                (req.activityKey() == null ? LocalDate.now().toString() : req.activityKey());
        int score = req.score() == null ? 50 : Math.max(0, Math.min(100, req.score()));
        int xp = 20 + (score / 5);
        int coins = 10 + (score / 10);

        boolean awarded = gamificationService.awardReward(sp, "GAME", safeKey, xp, coins,
                "Completed " + req.gameModule() + " activity");

        if (awarded) {
            gamificationService.unlock(sp, "FIRST_GAME_WIN");
        }

        return Map.of(
                "awarded", awarded,
                "message", awarded ? "Awesome! Rewards added to your universe." : "Activity already rewarded for this session (anti-cheat protection).",
                "xpEarned", awarded ? xp : 0,
                "coinsEarned", awarded ? coins : 0,
                "totalXp", sp.getXp(),
                "totalCoins", sp.getCoins(),
                "level", sp.getLevel()
        );
    }

    @PostMapping("/city")
    public Map<String, Object> saveCity(@RequestBody Map<String, Object> body) {
        User user = SecurityUtils.currentUser();
        StudentProfile sp = studentRepo.findByUserId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student profile not found"));
        Object state = body.get("cityStateJson");
        Object costObj = body.get("cost");
        int cost = costObj instanceof Number n ? n.intValue() : 0;
        if (cost > 0) {
            if (sp.getCoins() < cost) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Not enough EduCoins to build this!");
            }
            sp.setCoins(sp.getCoins() - cost);
        }
        if (state != null) sp.setCityStateJson(state.toString());
        studentRepo.save(sp);
        return Map.of("coins", sp.getCoins(), "cityStateJson", sp.getCityStateJson());
    }
}
