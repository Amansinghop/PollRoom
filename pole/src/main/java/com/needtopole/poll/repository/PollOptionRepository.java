package com.needtopole.poll.repository;

import com.needtopole.poll.model.PollOption;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface PollOptionRepository extends JpaRepository<PollOption, UUID> {
}
