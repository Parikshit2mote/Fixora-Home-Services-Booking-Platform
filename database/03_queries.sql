-- Fixora | Day 3 | Read-only checks and JOIN practice
-- Run after 02_sample_data.sql. Expected counts apply to the fresh demo only.
-- Boolean flags use 1 for true and 0 for false.
USE fixora_db;

-- 1. Each table should match its sample count. The combined total is 125.
SELECT 'users' AS table_name, COUNT(*) AS actual_rows, 5 AS expected_rows FROM users
UNION ALL SELECT 'addresses', COUNT(*), 1 FROM addresses
UNION ALL SELECT 'provider_profiles', COUNT(*), 3 FROM provider_profiles
UNION ALL SELECT 'services', COUNT(*), 12 FROM services
UNION ALL SELECT 'provider_services', COUNT(*), 18 FROM provider_services
UNION ALL SELECT 'availability_slots', COUNT(*), 61 FROM availability_slots
UNION ALL SELECT 'bookings', COUNT(*), 8 FROM bookings
UNION ALL SELECT 'payments', COUNT(*), 7 FROM payments
UNION ALL SELECT 'refunds', COUNT(*), 1 FROM refunds
UNION ALL SELECT 'payouts', COUNT(*), 3 FROM payouts
UNION ALL SELECT 'reviews', COUNT(*), 2 FROM reviews
UNION ALL SELECT 'complaints', COUNT(*), 1 FROM complaints
UNION ALL SELECT 'notifications', COUNT(*), 3 FROM notifications;

-- 2. Read these columns without exposing login hashes.
SELECT user_id, full_name, role FROM users ORDER BY user_id;

-- 3. JOIN follows a foreign key. Rohan charges 599 and Vijay charges 699 for AC service.
SELECT s.service_name, u.full_name AS provider, ps.price
FROM services s
JOIN provider_services ps ON ps.service_id = s.service_id
JOIN provider_profiles pp ON pp.provider_id = ps.provider_id
JOIN users u ON u.user_id = pp.user_id
WHERE s.service_id = 2
  AND s.is_active = 1
  AND ps.is_active = 1
  AND pp.verification_status = 'VERIFIED'
  AND u.is_active = 1
ORDER BY ps.price;

-- 4. The two user aliases let us read both names from the same users table.
SELECT b.booking_id, c.full_name AS customer, p.full_name AS provider,
       b.service_name, b.booking_amount, b.booking_status
FROM bookings b
JOIN users c ON c.user_id = b.customer_id
JOIN provider_services ps ON ps.provider_service_id = b.provider_service_id
JOIN provider_profiles pp ON pp.provider_id = ps.provider_id
JOIN users p ON p.user_id = pp.user_id
ORDER BY b.booking_id DESC;

-- 5. LEFT JOIN keeps booking 1008 even though it has no payments.
-- Booking 1007 is ACCEPTED with a failed payment. It can be retried.
-- Booking 1002 has a successful payment and a pending refund of INR 449.
SELECT b.booking_id, b.booking_status, p.payment_status, p.amount,
       r.refund_status, r.refund_amount
FROM bookings b
LEFT JOIN payments p ON p.booking_id = b.booking_id
LEFT JOIN refunds r ON r.payment_id = p.payment_id
ORDER BY b.booking_id DESC, p.payment_id;

-- 6. Only completed bookings have a payout. Booking 1004 earns the provider INR 449.10.
SELECT p.booking_id, po.gross_amount, po.commission_amount,
       po.payout_amount, po.payout_status
FROM payouts po
JOIN payments p ON p.payment_id = po.payment_id
ORDER BY p.booking_id;

-- 7. Open slots for Rohan's two-hour cleaning service.
-- Initially this lists tomorrow at 18:00 first. Results change as time passes.
-- Number the available appointments in time order and show the first five.
SELECT ranked.slot_id, ranked.start_time, ranked.duration_minutes
FROM (
    SELECT a.slot_id, a.start_time, a.duration_minutes,
           ROW_NUMBER() OVER (ORDER BY a.start_time, a.slot_id) AS slot_rank
    FROM availability_slots a
    JOIN provider_services ps ON ps.provider_id = a.provider_id
    JOIN services s ON s.service_id = ps.service_id
    JOIN provider_profiles pp ON pp.provider_id = ps.provider_id
    JOIN users u ON u.user_id = pp.user_id
    WHERE ps.provider_id = 101 AND s.service_id = 1
      AND s.is_active = 1 AND ps.is_active = 1 AND u.is_active = 1
      AND pp.verification_status = 'VERIFIED'
      AND a.start_time > CURRENT_TIMESTAMP AND a.is_blocked = 0
      AND a.duration_minutes >= s.duration_minutes
      AND NOT EXISTS (
          SELECT 1 FROM bookings b WHERE b.reserved_slot_id = a.slot_id
      )
) AS ranked
WHERE ranked.slot_rank <= 5
ORDER BY ranked.slot_rank;

-- 8. COUNT and AVG summarise the visible reviews for each provider.
SELECT pp.business_name, COUNT(*) AS review_count, ROUND(AVG(r.rating), 2) AS average_rating
FROM reviews r
JOIN bookings b ON b.booking_id = r.booking_id
JOIN provider_services ps ON ps.provider_service_id = b.provider_service_id
JOIN provider_profiles pp ON pp.provider_id = ps.provider_id
WHERE r.is_hidden = 0
GROUP BY pp.provider_id, pp.business_name
ORDER BY pp.provider_id;

-- 9. The admin should see one open complaint for booking 1002.
SELECT c.booking_id, u.full_name, c.subject, c.complaint_status
FROM complaints c JOIN users u ON u.user_id = c.raised_by
WHERE c.complaint_status = 'OPEN';

-- 10. Include users with zero unread messages by putting the read filter in ON.
SELECT u.full_name, COUNT(n.notification_id) AS unread_count
FROM users u
LEFT JOIN notifications n ON n.user_id = u.user_id AND n.is_read = 0
GROUP BY u.user_id, u.full_name ORDER BY u.user_id;

-- 11. Sanity check. Zero rows means the selected addresses and providers match.
SELECT b.booking_id AS mismatched_booking
FROM bookings b
JOIN provider_services ps ON ps.provider_service_id = b.provider_service_id
JOIN availability_slots a ON a.slot_id = b.slot_id
LEFT JOIN addresses ad ON ad.address_id = b.address_id
WHERE ps.provider_id <> a.provider_id OR b.customer_id <> ad.user_id;

-- 12. Also expect zero rows. A refund and a payout must not both be active.
SELECT p.booking_id AS conflicting_transfer
FROM payments p
JOIN refunds r ON r.payment_id = p.payment_id
JOIN payouts po ON po.payment_id = p.payment_id
WHERE r.refund_status <> 'FAILED' AND po.payout_status IN ('PENDING','PROCESSING','PAID');
