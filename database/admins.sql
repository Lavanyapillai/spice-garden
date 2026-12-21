-- =====================================================
-- database/admins.sql — Table 4: admin accounts
-- =====================================================
USE spice_garden;

CREATE TABLE IF NOT EXISTS admins (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    username       VARCHAR(50) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,   -- never the real password
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);