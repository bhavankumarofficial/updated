package com.edusphere.studentservice.service;

import com.edusphere.studentservice.dto.StudentRequest;
import com.edusphere.studentservice.dto.StudentResponse;
import com.edusphere.studentservice.exception.ResourceNotFoundException;
import com.edusphere.studentservice.model.Student;
import com.edusphere.studentservice.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;

    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<StudentResponse> getStudentsByDeptAndSem(String dept, Integer sem) {
        // Try exact case-insensitive match first
        List<Student> students = studentRepository.findByDepartmentIgnoreCaseAndSemester(dept, sem);
        
        // If empty, try partial match (handles "IT" matching "Information Technology")
        if (students.isEmpty()) {
            students = studentRepository.findByDepartmentContainingIgnoreCaseAndSemester(dept, sem);
        }
        
        return students.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public StudentResponse getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        return mapToResponse(student);
    }

    public StudentResponse getStudentByEmail(String email) {
        return studentRepository.findByEmail(email)
                .map(this::mapToResponse)
                .orElse(null);
    }

    public StudentResponse createStudent(StudentRequest request) {
        Student student = new Student();
        mapToEntity(request, student);
        Student savedStudent = studentRepository.save(student);
        return mapToResponse(savedStudent);
    }

    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        mapToEntity(request, student);
        Student savedStudent = studentRepository.save(student);
        return mapToResponse(savedStudent);
    }

    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Student not found with id: " + id);
        }
        studentRepository.deleteById(id);
    }

    private StudentResponse mapToResponse(Student student) {
        return StudentResponse.builder()
                .id(student.getId())
                .name(student.getName())
                .email(student.getEmail())
                .phone(student.getPhone())
                .rollNo(student.getRollNo())
                .department(student.getDepartment())
                .course(student.getCourse())
                .semester(student.getSemester())
                .cgpa(student.getCgpa())
                .dateOfBirth(student.getDateOfBirth())
                .gender(student.getGender())
                .address(student.getAddress())
                .admissionYear(student.getAdmissionYear())
                .guardianName(student.getGuardianName())
                .guardianPhone(student.getGuardianPhone())
                .build();
    }

    private void mapToEntity(StudentRequest request, Student student) {
        student.setName(request.getName());
        student.setEmail(request.getEmail());
        student.setPhone(request.getPhone());
        student.setRollNo(request.getRollNo());
        student.setDepartment(request.getDepartment());
        student.setCourse(request.getCourse());
        student.setSemester(request.getSemester());
        student.setCgpa(request.getCgpa());
        student.setDateOfBirth(request.getDateOfBirth());
        student.setGender(request.getGender());
        student.setAddress(request.getAddress());
        student.setAdmissionYear(request.getAdmissionYear());
        student.setGuardianName(request.getGuardianName());
        student.setGuardianPhone(request.getGuardianPhone());
    }
}
