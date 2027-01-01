package com.eduquest.user;

import com.eduquest.curriculum.AcademicClass;
import com.eduquest.curriculum.EducationBoard;
import jakarta.persistence.*;

@Entity
@Table(name = "students")
public class StudentProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, unique = true, length = 20)
    private String studentCode;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "board_id")
    private EducationBoard board;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "class_id")
    private AcademicClass academicClass;

    private String avatarId = "astronaut-blue";
    private int xp = 0;
    private int coins = 0;
    private int level = 1;
    private int dailyTimeLimitMinutes = 120;
    private boolean aiTutorEnabled = true;
    private boolean notificationsEnabled = true;
    private boolean parentalConsentGiven = false;

    @Column(columnDefinition = "TEXT")
    private String cityStateJson = "{\"buildings\":[\"Library\"],\"energy\":10,\"knowledge\":20,\"eco\":10}";

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getStudentCode() { return studentCode; }
    public void setStudentCode(String studentCode) { this.studentCode = studentCode; }
    public EducationBoard getBoard() { return board; }
    public void setBoard(EducationBoard board) { this.board = board; }
    public AcademicClass getAcademicClass() { return academicClass; }
    public void setAcademicClass(AcademicClass academicClass) { this.academicClass = academicClass; }
    public String getAvatarId() { return avatarId; }
    public void setAvatarId(String avatarId) { this.avatarId = avatarId; }
    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }
    public int getCoins() { return coins; }
    public void setCoins(int coins) { this.coins = coins; }
    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }
    public int getDailyTimeLimitMinutes() { return dailyTimeLimitMinutes; }
    public void setDailyTimeLimitMinutes(int dailyTimeLimitMinutes) { this.dailyTimeLimitMinutes = dailyTimeLimitMinutes; }
    public boolean isAiTutorEnabled() { return aiTutorEnabled; }
    public void setAiTutorEnabled(boolean aiTutorEnabled) { this.aiTutorEnabled = aiTutorEnabled; }
    public boolean isNotificationsEnabled() { return notificationsEnabled; }
    public void setNotificationsEnabled(boolean notificationsEnabled) { this.notificationsEnabled = notificationsEnabled; }
    public boolean isParentalConsentGiven() { return parentalConsentGiven; }
    public void setParentalConsentGiven(boolean parentalConsentGiven) { this.parentalConsentGiven = parentalConsentGiven; }
    public String getCityStateJson() { return cityStateJson; }
    public void setCityStateJson(String cityStateJson) { this.cityStateJson = cityStateJson; }
}
