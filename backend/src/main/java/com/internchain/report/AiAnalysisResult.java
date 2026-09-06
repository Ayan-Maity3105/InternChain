package com.internchain.report;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AiAnalysisResult {
    private Integer readinessScore;
    private String category;
    private List<String> strengths;
    private List<String> improvements;
    private String summary;
}