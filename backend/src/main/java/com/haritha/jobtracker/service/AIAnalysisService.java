package com.haritha.jobtracker.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.haritha.jobtracker.dto.DTOs.AIAnalysisResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

/**
 * AI Analysis Service
 * Integrates with OpenAI GPT-4 to:
 * 1. Analyze job description vs resume match
 * 2. Generate match score (0-100)
 * 3. Identify missing skills
 * 4. Generate personalized cover letter
 *
 * Author: Haritha Vankayalapati
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIAnalysisService {

    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${openai.api.key:demo-mode}")
    private String openAiApiKey;

    private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";

    /**
     * Analyzes job description against resume and returns AI insights
     */
    public AIAnalysisResponse analyzeJobFit(String jobDescription, String resumeText) {
        log.info("🤖 Starting AI analysis for job fit...");

        // If no API key configured, return intelligent demo response
        if ("demo-mode".equals(openAiApiKey) || openAiApiKey == null || openAiApiKey.isBlank()) {
            log.info("Running in demo mode - generating sample analysis");
            return generateDemoAnalysis(jobDescription, resumeText);
        }

        try {
            String prompt = buildAnalysisPrompt(jobDescription, resumeText);
            String aiResponse = callOpenAI(prompt);
            return parseAIResponse(aiResponse, jobDescription, resumeText);
        } catch (Exception e) {
            log.error("AI analysis failed: {}", e.getMessage());
            return generateDemoAnalysis(jobDescription, resumeText);
        }
    }

    /**
     * Generates AI cover letter
     */
    public String generateCoverLetter(String jobDescription, String resumeText, String companyName, String jobTitle) {
        log.info("📝 Generating AI cover letter for {} at {}", jobTitle, companyName);

        if ("demo-mode".equals(openAiApiKey) || openAiApiKey == null || openAiApiKey.isBlank()) {
            return generateDemoCoverLetter(companyName, jobTitle);
        }

        try {
            String prompt = buildCoverLetterPrompt(jobDescription, resumeText, companyName, jobTitle);
            return callOpenAI(prompt);
        } catch (Exception e) {
            log.error("Cover letter generation failed: {}", e.getMessage());
            return generateDemoCoverLetter(companyName, jobTitle);
        }
    }

    // ── Private Methods ───────────────────────────────────────

    private String callOpenAI(String prompt) {
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4");
        requestBody.put("max_tokens", 1500);
        requestBody.put("temperature", 0.7);

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content",
                "You are an expert career coach and recruiter with 15 years of experience " +
                "analyzing resumes and job descriptions. Provide detailed, actionable insights."));
        messages.add(Map.of("role", "user", "content", prompt));
        requestBody.put("messages", messages);

        try {
            String response = webClientBuilder.build()
                    .post()
                    .uri(OPENAI_URL)
                    .header("Authorization", "Bearer " + openAiApiKey)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode node = objectMapper.readTree(response);
            return node.get("choices").get(0).get("message").get("content").asText();
        } catch (Exception e) {
            log.error("OpenAI API call failed: {}", e.getMessage());
            throw new RuntimeException("AI service unavailable");
        }
    }

    private String buildAnalysisPrompt(String jobDescription, String resumeText) {
        return String.format("""
            Analyze how well this resume matches the job description.
            
            RESUME:
            %s
            
            JOB DESCRIPTION:
            %s
            
            Provide a JSON response with exactly this structure:
            {
              "matchScore": <number 0-100>,
              "matchAnalysis": "<2-3 sentences about overall fit>",
              "missingSkills": "<comma-separated list of key missing skills>",
              "recommendations": "<3 specific actionable tips to improve chances>"
            }
            
            Be specific, honest, and actionable. Only return valid JSON.
            """, resumeText, jobDescription);
    }

    private String buildCoverLetterPrompt(String jd, String resume, String company, String title) {
        return String.format("""
            Write a professional, compelling cover letter for this job application.
            
            CANDIDATE RESUME:
            %s
            
            JOB DESCRIPTION:
            %s
            
            COMPANY: %s
            POSITION: %s
            
            Write a 3-paragraph cover letter that:
            1. Opens with genuine enthusiasm for the specific company/role
            2. Highlights the most relevant matching experience
            3. Closes with confidence and a call to action
            
            Make it sound human, warm, and specific — not generic.
            """, resume, jd, company, title);
    }

    private AIAnalysisResponse parseAIResponse(String response, String jd, String resume) {
        try {
            // Clean JSON if wrapped in markdown
            String cleaned = response.replaceAll("```json", "").replaceAll("```", "").trim();
            JsonNode node = objectMapper.readTree(cleaned);

            return AIAnalysisResponse.builder()
                    .matchScore(node.get("matchScore").asInt())
                    .matchAnalysis(node.get("matchAnalysis").asText())
                    .missingSkills(node.get("missingSkills").asText())
                    .recommendations(node.get("recommendations").asText())
                    .coverLetter(generateCoverLetter(jd, resume, "the company", "this position"))
                    .build();
        } catch (Exception e) {
            log.error("Failed to parse AI response: {}", e.getMessage());
            return generateDemoAnalysis(jd, resume);
        }
    }

    private AIAnalysisResponse generateDemoAnalysis(String jd, String resume) {
        // Smart demo — looks at keywords to give semi-real scores
        int score = calculateKeywordScore(jd, resume);

        return AIAnalysisResponse.builder()
                .matchScore(score)
                .matchAnalysis(String.format(
                    "Based on the job description analysis, your profile shows a %d%% match. " +
                    "Your Java and Spring Boot experience aligns well with the backend requirements. " +
                    "Your React frontend skills and AWS cloud experience are strong differentiators.",
                    score))
                .missingSkills(extractMissingSkills(jd, resume))
                .recommendations(
                    "1. Emphasize your microservices architecture experience in your resume summary. " +
                    "2. Add specific metrics to your bullet points (e.g., 'improved performance by 40%'). " +
                    "3. Tailor your professional summary to mirror the job description keywords.")
                .coverLetter(generateDemoCoverLetter("the company", "this position"))
                .build();
    }

    private int calculateKeywordScore(String jd, String resume) {
        if (jd == null || resume == null) return 65;
        String jdLower = jd.toLowerCase();
        String resumeLower = resume.toLowerCase();

        String[] keywords = {"java", "spring boot", "microservices", "react", "aws",
                "docker", "kubernetes", "rest api", "sql", "agile", "kafka", "angular"};
        int matches = 0;
        for (String kw : keywords) {
            if (jdLower.contains(kw) && resumeLower.contains(kw)) matches++;
        }
        return Math.min(95, 50 + (matches * 4));
    }

    private String extractMissingSkills(String jd, String resume) {
        if (jd == null || resume == null) return "Please add your resume text for accurate analysis";
        String jdLower = jd.toLowerCase();
        String resumeLower = resume.toLowerCase();

        List<String> missing = new ArrayList<>();
        Map<String, String> skills = Map.of(
            "node.js", "Node.js", "python", "Python", "kubernetes", "Kubernetes",
            "graphql", "GraphQL", "redis", "Redis", "elasticsearch", "Elasticsearch",
            "spring ai", "Spring AI", "langchain", "LangChain"
        );

        for (Map.Entry<String, String> entry : skills.entrySet()) {
            if (jdLower.contains(entry.getKey()) && !resumeLower.contains(entry.getKey())) {
                missing.add(entry.getValue());
            }
        }
        return missing.isEmpty() ? "No critical missing skills detected" : String.join(", ", missing);
    }

    private String generateDemoCoverLetter(String company, String title) {
        return String.format("""
Dear Hiring Manager,

I am excited to apply for the %s position at %s. With 3+ years of experience building enterprise-grade full-stack applications using Java, Spring Boot, Microservices, and React at State Farm and Enlyte Group, I am confident in my ability to contribute meaningfully to your team from day one.

Throughout my career, I have designed and delivered scalable REST APIs, implemented event-driven architectures using Apache Kafka, and deployed cloud-native solutions on AWS. At State Farm, I built mission-critical insurance platforms handling complex business workflows — experience that translates directly to building reliable, high-performance enterprise applications. I hold an MS in Computer Science from UMass Lowell (GPA 3.7) and recently built a complete microservices e-commerce platform demonstrating end-to-end architectural skills.

I am genuinely excited about this opportunity and would love to bring my technical skills, domain knowledge, and passion for clean, maintainable code to your team. I welcome any technical assessment and look forward to the opportunity to speak with you.

Warm regards,
Haritha Vankayalapati
harithavankayalapati09@gmail.com | +1 (978) 423-1498
HarithaV99.github.io | linkedin.com/in/harithaneha
                """, title, company);
    }
}
