package com.edusphere.attendanceservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id")
    private Long studentId; // Optional for student alerts

    private String recipientRole; // HOD, STUDENT, TUTOR
    private String recipientDepartment;
    private String recipientEmail;
    private String department;
    private String subjectCode;
    private String notificationType; // ATTENDANCE_SHORTAGE, ATTENDANCE_MARKED
    private Boolean isRead;

    @Column(nullable = false, length = 1000)
    private String message;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (isRead == null) isRead = false;
    }
}
