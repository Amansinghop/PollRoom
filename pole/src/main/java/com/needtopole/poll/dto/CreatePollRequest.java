package com.needtopole.poll.dto;

import lombok.Data;
import java.util.List;

@Data
public class CreatePollRequest {
    private String question;
    private List<String> options;
}
