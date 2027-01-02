package com.eduquest.config;

import com.eduquest.gamification.Mission;
import com.eduquest.gamification.MissionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Seeds an expanded rotating pool of daily missions so students get
 * a fresh set of 3 missions every single calendar day.
 */
@Component
@Order(4)
public class MissionPoolInitializer implements CommandLineRunner {
    private final MissionRepository missionRepo;

    public MissionPoolInitializer(MissionRepository missionRepo) {
        this.missionRepo = missionRepo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        List<String[]> pool = List.of(
                new String[]{"DAILY_LESSON", "Explore a Lesson", "Open and complete 1 topic lesson today.", "1", "40", "20", "LESSON_COMPLETE"},
                new String[]{"DAILY_QUIZ", "Quiz Challenger", "Complete 1 quiz or chapter test today.", "1", "50", "25", "QUIZ"},
                new String[]{"DAILY_GAME", "Play & Learn", "Finish 1 interactive learning game mission.", "1", "35", "15", "GAME"},
                new String[]{"DAILY_MATH_BLITZ", "Math Blitz Hero", "Beat the 30-second Math Speed Blitz arcade.", "1", "45", "20", "GAME"},
                new String[]{"DAILY_WORD_QUEST", "Word Master", "Unscramble a new vocabulary word in Word Scramble.", "1", "35", "20", "GAME"},
                new String[]{"DAILY_MYSTERY", "Mystery Detective", "Solve 1 unseen detective case in Mystery Missions.", "1", "50", "25", "GAME"},
                new String[]{"DAILY_ECO", "Eco Planet Saver", "Complete an Eco Warriors sustainability mission.", "1", "40", "20", "GAME"},
                new String[]{"DAILY_LAB", "Lab Scientist", "Run a force experiment inside Virtual Science Lab.", "1", "45", "20", "GAME"},
                new String[]{"DAILY_CODE", "CodeQuest Builder", "Program the rover to reach the star in CodeQuest.", "1", "45", "25", "GAME"},
                new String[]{"DAILY_MONEY", "Smart Money Saver", "Balance a ₹100 pocket budget in Smart Money World.", "1", "35", "20", "GAME"},
                new String[]{"DAILY_FLASHCARD", "Revision Champion", "Study flashcards inside any 20-section topic lesson.", "1", "35", "15", "LESSON_COMPLETE"},
                new String[]{"DAILY_TIME_TRAVEL", "Time Traveler", "Stamp your passport in Time Travel Classroom.", "1", "40", "20", "GAME"}
        );

        for (String[] row : pool) {
            if (missionRepo.findByCode(row[0]).isEmpty()) {
                Mission m = new Mission();
                m.setCode(row[0]);
                m.setTitle(row[1]);
                m.setDescription(row[2]);
                m.setMissionType("DAILY");
                m.setTargetCount(Integer.parseInt(row[3]));
                m.setXpReward(Integer.parseInt(row[4]));
                m.setCoinReward(Integer.parseInt(row[5]));
                m.setActionType(row[6]);
                missionRepo.save(m);
            }
        }
    }
}
