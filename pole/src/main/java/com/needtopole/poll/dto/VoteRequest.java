package com.needtopole.poll.dto;

import lombok.Data;
import java.util.UUID;

@Data
public class VoteRequest {
    private UUID pollId;
    private UUID optionId;
    private String deviceId;
}
