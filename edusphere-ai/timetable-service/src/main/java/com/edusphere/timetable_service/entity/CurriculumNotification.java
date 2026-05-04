package com.edusphere.timetable_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.time.LocalDateTime;

@Entity
@Table(name = "curriculum_notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CurriculumNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Role of the intended recipient (PRINCIPAL, HOD) */
    @Column(nullable = false, length = 20)
    private String recipientRole;

    /** Department to scope delivery to the right HOD */
    @Column(length = 10)
    private String recipientDept;

    /** Optional: specific email/username of the recipient */
    @Column(length = 100)
    private String recipientEmail;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(nullable = false)
    private Boolean isRead = false;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    // Context for deep-linking
    @Column(length = 10)
    private String department;

    @Column
    private Integer semester;

    @Column(length = 30)
    private String eventType; // SUBMITTED, APPROVED, REJECTED, PUBLISHED
}
