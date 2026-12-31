-- Create Fixora database

CREATE DATABASE IF NOT EXISTS fixora_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- Select the database

USE fixora_db;

-- Table 1: Users

CREATE TABLE IF NOT EXISTS users (

    user_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    phone VARCHAR(10) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role ENUM('CUSTOMER', 'PROVIDER', 'ADMIN') NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

);

-- Table 2: Addresses

CREATE TABLE IF NOT EXISTS addresses (

    address_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    user_id BIGINT NOT NULL,

    label VARCHAR(50) NOT NULL,

    address_line VARCHAR(255) NOT NULL,

    landmark VARCHAR(100),

    city VARCHAR(100) NOT NULL,

    state VARCHAR(100) NOT NULL,

    pincode VARCHAR(6) NOT NULL,

    is_default BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_addresses_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);
-- Table 3: Provider Profiles

CREATE TABLE IF NOT EXISTS provider_profiles (

    provider_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    user_id BIGINT NOT NULL UNIQUE,

    business_name VARCHAR(150) NOT NULL,

    experience_years INT NOT NULL,

    bio TEXT,

    city VARCHAR(100) NOT NULL,

    pincode VARCHAR(6) NOT NULL,

    document_url VARCHAR(500) NOT NULL,

    verification_status
        ENUM('PENDING', 'VERIFIED', 'REJECTED')
        NOT NULL DEFAULT 'PENDING',

    rejection_reason VARCHAR(255),

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_provider_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_provider_experience
        CHECK (experience_years BETWEEN 0 AND 70)
);
-- Table 4: Services

CREATE TABLE IF NOT EXISTS services (

    service_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    service_name VARCHAR(150) NOT NULL,

    category ENUM(
        'Home Cleaning',
        'Appliance Repair',
        'Plumbing',
        'Electrical',
        'Carpentry',
        'Painting'
    ) NOT NULL,

    description TEXT NOT NULL,

    base_price DECIMAL(10,2) NOT NULL,

    duration_minutes INT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT uq_service_name_category
        UNIQUE (service_name, category),

    CONSTRAINT chk_service_price
        CHECK (base_price > 0),

    CONSTRAINT chk_service_duration
        CHECK (duration_minutes BETWEEN 15 AND 720)

);
-- Table 5: Provider Services

CREATE TABLE IF NOT EXISTS provider_services (

    provider_service_id BIGINT
        PRIMARY KEY AUTO_INCREMENT,

    provider_id BIGINT NOT NULL,

    service_id BIGINT NOT NULL,

    price DECIMAL(10,2) NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_ps_provider
        FOREIGN KEY (provider_id)
        REFERENCES provider_profiles(provider_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_ps_service
        FOREIGN KEY (service_id)
        REFERENCES services(service_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_provider_service
        UNIQUE (provider_id, service_id),

    CONSTRAINT chk_provider_service_price
        CHECK (price > 0)

);
-- Table 6: Availability Slots

CREATE TABLE IF NOT EXISTS availability_slots (

    slot_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    provider_id BIGINT NOT NULL,

    start_time DATETIME NOT NULL,

    duration_minutes INT NOT NULL,

    is_blocked BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_slot_provider
        FOREIGN KEY (provider_id)
        REFERENCES provider_profiles(provider_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_provider_start_time
        UNIQUE (provider_id, start_time),

    CONSTRAINT chk_slot_duration
        CHECK (duration_minutes BETWEEN 15 AND 720)

);

-- Table 7: Bookings

CREATE TABLE IF NOT EXISTS bookings (

    booking_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    customer_id BIGINT NOT NULL,

    provider_service_id BIGINT NOT NULL,

    slot_id BIGINT NOT NULL,

    address_id BIGINT,

    service_name VARCHAR(150) NOT NULL,

    service_address TEXT NOT NULL,

    scheduled_at DATETIME NOT NULL,

    booking_amount DECIMAL(10,2) NOT NULL,

    commission_rate DECIMAL(5,2)
        NOT NULL DEFAULT 10.00,

    problem_description TEXT,

    problem_image_url VARCHAR(500),

    booking_status ENUM(
        'PENDING',
        'ACCEPTED',
        'REJECTED',
        'CONFIRMED',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'PENDING',

    cancelled_at DATETIME,

    completed_at DATETIME,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    reserved_slot_id BIGINT
        GENERATED ALWAYS AS (
            CASE
                WHEN booking_status IN (
                    'CANCELLED', 'REJECTED'
                )
                THEN NULL
                ELSE slot_id
            END
        ) STORED,

    CONSTRAINT fk_booking_customer
        FOREIGN KEY (customer_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_booking_provider_service
        FOREIGN KEY (provider_service_id)
        REFERENCES provider_services(provider_service_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_booking_slot
        FOREIGN KEY (slot_id)
        REFERENCES availability_slots(slot_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_booking_address
        FOREIGN KEY (address_id)
        REFERENCES addresses(address_id)
        ON DELETE SET NULL,

    CONSTRAINT uq_booking_reserved_slot
        UNIQUE (reserved_slot_id),

    CONSTRAINT chk_booking_amount
        CHECK (booking_amount > 0),

    CONSTRAINT chk_booking_commission
        CHECK (commission_rate BETWEEN 0 AND 100)

);

-- Table 8: Payments

CREATE TABLE IF NOT EXISTS payments (

    payment_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    booking_id BIGINT NOT NULL,

    gateway_order_id VARCHAR(100) 
        CHARACTER SET ascii COLLATE ascii_bin,

    gateway_payment_id VARCHAR(100)
        CHARACTER SET ascii COLLATE ascii_bin UNIQUE,

    amount DECIMAL(10,2) NOT NULL,

    currency CHAR(3) NOT NULL DEFAULT 'INR',

    payment_method VARCHAR(30),

    payment_status ENUM(
        'PENDING',
        'AUTHORIZED',
        'SUCCESS',
        'FAILED'
    ) NOT NULL DEFAULT 'PENDING',

    failure_reason VARCHAR(255),

    paid_at DATETIME,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    successful_booking_id BIGINT
        GENERATED ALWAYS AS (
            CASE
                WHEN payment_status = 'SUCCESS'
                THEN booking_id
                ELSE NULL
            END
        ) STORED,

    CONSTRAINT fk_payment_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_successful_booking_payment
        UNIQUE (successful_booking_id),

    CONSTRAINT chk_payment_amount
        CHECK (amount > 0)

);

-- Table 9: Refunds

CREATE TABLE IF NOT EXISTS refunds (

    refund_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    payment_id BIGINT NOT NULL,

    gateway_refund_id VARCHAR(100)
        CHARACTER SET ascii COLLATE ascii_bin UNIQUE,

    refund_amount DECIMAL(10,2) NOT NULL,

    reason VARCHAR(500) NOT NULL,

    refund_status ENUM(
        'PENDING',
        'PROCESSING',
        'SUCCESS',
        'FAILED'
    ) NOT NULL DEFAULT 'PENDING',

    failure_reason VARCHAR(255),

    refunded_at DATETIME,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    active_payment_id BIGINT
        GENERATED ALWAYS AS (
            CASE
                WHEN refund_status = 'FAILED'
                THEN NULL
                ELSE payment_id
            END
        ) STORED,

    CONSTRAINT fk_refund_payment
        FOREIGN KEY (payment_id)
        REFERENCES payments(payment_id)
        ON DELETE RESTRICT,

    CONSTRAINT uq_active_refund
        UNIQUE (active_payment_id),

    CONSTRAINT chk_refund_amount
        CHECK (refund_amount > 0)

);
-- Table 10: Payouts

CREATE TABLE IF NOT EXISTS payouts (

    payout_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    payment_id BIGINT NOT NULL UNIQUE,

    provider_id BIGINT NOT NULL,

    gateway_payout_id VARCHAR(100)
        CHARACTER SET ascii COLLATE ascii_bin UNIQUE,

    idempotency_key VARCHAR(64)
        CHARACTER SET ascii COLLATE ascii_bin UNIQUE,

    gross_amount DECIMAL(10,2) NOT NULL,

    commission_amount DECIMAL(10,2) NOT NULL,

    payout_amount DECIMAL(10,2)
        GENERATED ALWAYS AS (
            gross_amount - commission_amount
        ) STORED,

    payout_status ENUM(
        'PENDING',
        'PROCESSING',
        'PAID',
        'FAILED',
        'REVERSED'
    ) NOT NULL DEFAULT 'PENDING',

    failure_reason VARCHAR(255),

    paid_at DATETIME,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_payout_payment
        FOREIGN KEY (payment_id)
        REFERENCES payments(payment_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_payout_provider
        FOREIGN KEY (provider_id)
        REFERENCES provider_profiles(provider_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_payout_gross_amount
        CHECK (gross_amount > 0),

    CONSTRAINT chk_payout_commission
        CHECK (
            commission_amount >= 0
            AND commission_amount <= gross_amount
        )
);
-- Table 11: Reviews

CREATE TABLE IF NOT EXISTS reviews (

    review_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    booking_id BIGINT NOT NULL UNIQUE,

    rating TINYINT NOT NULL,

    feedback VARCHAR(500) NOT NULL,

    is_hidden BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_review_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_review_rating
        CHECK (rating BETWEEN 1 AND 5)
);
-- Table 12: Complaints

CREATE TABLE IF NOT EXISTS complaints (

    complaint_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    booking_id BIGINT NOT NULL,

    raised_by BIGINT NOT NULL,

    subject VARCHAR(150) NOT NULL,

    description TEXT NOT NULL,

    complaint_status ENUM(
        'OPEN',
        'RESOLVED'
    ) NOT NULL DEFAULT 'OPEN',

    resolution TEXT,

    resolved_by BIGINT,

    resolved_at DATETIME,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_complaint_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_complaint_raised_by
        FOREIGN KEY (raised_by)
        REFERENCES users(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_complaint_resolved_by
        FOREIGN KEY (resolved_by)
        REFERENCES users(user_id)
        ON DELETE RESTRICT
);
-- Table 13: Notifications

CREATE TABLE IF NOT EXISTS notifications (

    notification_id BIGINT PRIMARY KEY AUTO_INCREMENT,

    user_id BIGINT NOT NULL,

    booking_id BIGINT,

    notification_type ENUM(
        'ACCOUNT',
        'VERIFICATION',
        'BOOKING',
        'PAYMENT',
        'REFUND',
        'PAYOUT',
        'REVIEW',
        'COMPLAINT'
    ) NOT NULL,

    message VARCHAR(500) NOT NULL,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_notification_booking
        FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id)
        ON DELETE SET NULL,

    INDEX idx_notification_user_read (
        user_id,
        is_read,
        created_at
    )

);