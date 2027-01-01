package com.eduquest.curriculum;

import jakarta.persistence.*;

@Entity
@Table(name = "academic_years", uniqueConstraints = @UniqueConstraint(columnNames = {"board_id", "label"}))
public class AcademicYear {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "board_id", nullable = false)
    private EducationBoard board;

    @Column(nullable = false, length = 30)
    private String label;

    private boolean currentYear = false;

    public Long getId() { return id; }
    public EducationBoard getBoard() { return board; }
    public void setBoard(EducationBoard board) { this.board = board; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public boolean isCurrentYear() { return currentYear; }
    public void setCurrentYear(boolean currentYear) { this.currentYear = currentYear; }
}
