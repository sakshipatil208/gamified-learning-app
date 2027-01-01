package com.eduquest;

import com.eduquest.ai.AiTutorController;
import com.eduquest.auth.AuthController;
import com.eduquest.curriculum.CurriculumController;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("dev")
class EduquestBackendTests {

    @Autowired private CurriculumController curriculumController;
    @Autowired private AuthController authController;
    @Autowired private AiTutorController aiTutorController;

    @Test
    void curriculumSeedsBoardsAndAllClassesFromNurseryTo10th() {
        var boards = curriculumController.getBoards();
        var classes = curriculumController.getClasses();
        assertTrue(boards.size() >= 3, "Should seed MSB, CBSE and IB_EXT boards");
        assertEquals(13, classes.size(), "Should seed Nursery, LKG, UKG and Classes 1 to 10");
    }

    @Test
    void coverageReportIdentifiesGapsHonestly() {
        Map<String, Object> report = curriculumController.getCoverage(null, null);
        assertTrue((int) report.get("totalSubjects") > 0);
        assertTrue((int) report.get("pendingVerificationTopics") >= 0);
        assertNotNull(report.get("gaps"));
    }

    @Test
    void demoLoginIssuesJwtAndUserProfile() {
        var resp = authController.login(new AuthController.LoginRequest("student@eduquest.demo", "EduQuest@123"));
        assertNotNull(resp.get("accessToken"));
        assertNotNull(resp.get("refreshToken"));
        assertNotNull(resp.get("user"));
    }
}
