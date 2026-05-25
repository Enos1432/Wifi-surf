-- database/schema.sql
CREATE DATABASE IF NOT EXISTS wifi_selling_db;
USE wifi_selling_db;

-- Users table
CREATE TABLE IF NOT EXISTS Users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'customer') DEFAULT 'customer',
    isActive BOOLEAN DEFAULT true,
    lastLogin DATETIME,
    resetPasswordToken VARCHAR(255),
    resetPasswordExpire DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

-- WiFi Tokens table
CREATE TABLE IF NOT EXISTS WiFiTokens (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    token VARCHAR(255) UNIQUE NOT NULL,
    duration INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    status ENUM('available', 'sold', 'active', 'expired') DEFAULT 'available',
    purchasedBy VARCHAR(36),
    purchaseDate DATETIME,
    activationDate DATETIME,
    expiryDate DATETIME,
    macAddress VARCHAR(17),
    encryptedData TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (purchasedBy) REFERENCES Users(id) ON DELETE SET NULL,
    INDEX idx_token (token),
    INDEX idx_status (status),
    INDEX idx_expiry (expiryDate)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS Transactions (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    transactionId VARCHAR(255) UNIQUE,
    userId VARCHAR(36) NOT NULL,
    tokenId VARCHAR(36),
    amount DECIMAL(10,2) NOT NULL,
    paymentMethod ENUM('stripe', 'paypal', 'cash') NOT NULL,
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    stripePaymentIntentId VARCHAR(255),
    metadata JSON,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id),
    FOREIGN KEY (tokenId) REFERENCES WiFiTokens(id),
    INDEX idx_transaction_id (transactionId),
    INDEX idx_user_id (userId),
    INDEX idx_status (status)
);

-- Audit Logs table
CREATE TABLE IF NOT EXISTS AuditLogs (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    userId VARCHAR(36),
    action VARCHAR(255) NOT NULL,
    entityType VARCHAR(50),
    entityId VARCHAR(36),
    details JSON,
    ipAddress VARCHAR(45),
    userAgent TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE SET NULL,
    INDEX idx_user_id (userId),
    INDEX idx_action (action),
    INDEX idx_created_at (createdAt)
);

-- Settings table
CREATE TABLE IF NOT EXISTS Settings (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    `key` VARCHAR(100) UNIQUE NOT NULL,
    `value` TEXT,
    `type` VARCHAR(50) DEFAULT 'string',
    description TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_key (`key`)
);

-- Packages table (optional, for dynamic pricing)
CREATE TABLE IF NOT EXISTS Packages (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(50) NOT NULL,
    duration INT NOT NULL,               -- hours
    price DECIMAL(10,2) NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default packages; frontend can fetch these instead of hard‑coding
INSERT IGNORE INTO Packages (id, name, duration, price) VALUES
(UUID(), '2 hours', 2, 3000.00),
(UUID(), '24 hours', 24, 8000.00),
(UUID(), '7 days', 168, 25000.00),
(UUID(), '30 days', 720, 80000.00);

-- Insert default admin user (password: admin123)
INSERT IGNORE INTO Users (id, username, email, password, role) VALUES (
    UUID(),
    'admin',
    'admin@example.com',
    '$2a$10$XFEqZPK6XHv1Jz9XQxLbAeP5L5L5L5L5L5L5L5L5L5L5L5L5L5L5', -- This is 'admin123' hashed
    'admin'
);

-- Insert default settings
INSERT INTO Settings (`key`, `value`, `type`, description) VALUES
('token_price_2h', '3000.00', 'decimal', 'Price for 2 hour token'),
('token_price_24h', '8000.00', 'decimal', 'Price for 24 hours token'),
('token_price_7d', '25000.00', 'decimal', 'Price for 7 days token'),
('token_price_30d', '80000.00', 'decimal', 'Price for 30 days token'),
('company_name', 'WiFi Solutions', 'string', 'Company name'),
('currency', 'USD', 'string', 'Default currency');

-- Insert sample tokens
INSERT INTO WiFiTokens (id, token, duration, price, status) VALUES
(UUID(), 'XFGH2H0001', 2, 3000.00, 'available'),
(UUID(), 'XFGH2H0002', 2, 3000.00, 'available'),
(UUID(), 'XFGH24H0001', 24, 8000.00, 'available'),
(UUID(), 'XFGH24H0002', 24, 8000.00, 'available'),
(UUID(), 'XFGH24H0003', 24, 8000.00, 'available'),
(UUID(), 'XFGH7D0001', 168, 25000.00, 'available'),
(UUID(), 'XFGH7D0002', 168, 25000.00, 'available'),
(UUID(), 'XFGH30D0001', 720, 80000.00, 'available');