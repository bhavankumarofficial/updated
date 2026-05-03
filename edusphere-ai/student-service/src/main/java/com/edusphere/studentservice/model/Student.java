package com.edusphere.studentservice.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "students")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String phone;
    private String rollNo;
    private String department;
    private String course;
    private Integer semester;
    private Double cgpa;
    private LocalDate dateOfBirth;
    private String gender;
    private String address;
    private Integer admissionYear;
    private String guardianName;
    private String guardianPhone;

    public Student() {
    }

    public Student(Long id, String name, String email, String phone, String rollNo, String department, String course,
            Integer semester, Double cgpa, LocalDate dateOfBirth, String gender, String address, Integer admissionYear,
            String guardianName, String guardianPhone) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.rollNo = rollNo;
        this.department = department;
        this.course = course;
        this.semester = semester;
        this.cgpa = cgpa;
        this.dateOfBirth = dateOfBirth;
        this.gender = gender;
        this.address = address;
        this.admissionYear = admissionYear;
        this.guardianName = guardianName;
        this.guardianPhone = guardianPhone;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getRollNo() {
        return rollNo;
    }

    public void setRollNo(String rollNo) {
        this.rollNo = rollNo;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getCourse() {
        return course;
    }

    public void setCourse(String course) {
        this.course = course;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public Double getCgpa() {
        return cgpa;
    }

    public void setCgpa(Double cgpa) {
        this.cgpa = cgpa;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public Integer getAdmissionYear() {
        return admissionYear;
    }

    public void setAdmissionYear(Integer admissionYear) {
        this.admissionYear = admissionYear;
    }

    public String getGuardianName() {
        return guardianName;
    }

    public void setGuardianName(String guardianName) {
        this.guardianName = guardianName;
    }

    public String getGuardianPhone() {
        return guardianPhone;
    }

    public void setGuardianPhone(String guardianPhone) {
        this.guardianPhone = guardianPhone;
    }

    public static StudentBuilder builder() {
        return new StudentBuilder();
    }

    public static class StudentBuilder {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String rollNo;
        private String department;
        private String course;
        private Integer semester;
        private Double cgpa;
        private LocalDate dateOfBirth;
        private String gender;
        private String address;
        private Integer admissionYear;
        private String guardianName;
        private String guardianPhone;

        public StudentBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public StudentBuilder name(String name) {
            this.name = name;
            return this;
        }

        public StudentBuilder email(String email) {
            this.email = email;
            return this;
        }

        public StudentBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public StudentBuilder rollNo(String rollNo) {
            this.rollNo = rollNo;
            return this;
        }

        public StudentBuilder department(String department) {
            this.department = department;
            return this;
        }

        public StudentBuilder course(String course) {
            this.course = course;
            return this;
        }

        public StudentBuilder semester(Integer semester) {
            this.semester = semester;
            return this;
        }

        public StudentBuilder cgpa(Double cgpa) {
            this.cgpa = cgpa;
            return this;
        }

        public StudentBuilder dateOfBirth(LocalDate dateOfBirth) {
            this.dateOfBirth = dateOfBirth;
            return this;
        }

        public StudentBuilder gender(String gender) {
            this.gender = gender;
            return this;
        }

        public StudentBuilder address(String address) {
            this.address = address;
            return this;
        }

        public StudentBuilder admissionYear(Integer admissionYear) {
            this.admissionYear = admissionYear;
            return this;
        }

        public StudentBuilder guardianName(String guardianName) {
            this.guardianName = guardianName;
            return this;
        }

        public StudentBuilder guardianPhone(String guardianPhone) {
            this.guardianPhone = guardianPhone;
            return this;
        }

        public Student build() {
            return new Student(id, name, email, phone, rollNo, department, course, semester, cgpa, dateOfBirth, gender,
                    address, admissionYear, guardianName, guardianPhone);
        }
    }
}
