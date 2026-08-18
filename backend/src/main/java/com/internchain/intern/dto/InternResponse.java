package com.internchain.intern.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class InternResponse {
    private Long id;
    private String name;
    private String email;
    private LocalDateTime createdAt;
}
