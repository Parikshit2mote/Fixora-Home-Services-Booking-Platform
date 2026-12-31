-- Fixora | Day 3 | Sample records for an empty local MySQL 8 database
-- Run from a fresh MySQL Command Line Client session after 01_schema.sql.
-- Test accounts only. Do not import this file on a live server.
-- The data is fictitious. No external payment or notification is sent.
-- This file creates a helper procedure for this import and removes it afterwards.
-- Use an account with CREATE ROUTINE, EXECUTE and ALTER ROUTINE privileges.

USE fixora_db;

DELIMITER $$

CREATE PROCEDURE fixora_day3_seed_v1()
BEGIN
    DECLARE seed_time DATETIME DEFAULT CURRENT_TIMESTAMP;
    DECLARE seed_day DATE DEFAULT CURRENT_DATE;
    DECLARE day_number INT DEFAULT 1;
    DECLARE home_address VARCHAR(255) DEFAULT
        'B-402, Orchid Heights, Baner, Pune, Maharashtra, 411045';

    -- If an INSERT fails, undo the whole batch and report the original error.
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- Do not mix this demo with existing accounts or bookings.
    IF EXISTS (SELECT 1 FROM users)
       OR EXISTS (SELECT 1 FROM addresses)
       OR EXISTS (SELECT 1 FROM provider_profiles)
       OR EXISTS (SELECT 1 FROM services)
       OR EXISTS (SELECT 1 FROM provider_services)
       OR EXISTS (SELECT 1 FROM availability_slots)
       OR EXISTS (SELECT 1 FROM bookings)
       OR EXISTS (SELECT 1 FROM payments)
       OR EXISTS (SELECT 1 FROM refunds)
       OR EXISTS (SELECT 1 FROM payouts)
       OR EXISTS (SELECT 1 FROM reviews)
       OR EXISTS (SELECT 1 FROM complaints)
       OR EXISTS (SELECT 1 FROM notifications) THEN
        ROLLBACK;
        SELECT 'SKIPPED - existing data found. No rows changed.' AS import_result;
    ELSE
        -- 1. Users come first. The other tables refer to these IDs.
        -- Separate BCrypt hashes for each demo account. Never use these on a live server.
        INSERT INTO users
            (user_id, full_name, email, phone, role, password_hash, created_at)
        VALUES
        (1, 'Aarav Sharma', 'aarav@fixora.demo', '9899000001', 'CUSTOMER', '$2a$10$of5XTtVgJ4Spj7ppBBb0VuyL894Z5g3Hq1fR/9l5citMPnr6EO/xK', seed_day - INTERVAL 30 DAY),
        (2, 'Rohan Patil', 'rohan@fixora.demo', '9899000002', 'PROVIDER', '$2a$10$SnecMnxt3FUIavs9phOSNeeZapyzl0k6GQoNmECGSNrr0SK.HARES', seed_day - INTERVAL 30 DAY),
        (3, 'Ananya Rao', 'ananya@fixora.demo', '9899000003', 'ADMIN', '$2a$10$NcqxBvlGdL.4lW2n5Fp2UePzUvqsiHwB3CT5cuoe8ARdBkjOsxz4G', seed_day - INTERVAL 30 DAY),
        (4, 'Vijay Shah', 'vijay@fixora.demo', '9899000004', 'PROVIDER', '$2a$10$2tr2SesuSIio7ifVGbyReeKdJeTuW0GKzHFGJag1fPC1aCwOkUaQS', seed_day - INTERVAL 30 DAY),
        (5, 'Mira Desai', 'mira@fixora.demo', '9899000005', 'PROVIDER', '$2a$10$gq4RJkuH1hEv2suM10/N2empuyyXVStzsrZpOFN6pBIXOGDznLzJm', seed_day - INTERVAL 30 DAY);

        -- 2. Address 1 belongs to customer 1.
        INSERT INTO addresses
            (address_id, user_id, label, address_line, city, state, pincode, is_default, created_at)
        VALUES
            (1, 1, 'Home', 'B-402, Orchid Heights, Baner', 'Pune', 'Maharashtra',
             '411045', TRUE, seed_day - INTERVAL 25 DAY);

        -- 3. Profile IDs are different from login IDs. Document references are examples.
        INSERT INTO provider_profiles
            (provider_id, user_id, business_name, experience_years, bio, city,
             pincode, document_url, verification_status, created_at)
        VALUES
        (101, 2, 'Patil Home Care', 6, 'Home maintenance and installation in Baner.', 'Pune', '411045', 'demo/certificate-p1.png', 'VERIFIED', seed_day - INTERVAL 24 DAY),
        (102, 4, 'Vijay Repairs', 4, 'Appliances, electrical fittings and plumbing in Aundh.', 'Pune', '411007', 'demo/certificate-p2.png', 'VERIFIED', seed_day - INTERVAL 24 DAY),
        (103, 5, 'Mira Interiors', 5, 'Home painting and furniture repairs.', 'Pune', '411038', 'demo/certificate-p3.png', 'PENDING', seed_day - INTERVAL 24 DAY);

        -- 4. Admin catalog. Price is in INR and duration is in minutes.
        INSERT INTO services
            (service_id, service_name, category, base_price, duration_minutes, description, created_at)
        VALUES
        (1, 'Full home cleaning', 'Home Cleaning', 1499, 120, 'Dusting, floor care and kitchen surface cleaning.', seed_day - INTERVAL 23 DAY),
        (2, 'AC repair and service', 'Appliance Repair', 599, 60, 'Filter cleaning, cooling test and fault inspection.', seed_day - INTERVAL 23 DAY),
        (3, 'Tap and mixer repair', 'Plumbing', 249, 45, 'Leak inspection, adjustment and water flow check.', seed_day - INTERVAL 23 DAY),
        (4, 'Switch and socket repair', 'Electrical', 199, 30, 'Inspection and replacement of a faulty switch or socket.', seed_day - INTERVAL 23 DAY),
        (5, 'Furniture assembly', 'Carpentry', 499, 60, 'Assembly and fitting of a chair, table or shelf.', seed_day - INTERVAL 23 DAY),
        (6, 'Interior wall painting', 'Painting', 999, 120, 'Surface preparation and painting of one wall.', seed_day - INTERVAL 23 DAY),
        (7, 'Bathroom deep cleaning', 'Home Cleaning', 449, 60, 'Cleaning of tiles, basin and fittings.', seed_day - INTERVAL 23 DAY),
        (8, 'Washing machine repair', 'Appliance Repair', 399, 60, 'Inspection of wash cycle, inlet and drainage.', seed_day - INTERVAL 23 DAY),
        (9, 'Drain unclogging', 'Plumbing', 349, 45, 'Removal of minor kitchen or bathroom blockages.', seed_day - INTERVAL 23 DAY),
        (10, 'Ceiling fan installation', 'Electrical', 349, 45, 'Mounting, connecting and testing one fan.', seed_day - INTERVAL 23 DAY),
        (11, 'Door repair', 'Carpentry', 299, 45, 'Hinge adjustment and alignment check.', seed_day - INTERVAL 23 DAY),
        (12, 'Paint touch-up', 'Painting', 399, 60, 'Small patch repairs and repainting.', seed_day - INTERVAL 23 DAY);

        -- 5. Each row is a provider's offer. Compare AC service prices for providers 101 and 102.
        INSERT INTO provider_services
            (provider_service_id, provider_id, service_id, price, created_at)
        VALUES
        (1, 101, 1, 1499, seed_day - INTERVAL 22 DAY),
        (2, 101, 2, 599, seed_day - INTERVAL 22 DAY),
        (3, 102, 2, 699, seed_day - INTERVAL 22 DAY),
        (4, 101, 3, 249, seed_day - INTERVAL 22 DAY),
        (5, 102, 3, 349, seed_day - INTERVAL 22 DAY),
        (6, 101, 4, 199, seed_day - INTERVAL 22 DAY),
        (7, 102, 4, 299, seed_day - INTERVAL 22 DAY),
        (8, 101, 5, 499, seed_day - INTERVAL 22 DAY),
        (9, 101, 6, 999, seed_day - INTERVAL 22 DAY),
        (10, 101, 7, 449, seed_day - INTERVAL 22 DAY),
        (11, 101, 8, 399, seed_day - INTERVAL 22 DAY),
        (12, 102, 8, 499, seed_day - INTERVAL 22 DAY),
        (13, 101, 9, 349, seed_day - INTERVAL 22 DAY),
        (14, 102, 9, 449, seed_day - INTERVAL 22 DAY),
        (15, 101, 10, 349, seed_day - INTERVAL 22 DAY),
        (16, 102, 10, 449, seed_day - INTERVAL 22 DAY),
        (17, 101, 11, 299, seed_day - INTERVAL 22 DAY),
        (18, 101, 12, 399, seed_day - INTERVAL 22 DAY);

        -- 6. Four slots per provider per day for the next week.
        -- Provider 101 gets IDs 11 through 14 tomorrow. Provider 102 gets 111 through 114.
        WHILE day_number <= 7 DO
            INSERT INTO availability_slots
                (slot_id, provider_id, start_time, duration_minutes, created_at)
            VALUES
        (1 + day_number * 10, 101, TIMESTAMP(seed_day + INTERVAL day_number DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (2 + day_number * 10, 101, TIMESTAMP(seed_day + INTERVAL day_number DAY, '12:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (3 + day_number * 10, 101, TIMESTAMP(seed_day + INTERVAL day_number DAY, '15:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (4 + day_number * 10, 101, TIMESTAMP(seed_day + INTERVAL day_number DAY, '18:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (101 + day_number * 10, 102, TIMESTAMP(seed_day + INTERVAL day_number DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (102 + day_number * 10, 102, TIMESTAMP(seed_day + INTERVAL day_number DAY, '12:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (103 + day_number * 10, 102, TIMESTAMP(seed_day + INTERVAL day_number DAY, '15:00:00'), 120, seed_day - INTERVAL 14 DAY),
        (104 + day_number * 10, 102, TIMESTAMP(seed_day + INTERVAL day_number DAY, '18:00:00'), 120, seed_day - INTERVAL 14 DAY);

            SET day_number = day_number + 1;
        END WHILE;

        -- Five additional slots for existing appointments.
        INSERT INTO availability_slots
            (slot_id, provider_id, start_time, duration_minutes, created_at)
        VALUES
            (201, 102, TIMESTAMP(seed_day - INTERVAL 7 DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
            (202, 101, TIMESTAMP(seed_day - INTERVAL 6 DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
            (203, 101, TIMESTAMP(seed_day - INTERVAL 5 DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
            (204, 101, TIMESTAMP(seed_day - INTERVAL 4 DAY, '09:00:00'), 120, seed_day - INTERVAL 14 DAY),
            (205, 101, seed_time - INTERVAL 10 MINUTE, 120, seed_day - INTERVAL 14 DAY);

        -- 7. Snapshot the address, service name, time and agreed price.
        -- MySQL fills reserved_slot_id automatically.
        INSERT INTO bookings
            (booking_id, customer_id, provider_service_id, slot_id, address_id,
             service_name, service_address, scheduled_at, booking_amount, problem_description,
             booking_status, cancelled_at, completed_at, created_at)
        VALUES
        (1008, 1, 1, 11, 1, 'Full home cleaning', home_address, TIMESTAMP(seed_day + INTERVAL 1 DAY, '09:00:00'), 1499, 'Please call on arrival.', 'PENDING', NULL, NULL, seed_day - INTERVAL 10 DAY),
        (1007, 1, 2, 12, 1, 'AC repair and service', home_address, TIMESTAMP(seed_day + INTERVAL 1 DAY, '12:00:00'), 599, 'Please call on arrival.', 'ACCEPTED', NULL, NULL, seed_day - INTERVAL 10 DAY),
        (1006, 1, 4, 13, 1, 'Tap and mixer repair', home_address, TIMESTAMP(seed_day + INTERVAL 1 DAY, '15:00:00'), 249, 'Please call on arrival.', 'CONFIRMED', NULL, NULL, seed_day - INTERVAL 10 DAY),
        (1005, 1, 6, 205, 1, 'Switch and socket repair', home_address, seed_time - INTERVAL 10 MINUTE, 199, 'Please call on arrival.', 'IN_PROGRESS', NULL, NULL, seed_day - INTERVAL 10 DAY),
        (1004, 1, 8, 204, 1, 'Furniture assembly', home_address, TIMESTAMP(seed_day - INTERVAL 4 DAY, '09:00:00'), 499, 'Please call on arrival.', 'COMPLETED', NULL, TIMESTAMP(seed_day - INTERVAL 4 DAY, '09:00:00') + INTERVAL 60 MINUTE, seed_day - INTERVAL 10 DAY),
        (1003, 1, 9, 203, 1, 'Interior wall painting', home_address, TIMESTAMP(seed_day - INTERVAL 5 DAY, '09:00:00'), 999, 'Please call on arrival.', 'COMPLETED', NULL, TIMESTAMP(seed_day - INTERVAL 5 DAY, '09:00:00') + INTERVAL 120 MINUTE, seed_day - INTERVAL 10 DAY),
        (1002, 1, 10, 202, 1, 'Bathroom deep cleaning', home_address, TIMESTAMP(seed_day - INTERVAL 6 DAY, '09:00:00'), 449, 'Please call on arrival.', 'CANCELLED', seed_day - INTERVAL 8 DAY, NULL, seed_day - INTERVAL 10 DAY),
        (1001, 1, 12, 201, 1, 'Washing machine repair', home_address, TIMESTAMP(seed_day - INTERVAL 7 DAY, '09:00:00'), 499, 'Please call on arrival.', 'COMPLETED', NULL, TIMESTAMP(seed_day - INTERVAL 7 DAY, '09:00:00') + INTERVAL 60 MINUTE, seed_day - INTERVAL 10 DAY);

        -- 8. Six captured payments and one failed attempt.
        -- These IDs are fictional and cannot be submitted to a payment gateway.
        INSERT INTO payments
            (payment_id, booking_id, gateway_order_id, gateway_payment_id, amount,
             payment_method, payment_status, failure_reason, paid_at, created_at)
        VALUES
        (2001, 1001, 'demo_order_1001', 'demo_pay_1001', 499, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2002, 1002, 'demo_order_1002', 'demo_pay_1002', 449, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2003, 1003, 'demo_order_1003', 'demo_pay_1003', 999, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2004, 1004, 'demo_order_1004', 'demo_pay_1004', 499, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2005, 1005, 'demo_order_1005', 'demo_pay_1005', 199, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2006, 1006, 'demo_order_1006', 'demo_pay_1006', 249, 'UPI', 'SUCCESS', NULL, seed_day - INTERVAL 9 DAY, seed_day - INTERVAL 9 DAY),
        (2007, 1007, 'demo_order_1007', 'demo_pay_1007', 599, 'UPI', 'FAILED', 'Demo payment declined', NULL, seed_day - INTERVAL 9 DAY);

        -- 9. Extra practice case. The customer cancelled booking 1002 before work.
        INSERT INTO refunds
            (refund_id, payment_id, refund_amount, reason, refund_status, created_at)
        VALUES
            (3001, 2002, 449.00, 'Travel plans changed', 'PENDING', seed_day - INTERVAL 2 DAY);

        -- 10. Use the commission saved on each completed booking.
        -- MySQL computes payout_amount as gross_amount minus commission_amount.
        INSERT INTO payouts
            (payout_id, payment_id, provider_id, gross_amount, commission_amount,
             payout_status, gateway_payout_id, idempotency_key, paid_at, created_at)
        SELECT
            b.booking_id + 3000, p.payment_id, ps.provider_id, b.booking_amount,
            ROUND(b.booking_amount * b.commission_rate / 100, 2),
            IF(b.booking_id = 1004, 'PENDING', 'PAID'),
            IF(b.booking_id = 1004, NULL, CONCAT('demo_out_', b.booking_id)),
            IF(b.booking_id = 1004, NULL, CONCAT('demo_transfer_', b.booking_id)),
            IF(b.booking_id = 1004, NULL, b.completed_at + INTERVAL 1 HOUR),
            b.completed_at
        FROM bookings b
        JOIN payments p ON p.booking_id = b.booking_id
        JOIN provider_services ps ON ps.provider_service_id = b.provider_service_id
        WHERE b.booking_status = 'COMPLETED' AND p.payment_status = 'SUCCESS';

        -- 11. Booking 1004 is left open for a new review.
        INSERT INTO reviews (review_id, booking_id, rating, feedback, created_at)
        VALUES
            (1, 1003, 5, 'Neat finish and on time.', seed_day - INTERVAL 4 DAY),
            (2, 1001, 4, 'Explained the issue clearly.', seed_day - INTERVAL 6 DAY);

        -- 12. The admin can investigate this open complaint.
        INSERT INTO complaints
            (complaint_id, booking_id, raised_by, subject, description, created_at)
        VALUES
            (1, 1002, 1, 'Refund question', 'When will my refund be processed?', seed_day - INTERVAL 1 DAY);

        -- 13. A notification can also be independent of a booking.
        INSERT INTO notifications
            (notification_id, user_id, booking_id, notification_type, message)
        VALUES
            (1, 1, 1007, 'PAYMENT', 'AC repair payment failed. Please try again.'),
            (2, 2, 1008, 'BOOKING', 'New cleaning request'),
            (3, 3, NULL, 'VERIFICATION', 'Mira Interiors is waiting for verification.');

        COMMIT;
        SELECT 'LOADED - sample data saved in all 13 tables.' AS import_result;
    END IF;
END$$

DELIMITER ;

CALL fixora_day3_seed_v1();
DROP PROCEDURE fixora_day3_seed_v1;

