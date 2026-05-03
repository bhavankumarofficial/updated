package com.edusphere.placementservice.service;

import com.edusphere.placementservice.dto.PlacementCriteriaRequest;
import com.edusphere.placementservice.dto.ResumeRequest;
import com.edusphere.placementservice.model.PlacementCriteria;
import com.edusphere.placementservice.model.Resume;
import com.edusphere.placementservice.repository.PlacementCriteriaRepository;
import com.edusphere.placementservice.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlacementService {

    private final PlacementCriteriaRepository criteriaRepository;
    private final ResumeRepository resumeRepository;
    private final AtsScoringService atsScoringService;

    public PlacementCriteria saveCriteria(PlacementCriteriaRequest request) {
        PlacementCriteria criteria = new PlacementCriteria();
        criteria.setCompanyName(request.getCompanyName());
        criteria.setMinCGPA(request.getMinCGPA());
        criteria.setRequiredSkills(request.getRequiredSkills());
        criteria.setMinBacklogs(request.getMinBacklogs());
        criteria.setJobRole(request.getJobRole());
        criteria.setPackageAmount(request.getPackageAmount());
        criteria.setCreatedBy(request.getCreatedBy());
        return criteriaRepository.save(criteria);
    }

    public Resume uploadResume(ResumeRequest request) {
        Resume resume = new Resume();
        resume.setStudentId(request.getStudentId());
        resume.setStudentName(request.getStudentName());
        resume.setRollNo(request.getRollNo());
        resume.setDepartment(request.getDepartment());
        resume.setCgpa(request.getCgpa());
        resume.setSkills(request.getSkills());
        resume.setCertifications(request.getCertifications());
        resume.setExperience(request.getExperience());
        resume.setFilePath(request.getFilePath());
        resume.setBacklogs(request.getBacklogs());
        resume.setAtsScore(0.0);
        resume.setShortlisted(false);
        return resumeRepository.save(resume);
    }

    @Transactional
    public List<Resume> scoreAndShortlist(Long criteriaId) {
        PlacementCriteria criteria = criteriaRepository.findById(criteriaId)
                .orElseThrow(() -> new RuntimeException("Criteria not found"));

        List<Resume> allResumes = resumeRepository.findAll();

        for (Resume resume : allResumes) {
            double score = atsScoringService.scoreResume(resume, criteria);
            resume.setAtsScore(score);
            resume.setShortlisted(score >= 60.0);
        }

        return resumeRepository.saveAll(allResumes);
    }

    public List<Resume> getShortlistedStudents(Long criteriaId) {
        // According to current design, this fetches all currently shortlisted resumes.
        // A more advanced system would track shortlisting per criteria.
        return resumeRepository.findByShortlistedTrue();
    }

    public List<Resume> getRankedList(Long criteriaId) {
        // A more advanced system would fetch points relative to the specific criteria.
        // Here we just sort the globally shortlisted by ATS score descending.
        List<Resume> allResumes = resumeRepository.findAll();
        allResumes.sort(Comparator.comparing(Resume::getAtsScore, Comparator.nullsFirst(Comparator.naturalOrder())).reversed());
        return allResumes;
    }
}
