package com.needtopole.poll.service;

import com.needtopole.poll.dto.CreatePollRequest;
import com.needtopole.poll.dto.VoteRequest;
import com.needtopole.poll.model.*;
import com.needtopole.poll.repository.PollOptionRepository;
import com.needtopole.poll.repository.PollRepository;
import com.needtopole.poll.repository.VoteLogRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PollService {

    private final PollRepository pollRepository;
    private final PollOptionRepository optionRepository;
    private final VoteLogRepository voteLogRepository;
    private final SimpMessagingTemplate messagingTemplate;



    public Poll createPoll(CreatePollRequest request) {

        Poll poll = new Poll();
        poll.setQuestion(request.getQuestion());

        List<PollOption> optionList = new ArrayList<>();

        for (String text : request.getOptions()) {
            PollOption opt = new PollOption();
            opt.setText(text);
            opt.setPoll(poll);
            optionList.add(opt);
        }

        poll.setOptions(optionList);

        return pollRepository.save(poll);
    }
    public Poll vote(VoteRequest request, String ip) {

        // anti-abuse check
        if (voteLogRepository.existsByPollIdAndIpAddress(request.getPollId(), ip)) {
            throw new RuntimeException("Already voted from this IP");
        }

        if (voteLogRepository.existsByPollIdAndDeviceId(request.getPollId(), request.getDeviceId())) {
            throw new RuntimeException("Already voted from this device");
        }

        PollOption option = optionRepository.findById(request.getOptionId())
                .orElseThrow();

        option.setVoteCount(option.getVoteCount() + 1);
        optionRepository.save(option);

        VoteLog log = new VoteLog();
        log.setPollId(request.getPollId());
        log.setIpAddress(ip);
        log.setDeviceId(request.getDeviceId());
        voteLogRepository.save(log);
        Poll updatedPoll = getPoll(request.getPollId());

// send real-time update
        messagingTemplate.convertAndSend(
                "/topic/poll/" + request.getPollId(),
                updatedPoll
        );

        return updatedPoll;



    }


    public Poll getPoll(UUID id){
        return pollRepository.findById(id).orElseThrow();
    }
}
