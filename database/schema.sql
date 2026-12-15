-- =====================================================
-- database/schema.sql — Spice Garden database and its 3 tables
-- =====================================================
CREATE DATABASE IF NOT EXISTS spice_garden
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE spice_garden;

-- ---------- Table 1: categories (Food, Desserts, Drinks) ----------
CREATE TABLE IF NOT EXISTS categories (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE,   -- shown on the website, e.g. "Desserts"
    slug        VARCHAR(50) NOT NULL UNIQUE,   -- used in URLs, e.g. "dessert"
    sort_order  INT NOT NULL DEFAULT 0         -- which category comes first
);

-- ---------- Table 2: menu_items (each dish) ----------
CREATE TABLE IF NOT EXISTS menu_items (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    category_id   INT NOT NULL,                -- links to categories.id
    name          VARCHAR(100) NOT NULL UNIQUE,
    description   VARCHAR(255) NOT NULL,
    price         INT UNSIGNED NOT NULL,       -- in rupees
    image         VARCHAR(500) NOT NULL,
    is_available  TINYINT(1) NOT NULL DEFAULT 1,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_menu_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT                     -- can't delete a category that still has dishes
);

-- ---------- Table 3: reservations (table bookings) ----------
CREATE TABLE IF NOT EXISTS reservations (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    full_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(100) NOT NULL,
    phone            CHAR(10) NOT NULL,
    booking_date     DATE NOT NULL,
    booking_time     TIME NOT NULL,
    guests           TINYINT UNSIGNED NOT NULL,
    special_request  VARCHAR(300) NOT NULL DEFAULT '',
    status           ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_booking_date (booking_date),     -- makes searching by date fast
    INDEX idx_phone (phone)                    -- makes status checks fast
);