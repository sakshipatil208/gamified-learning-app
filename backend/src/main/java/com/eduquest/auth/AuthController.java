package com.eduquest.auth;

import com.eduquest.common.ApiException;
import com.eduquest.common.AuditService;
import com.eduquest.curriculum.*;
import com.eduquest.gamification.LearningStreak;
import com.eduquest.gamification.LearningStreakRepository;
import com.eduquest.security.JwtService;
import com.eduquest.security.SecurityUtils;
import com.eduquest.user.*;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final StudentProfileRepository studentRepo;
    private final ParentProfileRepository parentRepo;
    private final TeacherProfileRepository teacherRepo;
    private final EducationBoardRepository boardRepo;
    private final AcademicClassRepository classRepo;
    private final LearningStreakRepository streakRepo;
    private final ConsentRecordRepository consentRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditService auditService;

    public AuthController(UserRepository userRepo, RoleRepository roleRepo,
                          StudentProfileRepository studentRepo, ParentProfileRepository parentRepo,
                          TeacherProfileRepository teacherRepo, EducationBoardRepository boardRepo,
                          AcademicClassRepository classRepo, LearningStreakRepository streakRepo,
                          ConsentRecordRepository consentRepo, PasswordEncoder passwordEncoder,
                          JwtService jwtService, AuditService auditService) {
        this.userRepo = userRepo;
        this.roleRepo = roleRepo;
        this.studentRepo = studentRepo;
        this.parentRepo = parentRepo;
        this.teacherRepo = teacherRepo;
        this.boardRepo = boardRepo;
        this.classRepo = classRepo;
        this.streakRepo = streakRepo;
        this.consentRepo = consentRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.auditService = auditService;
    }

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank @Size(min = 2, max = 120) String fullName,
            String role,
            String preferredLanguage,
            Long boardId,
            Long classId,
            String specialization,
            String schoolName,
            Boolean parentalConsent
    ) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record ForgotPasswordRequest(@NotBlank @Email String email) {}
    public record ResetPasswordRequest(@NotBlank String token, @NotBlank @Size(min = 6) String newPassword) {}
    public record UpdateProfileRequest(String fullName, String preferredLanguage, Long boardId, Long classId, String avatarId) {}

    @PostMapping("/register")
    @Transactional
    public Map<String, Object> register(@Valid @RequestBody RegisterRequest req) {
        if (userRepo.existsByEmailIgnoreCase(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String roleName = (req.role() == null || req.role().isBlank()) ? "STUDENT" : req.role().toUpperCase();
        if (roleName.equals("ADMIN")) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Self-registration as ADMIN is not allowed");
        }
        Role role = roleRepo.findByName(roleName)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid role: " + roleName));

        User user = new User();
        user.setEmail(req.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setFullName(req.fullName().trim());
        user.setRole(role);
        user.setPreferredLanguage(req.preferredLanguage() != null ? req.preferredLanguage() : "en");
        user.setEmailVerified(true);
        user = userRepo.save(user);

        if ("STUDENT".equals(roleName)) {
            StudentProfile sp = new StudentProfile();
            sp.setUser(user);
            sp.setStudentCode("EQ-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
            if (req.boardId() != null) boardRepo.findById(req.boardId()).ifPresent(sp::setBoard);
            if (req.classId() != null) classRepo.findById(req.classId()).ifPresent(sp::setAcademicClass);
            sp.setParentalConsentGiven(Boolean.TRUE.equals(req.parentalConsent()));
            sp = studentRepo.save(sp);

            LearningStreak streak = new LearningStreak();
            streak.setStudent(sp);
            streakRepo.save(streak);

            ConsentRecord cr = new ConsentRecord();
            cr.setUser(user);
            cr.setConsentType("DPDP_PARENTAL_CONSENT");
            cr.setGranted(Boolean.TRUE.equals(req.parentalConsent()));
            cr.setRecordedByUserId(user.getId());
            cr.setNotes("Recorded during registration");
            consentRepo.save(cr);
        } else if ("PARENT".equals(roleName)) {
            ParentProfile pp = new ParentProfile();
            pp.setUser(user);
            parentRepo.save(pp);
        } else if ("TEACHER".equals(roleName)) {
            TeacherProfile tp = new TeacherProfile();
            tp.setUser(user);
            tp.setSpecialization(req.specialization());
            tp.setSchoolName(req.schoolName());
            teacherRepo.save(tp);
        }

        auditService.log(user.getId(), user.getEmail(), "REGISTER", "USER", String.valueOf(user.getId()), "Role: " + roleName);
        return buildAuthResponse(user);
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginRequest req) {
        User user = userRepo.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        if (!user.isActive() || user.getDeletedAt() != null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account is deactivated or deleted");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        auditService.log(user.getId(), user.getEmail(), "LOGIN", "USER", String.valueOf(user.getId()), "Success");
        return buildAuthResponse(user);
    }

    @PostMapping("/refresh")
    public Map<String, Object> refresh(@Valid @RequestBody RefreshRequest req) {
        if (!jwtService.isValid(req.refreshToken())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Refresh token is invalid or expired");
        }
        Claims claims = jwtService.parseClaims(req.refreshToken());
        if (!"refresh".equals(claims.get("type", String.class))) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid token type");
        }
        User user = userRepo.findByEmailIgnoreCase(claims.getSubject())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "User not found"));
        return buildAuthResponse(user);
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        Optional<User> opt = userRepo.findByEmailIgnoreCase(req.email());
        if (opt.isPresent()) {
            User u = opt.get();
            String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            u.setResetToken(token);
            u.setResetTokenExpiry(Instant.now().plusSeconds(1800));
            userRepo.save(u);
            auditService.log(u.getId(), u.getEmail(), "PASSWORD_RESET_REQUESTED", "USER", String.valueOf(u.getId()), "Demo token generated");
            return Map.of("message", "Reset token generated (demo mode — configure SMTP for production).", "demoResetToken", token);
        }
        return Map.of("message", "If the email exists, password reset instructions have been prepared.");
    }

    @PostMapping("/reset-password")
    public Map<String, Object> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        User u = userRepo.findByResetToken(req.token().trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token"));
        if (u.getResetTokenExpiry() == null || u.getResetTokenExpiry().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Reset token has expired");
        }
        u.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        u.setResetToken(null);
        u.setResetTokenExpiry(null);
        userRepo.save(u);
        auditService.log(u.getId(), u.getEmail(), "PASSWORD_RESET_COMPLETED", "USER", String.valueOf(u.getId()), "Success");
        return Map.of("message", "Password updated successfully. Please log in.");
    }

    @GetMapping("/me")
    public Map<String, Object> me() {
        User user = SecurityUtils.currentUser();
        return serializeUser(user);
    }

    @PutMapping("/me")
    @Transactional
    public Map<String, Object> updateProfile(@RequestBody UpdateProfileRequest req) {
        User user = SecurityUtils.currentUser();
        if (req.fullName() != null && !req.fullName().isBlank()) user.setFullName(req.fullName().trim());
        if (req.preferredLanguage() != null) user.setPreferredLanguage(req.preferredLanguage());
        user.setUpdatedAt(Instant.now());
        user = userRepo.save(user);

        if ("STUDENT".equals(user.getRole().getName())) {
            StudentProfile sp = studentRepo.findByUserId(user.getId()).orElse(null);
            if (sp != null) {
                if (req.boardId() != null) boardRepo.findById(req.boardId()).ifPresent(sp::setBoard);
                if (req.classId() != null) classRepo.findById(req.classId()).ifPresent(sp::setAcademicClass);
                if (req.avatarId() != null && !req.avatarId().isBlank()) sp.setAvatarId(req.avatarId());
                studentRepo.save(sp);
            }
        }
        return serializeUser(user);
    }

    @DeleteMapping("/me")
    @Transactional
    public Map<String, Object> deleteAccount() {
        User user = SecurityUtils.currentUser();
        user.setActive(false);
        user.setDeletedAt(Instant.now());
        userRepo.save(user);
        auditService.log(user.getId(), user.getEmail(), "ACCOUNT_DELETED", "USER", String.valueOf(user.getId()), "Soft-deleted per user request");
        return Map.of("message", "Account has been scheduled for deletion and deactivated.");
    }

    private Map<String, Object> buildAuthResponse(User user) {
        String access = jwtService.generateAccessToken(user.getEmail(), user.getId(), user.getRole().getName());
        String refresh = jwtService.generateRefreshToken(user.getEmail(), user.getId(), user.getRole().getName());
        Map<String, Object> resp = new HashMap<>();
        resp.put("accessToken", access);
        resp.put("refreshToken", refresh);
        resp.put("user", serializeUser(user));
        return resp;
    }

    public Map<String, Object> serializeUser(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("email", user.getEmail());
        map.put("fullName", user.getFullName());
        map.put("role", user.getRole().getName());
        map.put("preferredLanguage", user.getPreferredLanguage());
        map.put("active", user.isActive());

        if ("STUDENT".equals(user.getRole().getName())) {
            studentRepo.findByUserId(user.getId()).ifPresent(sp -> {
                Map<String, Object> s = new HashMap<>();
                s.put("studentId", sp.getId());
                s.put("studentCode", sp.getStudentCode());
                s.put("avatarId", sp.getAvatarId());
                s.put("xp", sp.getXp());
                s.put("coins", sp.getCoins());
                s.put("level", sp.getLevel());
                s.put("dailyTimeLimitMinutes", sp.getDailyTimeLimitMinutes());
                s.put("aiTutorEnabled", sp.isAiTutorEnabled());
                s.put("notificationsEnabled", sp.isNotificationsEnabled());
                s.put("parentalConsentGiven", sp.isParentalConsentGiven());
                s.put("cityStateJson", sp.getCityStateJson());
                if (sp.getBoard() != null) {
                    s.put("boardId", sp.getBoard().getId());
                    s.put("boardName", sp.getBoard().getName());
                    s.put("boardCode", sp.getBoard().getCode());
                }
                if (sp.getAcademicClass() != null) {
                    s.put("classId", sp.getAcademicClass().getId());
                    s.put("className", sp.getAcademicClass().getName());
                    s.put("classStage", sp.getAcademicClass().getStage());
                    s.put("uiMode", sp.getAcademicClass().getUiMode());
                }
                map.put("studentProfile", s);
            });
        }
        return map;
    }
}
