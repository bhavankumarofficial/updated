package com.edusphere.timetable_service.config;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DatabaseSchemaFixer {

    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    public void fixDatabaseSchema() {
        try (java.sql.Connection conn = jdbcTemplate.getDataSource().getConnection()) {
            log.info("🛠️ [CRITICAL] Running DIRECT JDBC database schema check...");
            
            try (java.sql.Statement stmt = conn.createStatement()) {
                // curriculum_subjects
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS status varchar(30) DEFAULT 'DRAFT'");
                stmt.execute("UPDATE curriculum_subjects SET status = 'DRAFT' WHERE status IS NULL");
                stmt.execute("ALTER TABLE curriculum_subjects ALTER COLUMN status SET NOT NULL");
                
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS hod_remarks TEXT");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS principal_remarks TEXT");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS published_at TIMESTAMP");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS submitted_by varchar(100)");
                stmt.execute("ALTER TABLE curriculum_subjects ADD COLUMN IF NOT EXISTS reviewed_by varchar(100)");

                // curriculum_notifications
                stmt.execute("CREATE TABLE IF NOT EXISTS curriculum_notifications (" +
                             "id BIGSERIAL PRIMARY KEY, " +
                             "recipient_role varchar(20) NOT NULL, " +
                             "recipient_dept varchar(10), " +
                             "recipient_email varchar(100), " +
                             "message varchar(500) NOT NULL, " +
                             "is_read boolean DEFAULT false NOT NULL, " +
                             "created_at timestamp NOT NULL, " +
                             "department varchar(10), " +
                             "semester integer, " +
                             "event_type varchar(30))");
                
                stmt.execute("ALTER TABLE curriculum_notifications ADD COLUMN IF NOT EXISTS event_type varchar(30)");
                
                log.info("✅ Direct JDBC schema check completed successfully.");
            }
        } catch (Exception e) {
            log.error("❌ CRITICAL: Direct JDBC schema check failed: {}", e.getMessage());
        }
    }
}
