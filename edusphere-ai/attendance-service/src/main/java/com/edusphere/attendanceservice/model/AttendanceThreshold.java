package com.edusphere.attendanceservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "attendance_thresholds")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceThreshold {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String department;

    @Column
    private Double threshold; // e.g. 75.0

    @Column(name = "warning_percentage")
    private Double warningPercentage; // e.g. 80.0
}
