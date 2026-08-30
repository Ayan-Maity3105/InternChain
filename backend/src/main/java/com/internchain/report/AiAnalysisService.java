package com.internchain.report;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.internchain.feedback.MentorFeedback;
import com.internchain.task.Task;
import com.internchain.task.TaskStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class AiAnalysisService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${gemini.api.key}")
    private String apiKey;

    @Value("${gemini.api.url}")
    private String apiUrl;

    public AiAnalysisService(RestTemplate restTemplate, ObjectMapper objectMapper) {
        this.restTemplate = restTemplate;
        this.objectMapper = objectMapper;
    }

    public AiAnalysisResult generateAnalysis(MentorFeedback feedback, List<Task> tasks) {
        String prompt = buildPrompt(feedback, tasks);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                ),
                "generationConfig", Map.of("responseMimeType", "application/json")
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);

        String fullUrl = apiUrl + "?key=" + apiKey;

        String rawResponse = restTemplate.postForObject(fullUrl, requestEntity, String.class);

        return parseGeminiResponse(rawResponse);
    }

    private String buildPrompt(MentorFeedback feedback, List<Task> tasks) {
        long completedTasks = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        double avgRating = tasks.stream()
                .filter(t -> t.getRating() != null)
                .mapToInt(Task::getRating)
                .average()
                .orElse(0.0);

        return """
            Based on the following mentor feedback scores (0-10 each) and task completion data,
            generate a JSON object with EXACTLY these keys and nothing else:
            readinessScore (integer 0-100), category (one of: EXCELLENT, GOOD, AVERAGE, NEEDS_IMPROVEMENT),
            strengths (array of short strings), improvements (array of short strings),
            summary (exactly 2 sentences).

            Mentor scores: technicalSkills=%d, taskQuality=%d, communication=%d, problemSolving=%d,
            punctuality=%d, teamCollaboration=%d, learningAttitude=%d
            Mentor comment: %s
            Tasks completed: %d out of %d, Average task rating: %.1f
            """.formatted(
                feedback.getTechnicalSkills(), feedback.getTaskQuality(), feedback.getCommunication(),
                feedback.getProblemSolving(), feedback.getPunctuality(), feedback.getTeamCollaboration(),
                feedback.getLearningAttitude(),
                feedback.getOverallComment() != null ? feedback.getOverallComment() : "None provided",
                completedTasks, tasks.size(), avgRating
        );
    }

    private AiAnalysisResult parseGeminiResponse(String rawResponse) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String innerJson = root
                    .path("candidates").get(0)
                    .path("content")
                    .path("parts").get(0)
                    .path("text")
                    .asText();

            return objectMapper.readValue(innerJson, AiAnalysisResult.class);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + e.getMessage(), e);
        }
    }
}