package com.edusphere.timetable_service.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.List;
import java.nio.charset.StandardCharsets;

@Component
@lombok.extern.slf4j.Slf4j
public class JwtUtil {

    @Value("${jwt.secret:edusphere-super-secret-jwt-key-2024-very-long-and-secure}")
    private String secret;

    @jakarta.annotation.PostConstruct
    public void init() {
        log.info("🔐 [SECURITY] JWT Secret loaded. Length: {}", (secret != null ? secret.length() : 0));
    }

    private SecretKey getKey() {
        byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            byte[] paddedKey = new byte[32];
            System.arraycopy(keyBytes, 0, paddedKey, 0, keyBytes.length);
            return Keys.hmacShaKeyFor(paddedKey);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public Claims extractClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(getKey())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (Exception e) {
            log.error("❌ JWT Extraction Failed: {}", e.getMessage());
            throw e;
        }
    }

    public String extractRole(String token) {
        try {
            Claims claims = extractClaims(token);
            Object roleObj = claims.get("role");
            if (roleObj == null) roleObj = claims.get("roles");
            
            String role = "";
            if (roleObj instanceof List) {
                List<?> roles = (List<?>) roleObj;
                role = !roles.isEmpty() ? roles.get(0).toString() : "";
            } else if (roleObj != null) {
                role = roleObj.toString();
            }
            
            // Normalize: remove ROLE_ prefix if present
            if (role.startsWith("ROLE_")) {
                role = role.substring(5);
            }
            return role.toUpperCase();
        } catch (Exception e) {
            return "";
        }
    }

    public String extractDepartment(String token) {
        try {
            Claims claims = extractClaims(token);
            String dept = (String) claims.get("department");
            if (dept == null) dept = (String) claims.get("dept");
            if (dept == null) dept = (String) claims.get("deptName");
            if (dept == null) dept = (String) claims.get("departmentName");
            return dept != null ? dept : "";
        } catch (Exception e) {
            return "";
        }
    }

    public String extractName(String token) {
        try {
            Claims claims = extractClaims(token);
            String name = (String) claims.get("name");
            if (name == null) name = claims.getSubject();
            return name != null ? name : "Unknown";
        } catch (Exception e) {
            return "Unknown";
        }
    }

    public String extractEmail(String token) {
        try {
            return extractClaims(token).getSubject();
        } catch (Exception e) {
            return "";
        }
    }

    /** Extracts raw token string from "Authorization: Bearer ..." header */
    public static String extractTokenFromRequest(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
