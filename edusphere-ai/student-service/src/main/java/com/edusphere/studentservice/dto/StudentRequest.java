package com.edusphere.studentservice.dto;

import java.time.LocalDate;

public class StudentRequest {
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

    public StudentRequest() {
    }

    public StudentRequest(String name, String email, String phone, String rollNo, String department, String course,
            Integer semester, Double cgpa, LocalDate dateOfBirth, String gender, String address, Integer admissionYear,
            String guardianName, String guardianPhone) {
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

    public static StudentRequestBuilder builder() {
        return new StudentRequestBuilder();
    }

    public static class StudentRequestBuilder {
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

        public StudentRequestBuilder name(String name) {
            this.name = name;
            return this;
        }

        public StudentRequestBuilder email(String email) {
            this.email = email;
            return this;
        }

        public StudentRequestBuilder phone(String phone) {
            this.phone = phone;
            return this;
        }

        public StudentRequestBuilder rollNo(String rollNo) {
            this.rollNo = rollNo;
            return this;
        }

        public StudentRequestBuilder department(String department) {
            this.department = department;
            return this;
        }

        public StudentRequestBuilder course(String course) {
            this.course = course;
            return this;
        }

        public StudentRequestBuilder semester(Integer semester) {
            this.semester = semester;
            return this;
        }

        public StudentRequestBuilder cgpa(Double cgpa) {
            this.cgpa = cgpa;
            return this;
        }

        public StudentRequestBuilder dateOfBirth(LocalDate dateOfBirth) {
            this.dateOfBirth = dateOfBirth;
            return this;
        }

        public StudentRequestBuilder gender(String gender) {
            this.gender = gender;
            return this;
        }

        public StudentRequestBuilder address(String address) {
            this.address = address;
            return this;
        }

        public StudentRequestBuilder admissionYear(Integer admissionYear) {
            this.admissionYear = admissionYear;
            return this;
        }

        public StudentRequestBuilder guardianName(String guardianName) {
            this.guardianName = guardianName;
            return this;
        }

        public StudentRequestBuilder guardianPhone(String guardianPhone) {
            this.guardianPhone = guardianPhone;
            return this;
        }

        public StudentRequest build() {
            return new StudentRequest(name, email, phone, rollNo, department, course, semester, cgpa, dateOfBirth,
                    gender, address, admissionYear, guardianName, guardianPhone);
        }
    }
}
