-- =====================================================
-- database/orders.sql — food ordering tables
-- =====================================================

-- One row per order
CREATE TABLE IF NOT EXISTS orders (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    phone         VARCHAR(10)  NOT NULL,
    address       VARCHAR(255) NOT NULL,
    note          VARCHAR(300) NOT NULL DEFAULT '',
    total         DECIMAL(10,2) NOT NULL,
    status        ENUM('placed','accepted','preparing','ready','out_for_delivery','delivered','cancelled')
                  NOT NULL DEFAULT 'placed',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_orders_phone (phone),
    INDEX idx_orders_status (status)
);

-- The dishes inside each order (one order → many dishes)
CREATE TABLE IF NOT EXISTS order_items (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    order_id     INT NOT NULL,
    menu_item_id INT NULL,              -- which dish (kept even if the dish is deleted later)
    dish_name    VARCHAR(100) NOT NULL, -- name at the time of ordering
    price        DECIMAL(10,2) NOT NULL,-- price at the time of ordering
    quantity     INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
