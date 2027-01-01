package com.eduquest.learning;

import com.eduquest.curriculum.Topic;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lessons")
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "topic_id", nullable = false, unique = true)
    private Topic topic;

    @Column(columnDefinition = "TEXT") private String introduction;
    @Column(columnDefinition = "TEXT") private String objectivesJson;
    @Column(columnDefinition = "TEXT") private String simpleExplanation;
    @Column(columnDefinition = "TEXT") private String detailedExplanation;
    @Column(columnDefinition = "TEXT") private String visualExplanation;
    @Column(columnDefinition = "TEXT") private String animationConfigJson;
    @Column(columnDefinition = "TEXT") private String realLifeExamplesJson;
    @Column(columnDefinition = "TEXT") private String definitionsJson;
    @Column(columnDefinition = "TEXT") private String formulasJson;
    @Column(columnDefinition = "TEXT") private String stepByStepExamplesJson;
    @Column(columnDefinition = "TEXT") private String interactiveActivityJson;
    @Column(columnDefinition = "TEXT") private String easyQuestionsJson;
    @Column(columnDefinition = "TEXT") private String mediumQuestionsJson;
    @Column(columnDefinition = "TEXT") private String advancedQuestionsJson;
    @Column(columnDefinition = "TEXT") private String topicChallengeJson;
    @Column(columnDefinition = "TEXT") private String flashcardsJson;
    @Column(columnDefinition = "TEXT") private String worksheetJson;
    @Column(columnDefinition = "TEXT") private String commonMistakesJson;
    @Column(columnDefinition = "TEXT") private String summary;
    @Column(columnDefinition = "TEXT") private String translationsJson;

    private String verificationStatus = "PENDING_VERIFICATION";
    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public Topic getTopic() { return topic; }
    public void setTopic(Topic topic) { this.topic = topic; }
    public String getIntroduction() { return introduction; }
    public void setIntroduction(String introduction) { this.introduction = introduction; }
    public String getObjectivesJson() { return objectivesJson; }
    public void setObjectivesJson(String objectivesJson) { this.objectivesJson = objectivesJson; }
    public String getSimpleExplanation() { return simpleExplanation; }
    public void setSimpleExplanation(String simpleExplanation) { this.simpleExplanation = simpleExplanation; }
    public String getDetailedExplanation() { return detailedExplanation; }
    public void setDetailedExplanation(String detailedExplanation) { this.detailedExplanation = detailedExplanation; }
    public String getVisualExplanation() { return visualExplanation; }
    public void setVisualExplanation(String visualExplanation) { this.visualExplanation = visualExplanation; }
    public String getAnimationConfigJson() { return animationConfigJson; }
    public void setAnimationConfigJson(String animationConfigJson) { this.animationConfigJson = animationConfigJson; }
    public String getRealLifeExamplesJson() { return realLifeExamplesJson; }
    public void setRealLifeExamplesJson(String realLifeExamplesJson) { this.realLifeExamplesJson = realLifeExamplesJson; }
    public String getDefinitionsJson() { return definitionsJson; }
    public void setDefinitionsJson(String definitionsJson) { this.definitionsJson = definitionsJson; }
    public String getFormulasJson() { return formulasJson; }
    public void setFormulasJson(String formulasJson) { this.formulasJson = formulasJson; }
    public String getStepByStepExamplesJson() { return stepByStepExamplesJson; }
    public void setStepByStepExamplesJson(String stepByStepExamplesJson) { this.stepByStepExamplesJson = stepByStepExamplesJson; }
    public String getInteractiveActivityJson() { return interactiveActivityJson; }
    public void setInteractiveActivityJson(String interactiveActivityJson) { this.interactiveActivityJson = interactiveActivityJson; }
    public String getEasyQuestionsJson() { return easyQuestionsJson; }
    public void setEasyQuestionsJson(String easyQuestionsJson) { this.easyQuestionsJson = easyQuestionsJson; }
    public String getMediumQuestionsJson() { return mediumQuestionsJson; }
    public void setMediumQuestionsJson(String mediumQuestionsJson) { this.mediumQuestionsJson = mediumQuestionsJson; }
    public String getAdvancedQuestionsJson() { return advancedQuestionsJson; }
    public void setAdvancedQuestionsJson(String advancedQuestionsJson) { this.advancedQuestionsJson = advancedQuestionsJson; }
    public String getTopicChallengeJson() { return topicChallengeJson; }
    public void setTopicChallengeJson(String topicChallengeJson) { this.topicChallengeJson = topicChallengeJson; }
    public String getFlashcardsJson() { return flashcardsJson; }
    public void setFlashcardsJson(String flashcardsJson) { this.flashcardsJson = flashcardsJson; }
    public String getWorksheetJson() { return worksheetJson; }
    public void setWorksheetJson(String worksheetJson) { this.worksheetJson = worksheetJson; }
    public String getCommonMistakesJson() { return commonMistakesJson; }
    public void setCommonMistakesJson(String commonMistakesJson) { this.commonMistakesJson = commonMistakesJson; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getTranslationsJson() { return translationsJson; }
    public void setTranslationsJson(String translationsJson) { this.translationsJson = translationsJson; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
