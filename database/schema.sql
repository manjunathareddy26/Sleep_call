-- SleepCall Database Schema
CREATE DATABASE IF NOT EXISTS sleepcall;
USE sleepcall;

-- Users Table (Sleeper - Customer)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    name VARCHAR(100) NOT NULL,
    language ENUM('Telugu', 'Hindi', 'English') DEFAULT 'English',
    purpose ENUM('UPSC', 'Office', 'Gym', 'Night shift', 'Other') DEFAULT 'Other',
    place VARCHAR(100),
    otp VARCHAR(6),
    otp_expiry DATETIME,
    is_verified TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_phone (phone)
);

-- Call Bookings Table
CREATE TABLE call_bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    wake_up_time TIME NOT NULL,
    date DATE NOT NULL,
    call_duration INT DEFAULT 2, -- in minutes (2 or 5)
    call_style ENUM('Soft', 'Strict', 'Angry friend', 'Motivational coach') DEFAULT 'Soft',
    optional_message TEXT,
    repeat_calls INT DEFAULT 1, -- 1, 2, or 3 times
    number_of_calls INT DEFAULT 1, -- how many days (for weekly/monthly plans)
    booking_type VARCHAR(50) DEFAULT 'single', -- single, daily_plan, corporate
    status ENUM('Pending', 'Completed', 'Failed', 'Cancelled') DEFAULT 'Pending',
    caller_assigned_id INT,
    payment_id INT,
    is_paid TINYINT(1) DEFAULT 0,
    admin_approved TINYINT(1) DEFAULT 0,
    wakeup_confirmed TINYINT(1) DEFAULT 0,
    confirmation_status ENUM('Not confirmed', 'Woke up', 'Failed to wake up'),
    rating INT,
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_id (user_id),
    INDEX idx_date (date),
    INDEX idx_status (status),
    INDEX idx_booking_type (booking_type)
);

-- Payments Table
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    call_booking_id INT,
    amount DECIMAL(10, 2) NOT NULL,
    plan_name VARCHAR(100), -- '1 call', '7 calls', '30 calls', etc.
    payment_method ENUM('UPI', 'Razorpay', 'Card') DEFAULT 'Razorpay',
    razorpay_order_id VARCHAR(255),
    razorpay_payment_id VARCHAR(255),
    razorpay_signature VARCHAR(255),
    payment_status ENUM('Pending', 'Completed', 'Failed', 'Refunded') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (call_booking_id) REFERENCES call_bookings(id),
    INDEX idx_user_id (user_id),
    INDEX idx_payment_status (payment_status)
);

-- Subscriptions Table (Daily Plans)
CREATE TABLE subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    plan_type ENUM('7days', '30days') DEFAULT '7days',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    wake_up_time TIME NOT NULL,
    call_duration INT DEFAULT 2, -- in minutes (2 or 5)
    call_style ENUM('Soft', 'Strict', 'Angry friend', 'Motivational coach') DEFAULT 'Soft',
    optional_message TEXT,
    total_calls INT NOT NULL,
    completed_calls INT DEFAULT 0,
    status ENUM('Active', 'Paused', 'Completed', 'Cancelled') DEFAULT 'Active',
    amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date)
);

-- Callers Table (Admin or Human Callers)
CREATE TABLE callers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    is_admin TINYINT(1) DEFAULT 0,
    total_calls_made INT DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Call History/Logs
CREATE TABLE call_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    caller_id INT NOT NULL,
    call_start_time DATETIME,
    call_end_time DATETIME,
    call_duration INT, -- in seconds
    call_status ENUM('Initiated', 'In Progress', 'Completed', 'Failed', 'No Answer') DEFAULT 'Initiated',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES call_bookings(id),
    FOREIGN KEY (caller_id) REFERENCES callers(id),
    INDEX idx_booking_id (booking_id),
    INDEX idx_caller_id (caller_id),
    INDEX idx_call_start_time (call_start_time)
);

-- Wake-Up Tasks (Verification)
CREATE TABLE wakeup_tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    task_type ENUM('math', 'date') DEFAULT 'math',
    task_question TEXT NOT NULL,
    correct_answer VARCHAR(255) NOT NULL,
    user_response VARCHAR(255),
    is_correct TINYINT(1) DEFAULT NULL,
    status ENUM('Pending', 'Verified', 'Failed') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES call_bookings(id),
    INDEX idx_booking_id (booking_id),
    INDEX idx_status (status)
);

-- Admin Dashboard Statistics
CREATE TABLE dashboard_stats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE UNIQUE NOT NULL,
    total_calls_scheduled INT DEFAULT 0,
    total_calls_completed INT DEFAULT 0,
    total_calls_failed INT DEFAULT 0,
    total_revenue DECIMAL(15, 2) DEFAULT 0,
    total_users INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pricing Plans
CREATE TABLE pricing_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plan_name VARCHAR(100) NOT NULL,
    number_of_calls INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default pricing plans
INSERT INTO pricing_plans (plan_name, number_of_calls, price, description) VALUES
('1 Call', 1, 20, 'Single wake-up call'),
('7 Calls', 7, 120, 'Weekly wake-up calls'),
('30 Calls', 30, 400, 'Monthly wake-up calls'),
('Call Once', 1, 15, '2 min call - call once'),
('Call Until Answered', 1, 25, '5 min call - repeat until answered'),
('3 Calls', 1, 30, '5 min call - 3 attempts'),
('7 Days Discipline', 7, 120, '7 days daily wake-up'),
('30 Days Discipline', 30, 400, '30 days daily wake-up');

-- Corporate Plans
CREATE TABLE corporate_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    employee_count INT NOT NULL,
    call_frequency ENUM('daily', 'monthly', 'custom') DEFAULT 'daily',
    org_message TEXT,
    special_requirements TEXT,
    status ENUM('Pending', 'Approved', 'Rejected', 'Active', 'Inactive') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_contact_email (contact_email)
);
