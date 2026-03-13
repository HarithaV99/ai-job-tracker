package com.haritha.jobtracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * AI-Powered Job Application Tracker
 * Author: Haritha Vankayalapati
 *
 * A full-stack application to track job applications, analyze
 * JD-resume fit using OpenAI, and generate cover letters automatically.
 */
@SpringBootApplication
public class JobTrackerApplication {
    public static void main(String[] args) {
        SpringApplication.run(JobTrackerApplication.class, args);
    }
}
