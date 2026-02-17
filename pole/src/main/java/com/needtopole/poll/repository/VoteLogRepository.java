package com.needtopole.poll.repository;

import com.needtopole.poll.model.VoteLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface VoteLogRepository extends JpaRepository<VoteLog, UUID> {

    boolean existsByPollIdAndIpAddress(UUID pollId, String ipAddress);

    boolean existsByPollIdAndDeviceId(UUID pollId, String deviceId);
}
