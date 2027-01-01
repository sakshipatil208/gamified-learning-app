package com.eduquest.curriculum;

import jakarta.persistence.*;

@Entity
@Table(name = "classes")
public class AcademicClass {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 60)
    private String name;

    private int displayOrder;
    private String stage; // NURSERY_UKG, PRIMARY_1_2, PRIMARY_3_5, MIDDLE_6_8, SECONDARY_9_10
    private String uiMode = "PLAYFUL"; // PLAYFUL or EXPLORER

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }
    public String getUiMode() { return uiMode; }
    public void setUiMode(String uiMode) { this.uiMode = uiMode; }
}
