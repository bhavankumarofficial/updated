package com.edusphere.studentservice.repository;

import com.edusphere.studentservice.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
    
    /**
     * Finds students by department (case-insensitive) and semester.
     * Supports both short codes (IT) and full names (Information Technology) 
     * if they match exactly in the database.
     */
    List<Student> findByDepartmentIgnoreCaseAndSemester(String department, Integer semester);
    
    /**
     * Fallback for partial matches or different naming conventions.
     */
    List<Student> findByDepartmentContainingIgnoreCaseAndSemester(String department, Integer semester);
}
