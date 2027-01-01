package com.eduquest.user;

import jakarta.persistence.*;

@Entity
@Table(name = "parents")
public class ParentProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String phoneOptional;

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getPhoneOptional() { return phoneOptional; }
    public void setPhoneOptional(String phoneOptional) { this.phoneOptional = phoneOptional; }
}
