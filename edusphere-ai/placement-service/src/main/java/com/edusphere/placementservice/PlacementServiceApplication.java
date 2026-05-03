package com.edusphere.placementservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@SpringBootApplication
@EnableMethodSecurity
public class PlacementServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(PlacementServiceApplication.class, args);
    }
}
