package com.edusphere.timetable_service.config;

import com.edusphere.timetable_service.entity.CurriculumSubject;
import com.edusphere.timetable_service.repository.CurriculumSubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class CurriculumSeeder implements CommandLineRunner {

    @Autowired
    private CurriculumSubjectRepository repo;

    @Override
    public void run(String... args) {
        // Only seed if DB is empty
        if (repo.count() > 0) return;

        System.out.println(
            "[CurriculumSeeder] Seeding default curriculum...");

        // IT Semester 1
        seedList(List.of(
            sub("IT",1,"HS8151","CE",  "Communicative English",        "HS",3,1,0,4.0,false),
            sub("IT",1,"MA8151","M1",  "Engineering Mathematics I",    "BS",3,1,0,4.0,false),
            sub("IT",1,"PH8151","EP",  "Engineering Physics",          "BS",3,0,0,3.0,false),
            sub("IT",1,"CY8151","EC",  "Engineering Chemistry",        "BS",3,0,0,3.0,false),
            sub("IT",1,"GE8151","PSP", "Problem Solving & Python",     "ES",3,0,0,3.0,false),
            sub("IT",1,"GE8152","EG",  "Engineering Graphics",         "ES",2,0,3,3.0,false),
            sub("IT",1,"GE8161","PSL", "Problem Solving Lab",          "ES",0,0,3,1.5,true),
            sub("IT",1,"PH8161","EPL", "Engineering Physics Lab",      "BS",0,0,3,1.5,true)
        ));
        // IT Semester 3
        seedList(List.of(
            sub("IT",3,"MA8351","DM",   "Discrete Mathematics",        "BS",3,1,0,4.0,false),
            sub("IT",3,"CS8391","DS",   "Data Structures",             "PC",3,1,0,4.0,false),
            sub("IT",3,"CS8392","OOP",  "Object Oriented Programming", "PC",3,0,0,3.0,false),
            sub("IT",3,"IT8301","CO",   "Computer Organization",       "PC",3,1,0,4.0,false),
            sub("IT",3,"IT8302","DBMS", "Database Management Systems", "PC",3,0,0,3.0,false),
            sub("IT",3,"CS8381","DSL",  "Data Structures Lab",         "PC",0,0,3,1.5,true),
            sub("IT",3,"CS8383","OOPL", "OOP Lab (Java)",              "PC",0,0,3,1.5,true)
        ));
        // IT Semester 5
        seedList(List.of(
            sub("IT",5,"IT8501","ST",    "Software Testing",           "PC",3,0,0,3.0,false),
            sub("IT",5,"IT8502","IP",    "Internet Programming",       "PC",3,1,0,4.0,false),
            sub("IT",5,"IT8503","AI",    "Artificial Intelligence",    "PC",3,0,0,3.0,false),
            sub("IT",5,"IT8504","ADBMS", "Advanced DBMS",              "PC",3,0,0,3.0,false),
            sub("IT",5,"IT8505","IS",    "Information Security",       "PE",3,0,0,3.0,false),
            sub("IT",5,"IT8581","STL",   "Software Testing Lab",       "PC",0,0,3,1.5,true),
            sub("IT",5,"IT8582","IPL",   "Internet Programming Lab",   "PC",0,0,3,1.5,true)
        ));
        // CSE Semester 3
        seedList(List.of(
            sub("CSE",3,"MA8351","DM",   "Discrete Mathematics",       "BS",3,1,0,4.0,false),
            sub("CSE",3,"CS8391","DS",   "Data Structures",            "PC",3,1,0,4.0,false),
            sub("CSE",3,"CS8392","OOP",  "OOP in Java",                "PC",3,0,0,3.0,false),
            sub("CSE",3,"CS8351","DPSD", "Digital Principles & Sys Design","PC",3,1,0,4.0,false),
            sub("CSE",3,"CS8381","DSL",  "Data Structures Lab",        "PC",0,0,3,1.5,true),
            sub("CSE",3,"CS8383","OOPL", "OOP Lab",                    "PC",0,0,3,1.5,true)
        ));
        // ECE Semester 3
        seedList(List.of(
            sub("ECE",3,"MA8352","TPDE","Transforms & PDE",            "BS",3,1,0,4.0,false),
            sub("ECE",3,"EC8351","EDC", "Electronic Devices & Circuits","PC",3,1,0,4.0,false),
            sub("ECE",3,"EC8352","DE",  "Digital Electronics",         "PC",3,1,0,4.0,false),
            sub("ECE",3,"EC8391","EM",  "Engineering Electromagnetics","PC",3,1,0,4.0,false),
            sub("ECE",3,"EC8353","EDCL","Electron Devices Lab",        "PC",0,0,3,1.5,true),
            sub("ECE",3,"EC8354","DEL", "Digital Electronics Lab",     "PC",0,0,3,1.5,true)
        ));
        // EEE Semester 3
        seedList(List.of(
            sub("EEE",3,"MA8352","TPDE","Transforms & PDE",            "BS",3,1,0,4.0,false),
            sub("EEE",3,"EE8301","EM1", "Electrical Machines I",       "PC",3,1,0,4.0,false),
            sub("EEE",3,"EE8351","DLC", "Digital Logic Circuits",      "PC",3,1,0,4.0,false),
            sub("EEE",3,"EE8391","EMT", "Electromagnetic Theory",      "PC",3,1,0,4.0,false),
            sub("EEE",3,"EE8381","EML", "Electrical Machines Lab I",   "PC",0,0,3,1.5,true),
            sub("EEE",3,"EE8383","DCL", "Digital Circuits Lab",        "PC",0,0,3,1.5,true)
        ));
        // MECH Semester 3
        seedList(List.of(
            sub("MECH",3,"MA8351","DM",  "Discrete Mathematics",       "BS",3,1,0,4.0,false),
            sub("MECH",3,"ME8391","EMM", "Engineering Materials",      "PC",3,0,0,3.0,false),
            sub("MECH",3,"ME8392","FMM", "Fluid Mechanics & Machinery","PC",3,1,0,4.0,false),
            sub("MECH",3,"ME8393","SOM", "Strength of Materials",      "PC",3,1,0,4.0,false),
            sub("MECH",3,"ME8381","FML", "Fluid Mechanics Lab",        "PC",0,0,3,1.5,true),
            sub("MECH",3,"ME8383","MTL", "Materials Testing Lab",      "PC",0,0,3,1.5,true)
        ));
        // CIVIL Semester 3
        seedList(List.of(
            sub("CIVIL",3,"MA8353","TCA","Transforms & Complex Analysis","BS",3,1,0,4.0,false),
            sub("CIVIL",3,"CE8301","MOS","Mechanics of Solids",         "PC",3,1,0,4.0,false),
            sub("CIVIL",3,"CE8302","FM", "Fluid Mechanics",             "PC",3,1,0,4.0,false),
            sub("CIVIL",3,"CE8303","CM", "Construction Materials",      "PC",3,0,0,3.0,false),
            sub("CIVIL",3,"CE8381","MEL","Mechanics Lab",               "PC",0,0,3,1.5,true),
            sub("CIVIL",3,"CE8383","FML","Fluid Mechanics Lab",         "PC",0,0,3,1.5,true)
        ));

        System.out.println(
            "[CurriculumSeeder] Done. Total: " + repo.count());
    }

    private void seedList(List<CurriculumSubject> list) {
        for (CurriculumSubject cs : list) {
            if (!repo.existsByDepartmentAndSemesterAndSubjectCode(
                    cs.getDepartment(),
                    cs.getSemester(),
                    cs.getSubjectCode())) {
                repo.save(cs);
            }
        }
    }

    private CurriculumSubject sub(
            String dept, int sem, String code, String ac,
            String title, String type,
            int L, int T, int P, double cr, boolean lab) {
        CurriculumSubject s = new CurriculumSubject();
        s.setDepartment(dept);
        s.setSemester(sem);
        s.setSubjectCode(code);
        s.setAcronym(ac);
        s.setTitle(title);
        s.setSubjectType(type);
        s.setLectureHours(L);
        s.setTutorialHours(T);
        s.setPracticalHours(P);
        s.setCredits(cr);
        s.setIsLab(lab);
        return s;
    }
}
