package com.edusphere.studentservice.dto;

import java.time.LocalDate;

public class StudentResponse {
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

    public StudentResponse() {
    }

    public StudentResponse(Long id, String name, String email, String phone, String rollNo, String department,
            String course, Integer semester, Double cgpa, LocalDate dateOfBirth, String gender, String address,
            Integer admissionYear, String guardianName, String guardianPhone) {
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

    public static StudentResponseBuilder builder() {
        return new StudentResponseBuilder();
    }

    public static class StudentResponseBuilder {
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

        public StudentResponseBuilder id(Long id) {
            this.id = id;
            return this;
        }

        public StudentResponseBuilder name(String name) {
            this.name = name;
            return this;
        }

        public StudentResponseBuilder email(String email) {
            this.email = email;
            return this;
        }

        public StudentResponseBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public StudentResponseBuilder rollNo(String rollNo) {
            this.rollNo = rollNo;
            return this;
        }

        public StudentResponseBuilder department(String department) {
            this.department = department;
            return this;
        }

        public StudentResponseBuilder course(String course) {
            this.course = course;
            return this;
        }

        public StudentResponseBuilder semester(Integer semester) {
            this.semester = semester;
            return this;
        }

        public StudentResponseBuilder cgpa(Double cgpa) {
            this.cgpa = cgpa;
            return this;
        }

        public StudentResponseBuilder dateOfBirth(LocalDate dateOfBirth) {
            this.dateOfBirth = dateOfBirth;
            return this;
        }

        public StudentResponseBuilder gender(String gender) {
            this.gender = gender;
            return this;
        }

        public StudentResponseBuilder address(String address) {
            this.address = address;
            return this;
        }

        public StudentResponseBuilder admissionYear(Integer admissionYear) {
            this.admissionYear = admissionYear;
            return this;
        }

        public StudentResponseBuilder guardianName(String guardianName) {
            this.guardianName = guardianName;
            return this;
        }

        public StudentResponseBuilder guardianPhone(String guardianPhone) {
            this.guardianPhone = guardianPhone;
            return this;
        }

        public StudentResponse build() {
            return new StudentResponse(id, name, email, phone, rollNo, department, course, semester, cgpa, dateOfBirth,
                    gender, address, admissionYear, guardianName, guardianPhone);
        }
    }
}
