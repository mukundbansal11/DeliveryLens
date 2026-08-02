package com.deliverylens.project_task_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "blockers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Blocker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @Column(length = 1000, nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BlockerSeverity severity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BlockerStatus status;

    @Column(nullable = false)
    private Long raisedByUserId;

    @Column(nullable = false, updatable = false)
    private LocalDateTime raisedAt;

    private LocalDateTime resolvedAt;

    @PrePersist
    public void onCreate() {
        raisedAt = LocalDateTime.now();
        if (status == null) {
            status = BlockerStatus.OPEN;
        }
    }
}
