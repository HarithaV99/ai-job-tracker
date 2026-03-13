package com.haritha.jobtracker.repository;

import com.haritha.jobtracker.model.JobApplication;
import com.haritha.jobtracker.model.JobApplication.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    List<JobApplication> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<JobApplication> findByUserIdAndStatus(Long userId, ApplicationStatus status);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, ApplicationStatus status);

    @Query("SELECT AVG(j.matchScore) FROM JobApplication j WHERE j.user.id = :userId AND j.matchScore IS NOT NULL")
    Double findAverageMatchScoreByUserId(Long userId);

    @Query("SELECT j FROM JobApplication j WHERE j.user.id = :userId AND j.companyName LIKE %:keyword% OR j.jobTitle LIKE %:keyword%")
    List<JobApplication> searchByKeyword(Long userId, String keyword);

    Optional<JobApplication> findByIdAndUserId(Long id, Long userId);
}
