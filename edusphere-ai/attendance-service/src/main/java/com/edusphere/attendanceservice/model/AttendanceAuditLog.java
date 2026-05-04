package com.edusphere.attendanceservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_audit_log")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceAuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long recordId;
    private String changedBy;
    private String oldStatus;
    private String newStatus;
    private String changeReason;
    private String approvedBy;
    
    @Builder.Default
    private LocalDateTime changedAt = LocalDateTime.now();
}
