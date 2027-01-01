package com.eduquest.curriculum;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "curriculum_versions")
public class CurriculumVersion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "board_id", nullable = false)
    private EducationBoard board;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "academic_year_id", nullable = false)
    private AcademicYear academicYear;

    @Column(nullable = false, length = 40)
    private String versionTag;

    private String status = "DRAFT";
    private String sourceTitle;
    private String sourceUrl;

    @Column(columnDefinition = "TEXT")
    private String changelog;

    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public EducationBoard getBoard() { return board; }
    public void setBoard(EducationBoard board) { this.board = board; }
    public AcademicYear getAcademicYear() { return academicYear; }
    public void setAcademicYear(AcademicYear academicYear) { this.academicYear = academicYear; }
    public String getVersionTag() { return versionTag; }
    public void setVersionTag(String versionTag) { this.versionTag = versionTag; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getSourceTitle() { return sourceTitle; }
    public void setSourceTitle(String sourceTitle) { this.sourceTitle = sourceTitle; }
    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }
    public String getChangelog() { return changelog; }
    public void setChangelog(String changelog) { this.changelog = changelog; }
    public Instant getCreatedAt() { return createdAt; }
}
