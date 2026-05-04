package com.edusphere.attendance.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(
    name = "substitution_record",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_substitution_dept_sem_section_subject_date_period",
            columnNames = {
                "department", "semester", "section",
                "subject_code", "date", "period"
            }
        )
    }
)
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubstitutionRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Faculty who is substituting (requestor)
    @Column(name = "substitute_faculty_email", nullable = false)
    private String substituteFacultyEmail;

    // Faculty who owns the class (absent/unavailable)
    @Column(name = "original_faculty_email", nullable = false)
    private String originalFacultyEmail;

    @Column(name = "department", nullable = false)
    private String department;

    @Column(name = "semester", nullable = false)
    private Integer semester;

    @Column(name = "section", nullable = false)
    private String section;

    @Column(name = "subject_code", nullable = false)
    private String subjectCode;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(name = "period", nullable = false)
    private Integer period;

    @Column(name = "reason")
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false)
    private SubstitutionStatus approvalStatus;

    // HOD who approved/rejected
    @Column(name = "reviewed_by")
    private String reviewedBy;

    @Column(name = "reviewed_at")
    private java.time.LocalDateTime reviewedAt;

    @Column(name = "requested_at", nullable = false)
    private java.time.LocalDateTime requestedAt;
}
