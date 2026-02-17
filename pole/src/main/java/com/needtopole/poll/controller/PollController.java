package com.needtopole.poll.controller;

import com.needtopole.poll.dto.CreatePollRequest;
import com.needtopole.poll.model.Poll;
import com.needtopole.poll.service.PollService;
import jakarta.servlet.http.HttpServletRequest;
import com.needtopole.poll.dto.VoteRequest;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/poll")
@RequiredArgsConstructor
@CrossOrigin("http://localhost:5173")

public class PollController {

    private final PollService pollService;

    @PostMapping
    public Poll create(@RequestBody CreatePollRequest request){
        return pollService.createPoll(request);
    }
    @PostMapping("/vote")
    public Poll vote(@RequestBody VoteRequest request, HttpServletRequest http){
        String ip = http.getRemoteAddr();
        return pollService.vote(request, ip);
    }


    @GetMapping("/{id}")
    public Poll get(@PathVariable UUID id){
        return pollService.getPoll(id);
    }
}
