package com.edusphere.attendance.service;

import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PeriodResolverService {

    public Optional<Integer> getCurrentPeriod() {
        LocalDateTime now = LocalDateTime.now();
        int hour = now.getHour();
        int minute = now.getMinute();
        double currentTime = hour + (minute / 60.0);

        int period = 0;
        if (currentTime >= 9 && currentTime < 10) period = 1;
        else if (currentTime >= 10 && currentTime < 11) period = 2;
        else if (currentTime >= 11 && currentTime < 12) period = 3;
        else if (currentTime >= 12 && currentTime < 13) period = 4;
        else if (currentTime >= 14 && currentTime < 15) period = 5;
        else if (currentTime >= 15 && currentTime < 16) period = 6;
        else if (currentTime >= 16 && currentTime < 17) period = 7;
        else if (currentTime >= 17 && currentTime < 18) period = 8;

        return period > 0 ? Optional.of(period) : Optional.empty();
    }
}
