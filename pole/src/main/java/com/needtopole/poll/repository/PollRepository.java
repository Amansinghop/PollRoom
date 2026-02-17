package com.needtopole.poll.repository;

import com.needtopole.poll.model.Poll;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PollRepository extends JpaRepository<Poll, UUID> {
}
