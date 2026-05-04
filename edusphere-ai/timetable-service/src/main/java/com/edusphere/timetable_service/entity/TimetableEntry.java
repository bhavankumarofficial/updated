package com.edusphere.timetable_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "timetable_entries",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"department","semester","section"}
    )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TimetableEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String department;

    @Column(nullable = false)
    private Integer semester;

    @Column(nullable = false, length = 5)
    private String section;         // A, B, C

    // Store the generated timetable grid as JSON string
    @Column(columnDefinition = "TEXT", nullable = false)
    private String gridJson;

    // Store faculty assignments as JSON string
    // e.g. {"CS8391":"email1@edu.com","CS8392":"email2@edu.com"}
    @Convert(converter = com.edusphere.timetable_service.converter.FacultyMapConverter.class)
    @Column(name = "faculty_map_json", columnDefinition = "TEXT")
    private java.util.Map<String, String> facultyMap = new java.util.LinkedHashMap<>();

    @Column(nullable = false)
    private Boolean published = false;

    @Column(nullable = false)
    private LocalDateTime generatedAt = LocalDateTime.now();

    private LocalDateTime publishedAt;

    @Column(length = 100)
    private String generatedBy;     // HOD name
}
