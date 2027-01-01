package com.eduquest.gamification;

import com.eduquest.user.Notification;
import com.eduquest.user.NotificationRepository;
import com.eduquest.user.StudentProfile;
import com.eduquest.user.StudentProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class GamificationService {
    private final StudentProfileRepository studentRepo;
    private final RewardTransactionRepository rewardRepo;
    private final AchievementRepository achievementRepo;
    private final StudentAchievementRepository studentAchRepo;
    private final MissionRepository missionRepo;
    private final MissionProgressRepository missionProgressRepo;
    private final LearningStreakRepository streakRepo;
    private final NotificationRepository notificationRepo;

    public GamificationService(StudentProfileRepository studentRepo,
                               RewardTransactionRepository rewardRepo,
                               AchievementRepository achievementRepo,
                               StudentAchievementRepository studentAchRepo,
                               MissionRepository missionRepo,
                               MissionProgressRepository missionProgressRepo,
                               LearningStreakRepository streakRepo,
                               NotificationRepository notificationRepo) {
        this.studentRepo = studentRepo;
        this.rewardRepo = rewardRepo;
        this.achievementRepo = achievementRepo;
        this.studentAchRepo = studentAchRepo;
        this.missionRepo = missionRepo;
        this.missionProgressRepo = missionProgressRepo;
        this.streakRepo = streakRepo;
        this.notificationRepo = notificationRepo;
    }

    /**
     * Anti-cheat server-side reward award with idempotency key.
     * Prevents awarding repeated XP/coins for the same verified action key.
     */
    @Transactional
    public boolean awardReward(StudentProfile student, String sourceType, String sourceKey, int xp, int coins, String reason) {
        if (rewardRepo.existsByStudentIdAndSourceTypeAndSourceKey(student.getId(), sourceType, sourceKey)) {
            return false;
        }
        RewardTransaction tx = new RewardTransaction();
        tx.setStudent(student);
        tx.setSourceType(sourceType);
        tx.setSourceKey(sourceKey);
        tx.setXpDelta(xp);
        tx.setCoinDelta(coins);
        tx.setReason(reason);
        rewardRepo.save(tx);

        student.setXp(student.getXp() + xp);
        student.setCoins(student.getCoins() + coins);
        student.setLevel(Math.max(1, (student.getXp() / 200) + 1));
        studentRepo.save(student);

        updateStreak(student);
        advanceMissions(student, sourceType);
        checkAchievements(student);
        return true;
    }

    @Transactional
    public void updateStreak(StudentProfile student) {
        LearningStreak streak = streakRepo.findByStudentId(student.getId()).orElseGet(() -> {
            LearningStreak s = new LearningStreak();
            s.setStudent(student);
            return s;
        });
        LocalDate today = LocalDate.now();
        if (today.equals(streak.getLastActivityDate())) {
            return;
        }
        if (streak.getLastActivityDate() != null && streak.getLastActivityDate().equals(today.minusDays(1))) {
            streak.setCurrentStreak(streak.getCurrentStreak() + 1);
        } else {
            // Never punish children harshly — simply start a fresh positive streak
            streak.setCurrentStreak(1);
        }
        if (streak.getCurrentStreak() > streak.getLongestStreak()) {
            streak.setLongestStreak(streak.getCurrentStreak());
        }
        streak.setLastActivityDate(today);
        streakRepo.save(streak);
    }

    @Transactional
    public void advanceMissions(StudentProfile student, String actionType) {
        String todayKey = LocalDate.now().toString();
        List<Mission> missions = missionRepo.findByActionType(actionType);
        for (Mission m : missions) {
            MissionProgress mp = missionProgressRepo
                    .findByStudentIdAndMissionIdAndPeriodKey(student.getId(), m.getId(), todayKey)
                    .orElseGet(() -> {
                        MissionProgress n = new MissionProgress();
                        n.setStudent(student);
                        n.setMission(m);
                        n.setPeriodKey(todayKey);
                        return n;
                    });
            if (!mp.isCompleted()) {
                mp.setCurrentCount(mp.getCurrentCount() + 1);
                if (mp.getCurrentCount() >= m.getTargetCount()) {
                    mp.setCompleted(true);
                    student.setXp(student.getXp() + m.getXpReward());
                    student.setCoins(student.getCoins() + m.getCoinReward());
                    student.setLevel(Math.max(1, (student.getXp() / 200) + 1));
                    studentRepo.save(student);
                    notifyStudent(student, "Mission Complete: " + m.getTitle(),
                            "You earned +" + m.getXpReward() + " XP and +" + m.getCoinReward() + " Coins!", "MISSION");
                }
                missionProgressRepo.save(mp);
            }
        }
    }

    @Transactional
    public void checkAchievements(StudentProfile student) {
        if (student.getXp() >= 100) unlock(student, "FIRST_100_XP");
        if (student.getXp() >= 500) unlock(student, "GALAXY_EXPLORER");
        if (student.getLevel() >= 3) unlock(student, "LEVEL_3_STAR");
    }

    @Transactional
    public void unlock(StudentProfile student, String code) {
        achievementRepo.findByCode(code).ifPresent(ach -> {
            if (!studentAchRepo.existsByStudentIdAndAchievementId(student.getId(), ach.getId())) {
                StudentAchievement sa = new StudentAchievement();
                sa.setStudent(student);
                sa.setAchievement(ach);
                studentAchRepo.save(sa);
                student.setXp(student.getXp() + ach.getXpReward());
                student.setCoins(student.getCoins() + ach.getCoinReward());
                studentRepo.save(student);
                notifyStudent(student, "Badge Unlocked: " + ach.getTitle(), ach.getDescription(), "ACHIEVEMENT");
            }
        });
    }

    private void notifyStudent(StudentProfile student, String title, String body, String category) {
        if (!student.isNotificationsEnabled()) return;
        Notification n = new Notification();
        n.setUser(student.getUser());
        n.setTitle(title);
        n.setBody(body);
        n.setCategory(category);
        notificationRepo.save(n);
    }
}
