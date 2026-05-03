package com.edusphere.authservice.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.Map;

@Component
public class JwtUtil {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration:86400000}")
    private long jwtExpiration;

    private Key getSigningKey() {
        // Ensure key is at least 32 bytes for HS256
        byte[] keyBytes = jwtSecret.getBytes(
            java.nio.charset.StandardCharsets.UTF_8);
        // Pad if needed
        if (keyBytes.length < 32) {
            byte[] paddedKey = new byte[32];
            System.arraycopy(keyBytes, 0, paddedKey, 
                0, keyBytes.length);
            return Keys.hmacShaKeyFor(paddedKey);
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(String subject, Map<String, Object> claims) {
        try {
            return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(new Date(
                    System.currentTimeMillis() 
                        + jwtExpiration))
                .signWith(getSigningKey(),
                    SignatureAlgorithm.HS256)
                .compact();
        } catch (Exception e) {
            System.err.println("JWT GENERATION ERROR: " 
                + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException(
                "Token generation failed: " 
                    + e.getMessage());
        }
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
            .setSigningKey(getSigningKey())
            .build()
            .parseClaimsJws(token)
            .getBody();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {
        Object role = extractAllClaims(token).get("role");
        return role != null ? role.toString() : null;
    }

    public String extractName(String token) {
        Object name = extractAllClaims(token).get("name");
        return name != null ? name.toString() : null;
    }

    public String extractDepartment(String token) {
        Object dept = extractAllClaims(token)
            .get("department");
        return dept != null ? dept.toString() : "ALL";
    }

    public String extractAssignedYear(String token) {
        Object year = extractAllClaims(token)
            .get("assignedYear");
        return year != null ? year.toString() : "ALL";
    }

    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractAllClaims(token);
            return claims.getExpiration().after(new Date());
        } catch (Exception e) {
            return false;
        }
    }
}
