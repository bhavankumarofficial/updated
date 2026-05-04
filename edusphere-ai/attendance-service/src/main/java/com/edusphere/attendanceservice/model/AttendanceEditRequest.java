package com.edusphere.attendanceservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_edit_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceEditRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long recordId;
    private String requestedBy;
    private String department;
    private String oldStatus;
    private String newStatus;
    private String reason;
    
    @Builder.Default
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED
    
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
