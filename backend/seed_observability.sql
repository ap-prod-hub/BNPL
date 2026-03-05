-- Stage -> API mapping and observability metrics (health check data)
-- Run: sqlite3 insights.db < seed_observability.sql

INSERT OR IGNORE INTO stage_apis (stage, substage, api_name, display_order) VALUES
-- Landing / Basic Details
('LANDING_PAGE_VIEW', 'default', 'PAN Validation API', 1),
('LANDING_PAGE_VIEW', 'default', 'Screen', 2),
('BASIC_DETAILS_CAPTURED', 'default', 'PAN Validation API', 1),
('BASIC_DETAILS_CAPTURED', 'default', 'Screen', 2),
('BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 'PAN Validation API', 1),
('BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 'Screen', 2),
-- Bureau
('BUREAU', 'IN_PROGRESS', 'Bureau Check API', 1),
('BUREAU', 'IN_PROGRESS', 'Screen', 2),
('BUREAU', 'OTP_REQUIRED', 'OTP Send API', 1),
('BUREAU', 'OTP_REQUIRED', 'Screen', 2),
-- BRE
('BRE', 'REQUESTED', 'BRE Request API', 1),
('BRE', 'REQUESTED', 'Screen', 2),
('BRE', 'COMPLETED', 'BRE Response API', 1),
('BRE', 'COMPLETED', 'Screen', 2),
-- SELFIE
('SELFIE', 'REQUIRED', 'Screen', 1),
('SELFIE', 'CAPTURED', 'Selfie Upload API', 1),
('SELFIE', 'CAPTURED', 'Liveliness Check API', 2),
('SELFIE', 'CAPTURED', 'Screen', 3),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Liveliness Check API', 1),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Screen', 2),
-- KYC
('KYC_VALIDATION', 'SUCCESS', 'KYC Initiate API', 1),
('KYC_VALIDATION', 'SUCCESS', 'Screen', 2),
-- LENDER_BRE
('LENDER_BRE', 'APPROVE_SUCCESS', 'Lender BRE API', 1),
('LENDER_BRE', 'APPROVE_SUCCESS', 'Screen', 2);

-- Sample observability metrics (MTD window)
INSERT OR REPLACE INTO api_observability (stage, substage, api_name, window_type, p99_ms, p95_ms, avg_response_ms, avg_screen_time_ms, sample_count) VALUES
('LANDING_PAGE_VIEW', 'default', 'PAN Validation API', 'mtd', 420, 280, 185, NULL, 15420),
('LANDING_PAGE_VIEW', 'default', 'Screen', 'mtd', NULL, NULL, NULL, 3200, 15420),
('BASIC_DETAILS_CAPTURED', 'default', 'PAN Validation API', 'mtd', 380, 250, 165, NULL, 14200),
('BASIC_DETAILS_CAPTURED', 'default', 'Screen', 'mtd', NULL, NULL, NULL, 4500, 14200),
('BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 'PAN Validation API', 'mtd', 290, 195, 120, NULL, 8900),
('BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 'Screen', 'mtd', NULL, NULL, NULL, 2800, 8900),
('BUREAU', 'IN_PROGRESS', 'Bureau Check API', 'mtd', 1850, 1200, 680, NULL, 11200),
('BUREAU', 'IN_PROGRESS', 'Screen', 'mtd', NULL, NULL, NULL, 8200, 11200),
('BRE', 'REQUESTED', 'BRE Request API', 'mtd', 2100, 1450, 820, NULL, 9800),
('BRE', 'REQUESTED', 'Screen', 'mtd', NULL, NULL, NULL, 5200, 9800),
('BRE', 'COMPLETED', 'BRE Response API', 'mtd', 950, 620, 380, NULL, 9200),
('BRE', 'COMPLETED', 'Screen', 'mtd', NULL, NULL, NULL, 4100, 9200),
('SELFIE', 'CAPTURED', 'Selfie Upload API', 'mtd', 1850, 1150, 720, NULL, 8500),
('SELFIE', 'CAPTURED', 'Liveliness Check API', 'mtd', 2100, 1380, 890, NULL, 8500),
('SELFIE', 'CAPTURED', 'Screen', 'mtd', NULL, NULL, NULL, 12500, 8500),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Liveliness Check API', 'mtd', 2450, 1620, 1050, NULL, 120),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Screen', 'mtd', NULL, NULL, NULL, 8200, 120),
('KYC_VALIDATION', 'SUCCESS', 'KYC Initiate API', 'mtd', 1200, 780, 450, NULL, 7200),
('KYC_VALIDATION', 'SUCCESS', 'Screen', 'mtd', NULL, NULL, NULL, 6500, 7200),
('LENDER_BRE', 'APPROVE_SUCCESS', 'Lender BRE API', 'mtd', 1650, 1080, 620, NULL, 6800),
('LENDER_BRE', 'APPROVE_SUCCESS', 'Screen', 'mtd', NULL, NULL, NULL, 5800, 6800);

-- Intraday metrics (same structure, sample values)
INSERT OR REPLACE INTO api_observability (stage, substage, api_name, window_type, p99_ms, p95_ms, avg_response_ms, avg_screen_time_ms, sample_count) VALUES
('LANDING_PAGE_VIEW', 'default', 'PAN Validation API', 'intraday', 395, 265, 172, NULL, 1240),
('LANDING_PAGE_VIEW', 'default', 'Screen', 'intraday', NULL, NULL, NULL, 3050, 1240),
('BASIC_DETAILS_CAPTURED', 'default', 'PAN Validation API', 'intraday', 355, 235, 158, NULL, 1180),
('BASIC_DETAILS_CAPTURED', 'default', 'Screen', 'intraday', NULL, NULL, NULL, 4320, 1180),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Liveliness Check API', 'intraday', 2380, 1550, 1020, NULL, 8),
('SELFIE', 'LivelinessFailure (unique numbers)', 'Screen', 'intraday', NULL, NULL, NULL, 7800, 8);
