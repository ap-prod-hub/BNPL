INSERT INTO funnel_stages (stage, substage, stage_order, substage_order) VALUES
('APPLICATION_LOADED', 'default', 1, 1),
('LANDING_PAGE_VIEW', 'default', 2, 1),
('BASIC_DETAILS_CAPTURED', 'default', 3, 1),

('BUREAU', 'default', 4, 1),
('BUREAU', 'IN_PROGRESS', 4, 2),
('BUREAU', 'ALTERNATE_MOBILE_NUMBER_REQUIRED', 4, 3),
('BUREAU', 'ADDITIONAL_DATA_REQUIRED', 4, 4),
('BUREAU', 'OTP_REQUIRED', 4, 5),
('BUREAU', 'REQUEST_FAILED', 4, 6),
('BUREAU', 'FAILED', 4, 7),

('BRE', 'default', 5, 1),
('BRE', 'REQUESTED', 5, 2),
('BRE', 'COMPLETED', 5, 3),
('BRE', 'REQUEST_FAILED', 5, 4),

('LENDER_PAN_VALIDATION', 'default', 6, 1),
('LENDER_PAN_VALIDATION', 'FAILED', 6, 2),

('SELFIE', 'default', 7, 1),
('SELFIE', 'REQUIRED', 7, 2),
('SELFIE', 'CAPTURED', 7, 3),
('SELFIE', 'RE_UPLOAD', 7, 4),

('KYC_VALIDATION', 'default', 8, 1),
('KYC_VALIDATION', 'SUCCESS', 8, 2),
('KYC_VALIDATION', 'INITIATE_KYC_VALIDATION_FAILED', 8, 3),

('KYC_PINCODE_SERVICEABILITY_CHECK', 'default', 9, 1),
('KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 9, 2),

('LENDER_RETAIL_DEDUPE', 'default', 10, 1),
('LENDER_RETAIL_DEDUPE', 'FAILED', 10, 2),

('LENDER_AADHAAR_PAN_LINK', 'default', 11, 1),
('LENDER_AADHAAR_PAN_LINK', 'FAILED', 11, 2),

('LENDER_NAME_SIMILARITY_CHECK', 'default', 12, 1),
('LENDER_NAME_SIMILARITY_CHECK', 'FAILED', 12, 2),

('LENDER_FACE_SIMILARITY_CHECK', 'default', 13, 1),
('LENDER_FACE_SIMILARITY_CHECK', 'FAILED', 13, 2),

('LENDER_BRE', 'default', 14, 1),
('LENDER_BRE', 'FAILURE', 14, 2),
('LENDER_BRE', 'APPROVE_SUCCESS', 14, 3),

('LENDER_PENNY_DROP', 'default', 15, 1),
('LENDER_PENNY_DROP', 'SUCCESS', 15, 2),

('MANDATE', 'default', 16, 1),
('MANDATE', 'SUCCESS', 16, 2),
('MANDATE', 'BANK_VERIFICATION_FAILED', 16, 3),

('LENDER_KYC_NAME_MATCH_CHECK', 'default', 17, 1),
('LENDER_KYC_NAME_MATCH_CHECK', 'FAILED', 17, 2),

('LENDER_NSDL_NAME_MATCH_CHECK', 'default', 18, 1),
('LENDER_NSDL_NAME_MATCH_CHECK', 'FAILED', 18, 2),

('MAQUETTE_FRAUD_CHECK', 'default', 19, 1),
('MAQUETTE_FRAUD_CHECK', 'FAILED', 19, 2),

('REVIEW_OFFER', 'default', 20, 1),
('REVIEW_OFFER', 'ACCEPTED', 20, 2),

('CREDIT_LINE_OFFER_ACCEPTED', 'default', 21, 1),

('ESIGN', 'default', 22, 1),
('ESIGN', 'REQUIRED', 22, 2),
('ESIGN', 'SUCCESS', 22, 3),

('LENDER_CUSTOMER_CREATION', 'default', 23, 1),
('LENDER_CUSTOMER_CREATION', 'FAILED', 23, 2),

('LENDER_CUSTOMER_MODIFICATION', 'default', 24, 1),
('LENDER_CUSTOMER_MODIFICATION', 'FAILED', 24, 2),

('LENDER_LAN_CREATION', 'default', 25, 1),
('LENDER_LAN_CREATION', 'FAILED', 25, 2),

('LMS_ONBOARDING', 'default', 26, 1),
('LMS_ONBOARDING', 'COMPLETED', 26, 2),

('LEAD_SUCCESSFULLY_CLOSED', 'default', 27, 1),
('CREDIT_LINE_LINKED', 'default', 28, 1),
('MPIN_SET', 'default', 29, 1),
('LINK_FAILURE', 'default', 30, 1);

INSERT INTO funnel_stages (stage, substage, stage_order, substage_order) VALUES
('BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 3, 10),
('BASIC_DETAILS_CAPTURED', 'Email Pre-fill', 3, 11),

('BUREAU', 'BUREAU SKIPPED as CIR Offer Available', 4, 10),
('BUREAU', 'BUREAU_IN_PROGRESS', 4, 11),
('BUREAU', 'BUREAU_ALTERNATE_MOBILE_NUMBER_REQUIRED', 4, 12),
('BUREAU', 'BUREAU_ADDITIONAL_DATA_REQUIRED', 4, 13),
('BUREAU', 'BUREAU_OTP_REQUIRED', 4, 14),
('BUREAU', 'BUREAU_REQUEST_FAILED', 4, 15),
('BUREAU', 'BUREAU_FAILED', 4, 16),
('BUREAU', 'BUREAU_SUCCESS', 4, 17),

('BRE', 'BRE_REQUESTED', 5, 10),
('BRE', 'BRE_REQUEST_FAILED', 5, 11),
('BRE', 'BRE_COMPLETED', 5, 12),
('BRE', 'BRE_COMPLETED_ALREADY_OFFER_EXIST', 5, 13),
('BRE', 'BRE_Complete from BRE Requested(without pre-offer)', 5, 14),

('LENDER_PAN_VALIDATION', 'LENDER_PAN_VALIDATION_FAILED', 6, 10),

('SELFIE', 'SELFIE_REQUIRED', 7, 10),
('SELFIE', 'SELFIE_CAPTURED', 7, 11),
('SELFIE', 'RE_UPLOAD_SELFIE', 7, 12),
('SELFIE', 'SELFIE_UPLOAD_SUCCESS', 7, 13),
('SELFIE', 'LivelinessFailure (unique numbers)', 7, 14),
('SELFIE', 'Liveliness Passed - Moved to Other state', 7, 15),
('SELFIE', 'RETRIGGER_SELFIE_DOWNLOAD', 7, 16),

('KYC_VALIDATION', 'KYC_VALIDATION_IN_PROGRESS', 8, 10),
('KYC_VALIDATION', 'KYC_VALIDATION_SUCCESS', 8, 11),
('KYC_VALIDATION', 'POST_KYC_ACTION_INITIATED', 8, 12),
('KYC_VALIDATION', 'POST_KYC_ACTION_FAILED', 8, 13),
('KYC_VALIDATION', 'Addition KYC Details Form Submit', 8, 14),
('KYC_VALIDATION', 'Lender''s ekyc step :Adhaar + OTP Initiated', 8, 15),
('KYC_VALIDATION', 'Lender''s ekyc step :Adhaar + OTP Screen (In-app webview)', 8, 16),
('KYC_VALIDATION', 'Lender''s ekyc step :Adhaar + OTP Success', 8, 17),
('KYC_VALIDATION', 'Lender''s ekyc step : Failure Callback', 8, 18),
('KYC_VALIDATION', 'Lender''s ekyc step : In-Progress Callback', 8, 19),

('KYC_PINCODE_SERVICEABILITY_CHECK', 'KYC_PINCODE_SERVICEABILITY_CHECK_SUCCESS', 9, 10),
('KYC_PINCODE_SERVICEABILITY_CHECK', 'KYC_PINCODE_SERVICEABILITY_CHECK_FAILED', 9, 11),

('LENDER_RETAIL_DEDUPE', 'LENDER_RETAIL_DEDUPE_SUCCESS', 10, 10),
('LENDER_RETAIL_DEDUPE', 'LENDER_RETAIL_DEDUPE_FAILED', 10, 11),

('LENDER_AADHAAR_PAN_LINK', 'LENDER_AADHAAR_PAN_LINK_SUCCESS', 11, 10),
('LENDER_AADHAAR_PAN_LINK', 'LENDER_AADHAAR_PAN_LINK_FAILED', 11, 11),

('LENDER_NAME_SIMILARITY_CHECK', 'LENDER_NAME_SIMILARITY_CHECK_SUCCESS', 12, 10),
('LENDER_NAME_SIMILARITY_CHECK', 'LENDER_NAME_SIMILARITY_CHECK_FAILED', 12, 11),

('LENDER_FACE_SIMILARITY_CHECK', 'LENDER_FACE_SIMILARITY_CHECK_SUCCESS', 13, 10),
('LENDER_FACE_SIMILARITY_CHECK', 'LENDER_FACE_SIMILARITY_CHECK_FAILED', 13, 11),

('LENDER_BRE', 'LENDER_BRE_INITIATED', 14, 10),
('LENDER_BRE', 'LENDER_BRE_SUCCESS', 14, 11),
('LENDER_BRE', 'LENDER_BRE_FAILURE', 14, 12),
('LENDER_BRE', 'LENDER_BRE_LEAD_CREATION_POLLING_FAILURE', 14, 13),
('LENDER_BRE', 'LENDER_BRE_APPROVE_FAILED', 14, 14),

('LENDER_PENNY_DROP', 'LENDER_PENNY_DROP_FAILED', 15, 10),

('MANDATE', 'EMANDATE_REQUIRED', 16, 10),

('LENDER_KYC_NAME_MATCH_CHECK', 'LENDER_KYC_NAME_MATCH_CHECK_FAILED', 17, 10),
('LENDER_NSDL_NAME_MATCH_CHECK', 'LENDER_NSDL_NAME_MATCH_CHECK_FAILED', 18, 10),
('MAQUETTE_FRAUD_CHECK', 'MAQUETTE_FRAUD_CHECK_FAILED', 19, 10),

('REVIEW_OFFER', 'Review Offer Screen Viewed', 20, 10),
('REVIEW_OFFER', 'KFS Viewed', 20, 11),
('REVIEW_OFFER', 'Device Binding Check Passed', 20, 12),
('REVIEW_OFFER', 'Device Binding Failures', 20, 13),
('REVIEW_OFFER', 'POST_OFFER_REVIEW_ACTION_IN_PROGRESS', 20, 14),
('REVIEW_OFFER', 'POST_OFFER_REVIEW_ACTION_FAILED', 20, 15),

('ESIGN', 'ESIGN_FAILED', 22, 10),
('ESIGN', 'POST_ESIGN_ACTION_IN_PROGRESS', 22, 11),
('ESIGN', 'POST_ESIGN_ACTION_FAILED', 22, 12),

('LENDER_CUSTOMER_CREATION', 'LENDER_CUSTOMER_CREATION_SUCCESS', 23, 10),
('LENDER_CUSTOMER_CREATION', 'LENDER_CUSTOMER_CREATION_FAILED', 23, 11),

('LENDER_CUSTOMER_MODIFICATION', 'LENDER_CUSTOMER_MODIFICATION_SUCCESS', 24, 10),
('LENDER_CUSTOMER_MODIFICATION', 'LENDER_CUSTOMER_MODIFICATION_FAILED', 24, 11),

('LENDER_LAN_CREATION', 'LENDER_LAN_CREATION_SUCCESS', 25, 10),
('LENDER_LAN_CREATION', 'LENDER_LAN_CREATION_FAILED', 25, 11),

('LMS_ONBOARDING', 'LUP_PROFILE_CREATION_FAILED', 26, 10),
('LMS_ONBOARDING', 'LUP_PROFILE_CREATION_SUCCESS', 26, 11),
('LMS_ONBOARDING', 'LMS_LAM_ACCOUNT_CREATION_FAILED', 26, 12),
('LMS_ONBOARDING', 'LMS_LAM_ACCOUNT_CREATION_SUCCESS', 26, 13),
('LMS_ONBOARDING', 'LUP_PROFILE_UPDATION_FAILED', 26, 14),
('LMS_ONBOARDING', 'LUP_PROFILE_UPDATION_SUCCESS', 26, 15),
('LMS_ONBOARDING', 'LENDER_STATUS_CHECK_FAILED', 26, 16),
('LMS_ONBOARDING', 'LENDER_STATUS_CHECK_SUCCESS', 26, 17),
('LMS_ONBOARDING', 'OAUTH_FLAG_SET_FAILED', 26, 18),
('LMS_ONBOARDING', 'OAUTH_FLAG_SET_SUCCESS', 26, 19),
('LMS_ONBOARDING', 'TM_ACCOUNT_CREATION_FAILED', 26, 20),
('LMS_ONBOARDING', 'TM_ACCOUNT_CREATION_SUCCESS', 26, 21),
('LMS_ONBOARDING', 'LMS_ACCOUNT_ACTIVATION_FAILED', 26, 22),
('LMS_ONBOARDING', 'LMS_ACCOUNT_ACTIVATION_SUCCESS', 26, 23),
('LMS_ONBOARDING', 'LMS_DATA_PERSISTENCE_FAILED', 26, 24),
('LMS_ONBOARDING', 'LMS_ONBOARDING_COMPLETED', 26, 25),

('MPIN_SET', 'MPIN setup failure', 29, 10);

INSERT INTO customers (id, name, email, created_at) VALUES
('lead_1010', 'Priya Agarwal', 'priya@example.com', '2026-02-05T11:00:00Z'),
('lead_1011', 'Karan Bhat', 'karan@example.com', '2026-02-06T09:30:00Z'),
('lead_1001', 'Aarav Singh', 'aarav@example.com', '2026-01-20T10:00:00Z'),
('lead_1002', 'Diya Patel', 'diya@example.com', '2026-01-21T10:00:00Z'),
('lead_1003', 'Ishaan Rao', 'ishaan@example.com', '2026-01-22T10:00:00Z'),
('lead_1004', 'Meera Nair', 'meera@example.com', '2026-01-23T10:00:00Z'),
('lead_1005', 'Vihaan Gupta', 'vihaan@example.com', '2026-01-24T10:00:00Z'),
('lead_1006', 'Kavya Jain', 'kavya@example.com', '2026-01-25T10:00:00Z'),
('lead_1007', 'Rohan Mehta', 'rohan@example.com', '2026-01-26T10:00:00Z'),
('lead_1008', 'Sana Khan', 'sana@example.com', '2026-01-27T10:00:00Z'),
('lead_1009', 'Arnav Joshi', 'arnav@example.com', '2026-01-28T10:00:00Z');

INSERT INTO events (customer_id, domain, stage, substage, amount, status, created_at) VALUES
('lead_1001', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-05T09:00:00Z'),
('lead_1001', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-05T09:02:00Z'),
('lead_1001', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-05T09:05:00Z'),
('lead_1001', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-02-05T09:10:00Z'),
('lead_1001', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-05T09:15:00Z'),
('lead_1001', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-02-05T09:20:00Z'),
('lead_1001', 'onboarding', 'SELFIE', 'REQUIRED', 0, 'required', '2026-02-05T09:25:00Z'),
('lead_1001', 'onboarding', 'SELFIE', 'CAPTURED', 0, 'completed', '2026-02-05T09:30:00Z'),
('lead_1001', 'onboarding', 'KYC_VALIDATION', 'SUCCESS', 0, 'completed', '2026-02-05T09:40:00Z'),
('lead_1001', 'onboarding', 'KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 0, 'completed', '2026-02-05T09:45:00Z'),
('lead_1001', 'onboarding', 'LENDER_BRE', 'APPROVE_SUCCESS', 0, 'approved', '2026-02-05T09:55:00Z'),
('lead_1001', 'onboarding', 'LENDER_PENNY_DROP', 'SUCCESS', 0, 'completed', '2026-02-05T10:00:00Z'),
('lead_1001', 'onboarding', 'MANDATE', 'SUCCESS', 0, 'completed', '2026-02-05T10:10:00Z'),
('lead_1001', 'onboarding', 'REVIEW_OFFER', 'ACCEPTED', 0, 'accepted', '2026-02-05T10:15:00Z'),
('lead_1001', 'onboarding', 'CREDIT_LINE_OFFER_ACCEPTED', 'default', 0, 'accepted', '2026-02-05T10:17:00Z'),
('lead_1001', 'onboarding', 'ESIGN', 'REQUIRED', 0, 'required', '2026-02-05T10:20:00Z'),
('lead_1001', 'onboarding', 'ESIGN', 'SUCCESS', 0, 'completed', '2026-02-05T10:30:00Z'),
('lead_1001', 'onboarding', 'LMS_ONBOARDING', 'COMPLETED', 0, 'completed', '2026-02-05T10:35:00Z'),
('lead_1001', 'onboarding', 'LEAD_SUCCESSFULLY_CLOSED', 'default', 0, 'closed', '2026-02-05T10:40:00Z'),
('lead_1001', 'onboarding', 'CREDIT_LINE_LINKED', 'default', 0, 'linked', '2026-02-05T10:45:00Z'),
('lead_1001', 'onboarding', 'MPIN_SET', 'default', 0, 'completed', '2026-02-05T10:50:00Z'),

('lead_1002', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-06T08:30:00Z'),
('lead_1002', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-06T08:32:00Z'),
('lead_1002', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-06T08:40:00Z'),
('lead_1002', 'onboarding', 'BUREAU', 'ALTERNATE_MOBILE_NUMBER_REQUIRED', 0, 'required', '2026-02-06T08:50:00Z'),

('lead_1003', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-07T07:15:00Z'),
('lead_1003', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-07T07:18:00Z'),
('lead_1003', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-07T07:25:00Z'),
('lead_1003', 'onboarding', 'BUREAU', 'OTP_REQUIRED', 0, 'required', '2026-02-07T07:35:00Z'),
('lead_1003', 'onboarding', 'BUREAU', 'REQUEST_FAILED', 0, 'failed', '2026-02-07T07:45:00Z'),

('lead_1004', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-08T06:45:00Z'),
('lead_1004', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-08T06:50:00Z'),
('lead_1004', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-08T06:55:00Z'),
('lead_1004', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-08T07:10:00Z'),
('lead_1004', 'onboarding', 'BRE', 'REQUEST_FAILED', 0, 'failed', '2026-02-08T07:20:00Z'),

('lead_1005', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-09T11:15:00Z'),
('lead_1005', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-09T11:18:00Z'),
('lead_1005', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-09T11:25:00Z'),
('lead_1005', 'onboarding', 'LENDER_PAN_VALIDATION', 'FAILED', 0, 'failed', '2026-02-09T11:35:00Z'),
('lead_1005', 'onboarding', 'SELFIE', 'RE_UPLOAD', 0, 'reupload', '2026-02-09T11:40:00Z'),

('lead_1006', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-10T10:00:00Z'),
('lead_1006', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-10T10:02:00Z'),
('lead_1006', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-10T10:10:00Z'),
('lead_1006', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-02-10T10:15:00Z'),
('lead_1006', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-10T10:20:00Z'),
('lead_1006', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-02-10T10:25:00Z'),
('lead_1006', 'onboarding', 'SELFIE', 'REQUIRED', 0, 'required', '2026-02-10T10:30:00Z'),
('lead_1006', 'onboarding', 'SELFIE', 'CAPTURED', 0, 'completed', '2026-02-10T10:35:00Z'),
('lead_1006', 'onboarding', 'KYC_VALIDATION', 'INITIATE_KYC_VALIDATION_FAILED', 0, 'failed', '2026-02-10T10:40:00Z'),
('lead_1006', 'onboarding', 'KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 0, 'completed', '2026-02-10T10:45:00Z'),
('lead_1006', 'onboarding', 'LENDER_RETAIL_DEDUPE', 'FAILED', 0, 'failed', '2026-02-10T10:50:00Z'),
('lead_1006', 'onboarding', 'LENDER_AADHAAR_PAN_LINK', 'FAILED', 0, 'failed', '2026-02-10T10:55:00Z'),
('lead_1006', 'onboarding', 'LENDER_NAME_SIMILARITY_CHECK', 'FAILED', 0, 'failed', '2026-02-10T11:00:00Z'),
('lead_1006', 'onboarding', 'LENDER_FACE_SIMILARITY_CHECK', 'FAILED', 0, 'failed', '2026-02-10T11:05:00Z'),
('lead_1006', 'onboarding', 'LENDER_BRE', 'FAILURE', 0, 'failed', '2026-02-10T11:10:00Z'),
('lead_1006', 'onboarding', 'MANDATE', 'BANK_VERIFICATION_FAILED', 0, 'failed', '2026-02-10T11:15:00Z'),
('lead_1006', 'onboarding', 'LENDER_KYC_NAME_MATCH_CHECK', 'FAILED', 0, 'failed', '2026-02-10T11:20:00Z'),
('lead_1006', 'onboarding', 'LENDER_NSDL_NAME_MATCH_CHECK', 'FAILED', 0, 'failed', '2026-02-10T11:25:00Z'),
('lead_1006', 'onboarding', 'MAQUETTE_FRAUD_CHECK', 'FAILED', 0, 'failed', '2026-02-10T11:30:00Z'),
('lead_1006', 'onboarding', 'LENDER_CUSTOMER_CREATION', 'FAILED', 0, 'failed', '2026-02-10T11:35:00Z'),
('lead_1006', 'onboarding', 'LENDER_CUSTOMER_MODIFICATION', 'FAILED', 0, 'failed', '2026-02-10T11:40:00Z'),
('lead_1006', 'onboarding', 'LENDER_LAN_CREATION', 'FAILED', 0, 'failed', '2026-02-10T11:45:00Z'),
('lead_1006', 'onboarding', 'LINK_FAILURE', 'default', 0, 'failed', '2026-02-10T11:50:00Z'),

('lead_1007', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-06T08:10:00Z'),
('lead_1007', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-06T08:12:00Z'),
('lead_1007', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 0, 'in_progress', '2026-02-06T08:18:00Z'),

('lead_1008', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-06T09:05:00Z'),
('lead_1008', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-06T09:08:00Z'),
('lead_1008', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'PAN Pre-fill', 0, 'in_progress', '2026-02-06T09:14:00Z'),

('lead_1009', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-06T10:05:00Z'),
('lead_1009', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-06T10:08:00Z'),
('lead_1009', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-06T10:14:00Z'),
('lead_1009', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-02-06T10:20:00Z'),
('lead_1009', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-06T10:26:00Z'),

('lead_1010', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-05T11:00:00Z'),
('lead_1010', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-05T11:02:00Z'),
('lead_1010', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-05T11:08:00Z'),
('lead_1010', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-02-05T11:12:00Z'),
('lead_1010', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-05T11:16:00Z'),
('lead_1010', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-02-05T11:20:00Z'),
('lead_1010', 'onboarding', 'SELFIE', 'LivelinessFailure (unique numbers)', 0, 'failed', '2026-02-05T11:28:00Z'),

('lead_1011', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-02-06T09:30:00Z'),
('lead_1011', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-02-06T09:32:00Z'),
('lead_1011', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-02-06T09:38:00Z'),
('lead_1011', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-02-06T09:42:00Z'),
('lead_1011', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-02-06T09:46:00Z'),
('lead_1011', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-02-06T09:50:00Z'),
('lead_1011', 'onboarding', 'SELFIE', 'LivelinessFailure (unique numbers)', 0, 'failed', '2026-02-06T09:58:00Z');

INSERT INTO notifications (type, message, severity, created_at, read) VALUES
('info', 'BNPL Insights seed data loaded', 'low', '2026-02-05T12:35:00Z', 0);

INSERT INTO alerts (metric, current_value, avg_value, pct_change, severity, created_at) VALUES
('BUREAU::BUREAU_FAILED', 240, 310, -22.6, 'medium', '2026-02-10T09:15:00Z'),
('BRE::BRE_REQUEST_FAILED', 64, 120, -46.7, 'high', '2026-02-10T09:18:00Z'),
('SELFIE::RE_UPLOAD_SELFIE', 98, 140, -30.0, 'high', '2026-02-10T09:22:00Z'),
('KYC_VALIDATION::INITIATE_KYC_VALIDATION_FAILED', 31, 40, -22.5, 'medium', '2026-02-10T09:30:00Z'),
('LENDER_BRE::LENDER_BRE_FAILURE', 18, 22, -18.2, 'low', '2026-02-10T09:35:00Z');

INSERT INTO notifications (type, message, severity, created_at, read) VALUES
('alert', 'Spike detected for BUREAU::BUREAU_FAILED', 'medium', '2026-02-10T09:15:00Z', 0),
('alert', 'Spike detected for BRE::BRE_REQUEST_FAILED', 'high', '2026-02-10T09:18:00Z', 0),
('alert', 'Spike detected for SELFIE::RE_UPLOAD_SELFIE', 'high', '2026-02-10T09:22:00Z', 0),
('alert', 'Spike detected for KYC_VALIDATION::INITIATE_KYC_VALIDATION_FAILED', 'medium', '2026-02-10T09:30:00Z', 0),
('alert', 'Spike detected for LENDER_BRE::LENDER_BRE_FAILURE', 'low', '2026-02-10T09:35:00Z', 0);

INSERT INTO customers (id, name, email, created_at) VALUES
('lead_0901', 'Riya Sharma', 'riya@example.com', '2026-01-10T09:00:00Z'),
('lead_0902', 'Kabir Verma', 'kabir@example.com', '2026-01-11T09:00:00Z'),
('lead_0903', 'Anaya Kulkarni', 'anaya@example.com', '2026-01-12T09:00:00Z'),
('lead_0904', 'Dev Malhotra', 'dev@example.com', '2026-01-13T09:00:00Z'),
('lead_0905', 'Sara Iyer', 'sara@example.com', '2026-01-14T09:00:00Z'),
('lead_0910', 'Arjun Mehta', 'arjun@example.com', '2026-01-15T09:00:00Z'),
('lead_0911', 'Naina Kapoor', 'naina@example.com', '2026-01-16T09:00:00Z'),
('lead_0912', 'Vikram Bose', 'vikram@example.com', '2026-01-17T09:00:00Z');

INSERT INTO events (customer_id, domain, stage, substage, amount, status, created_at) VALUES
('lead_0901', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-10T09:02:00Z'),
('lead_0901', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-10T09:04:00Z'),
('lead_0901', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-10T09:08:00Z'),
('lead_0901', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-01-10T09:12:00Z'),
('lead_0901', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-01-10T09:15:00Z'),
('lead_0901', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-01-10T09:18:00Z'),
('lead_0901', 'onboarding', 'SELFIE', 'REQUIRED', 0, 'required', '2026-01-10T09:22:00Z'),
('lead_0901', 'onboarding', 'SELFIE', 'CAPTURED', 0, 'completed', '2026-01-10T09:25:00Z'),
('lead_0901', 'onboarding', 'KYC_VALIDATION', 'SUCCESS', 0, 'completed', '2026-01-10T09:30:00Z'),
('lead_0901', 'onboarding', 'LENDER_BRE', 'APPROVE_SUCCESS', 0, 'approved', '2026-01-10T09:40:00Z'),
('lead_0901', 'onboarding', 'MANDATE', 'SUCCESS', 0, 'completed', '2026-01-10T09:50:00Z'),
('lead_0901', 'onboarding', 'REVIEW_OFFER', 'ACCEPTED', 0, 'accepted', '2026-01-10T09:55:00Z'),
('lead_0901', 'onboarding', 'CREDIT_LINE_OFFER_ACCEPTED', 'default', 0, 'accepted', '2026-01-10T09:58:00Z'),
('lead_0901', 'onboarding', 'ESIGN', 'SUCCESS', 0, 'completed', '2026-01-10T10:05:00Z'),
('lead_0901', 'onboarding', 'LMS_ONBOARDING', 'COMPLETED', 0, 'completed', '2026-01-10T10:10:00Z'),
('lead_0901', 'onboarding', 'LEAD_SUCCESSFULLY_CLOSED', 'default', 0, 'closed', '2026-01-10T10:15:00Z'),
('lead_0901', 'onboarding', 'CREDIT_LINE_LINKED', 'default', 0, 'linked', '2026-01-10T10:18:00Z'),
('lead_0901', 'onboarding', 'MPIN_SET', 'default', 0, 'completed', '2026-01-10T10:20:00Z'),

('lead_0902', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-11T09:02:00Z'),
('lead_0902', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-11T09:04:00Z'),
('lead_0902', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-11T09:08:00Z'),
('lead_0902', 'onboarding', 'BUREAU', 'OTP_REQUIRED', 0, 'required', '2026-01-11T09:12:00Z'),
('lead_0902', 'onboarding', 'BUREAU', 'REQUEST_FAILED', 0, 'failed', '2026-01-11T09:20:00Z'),

('lead_0903', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-12T09:02:00Z'),
('lead_0903', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-12T09:04:00Z'),
('lead_0903', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-12T09:08:00Z'),
('lead_0903', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-01-12T09:12:00Z'),
('lead_0903', 'onboarding', 'BRE', 'REQUEST_FAILED', 0, 'failed', '2026-01-12T09:20:00Z'),

('lead_0904', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-13T09:02:00Z'),
('lead_0904', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-13T09:04:00Z'),
('lead_0904', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-13T09:08:00Z'),
('lead_0904', 'onboarding', 'SELFIE', 'RE_UPLOAD', 0, 'reupload', '2026-01-13T09:15:00Z'),
('lead_0904', 'onboarding', 'LENDER_PAN_VALIDATION', 'FAILED', 0, 'failed', '2026-01-13T09:20:00Z'),

('lead_0905', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-14T09:02:00Z'),
('lead_0905', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-14T09:04:00Z'),
('lead_0905', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-14T09:08:00Z'),
('lead_0905', 'onboarding', 'KYC_VALIDATION', 'INITIATE_KYC_VALIDATION_FAILED', 0, 'failed', '2026-01-14T09:15:00Z'),
('lead_0905', 'onboarding', 'LENDER_RETAIL_DEDUPE', 'FAILED', 0, 'failed', '2026-01-14T09:20:00Z'),
('lead_0905', 'onboarding', 'LINK_FAILURE', 'default', 0, 'failed', '2026-01-14T09:30:00Z'),

('lead_0910', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-15T09:02:00Z'),
('lead_0910', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-15T09:04:00Z'),
('lead_0910', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-15T09:08:00Z'),
('lead_0910', 'onboarding', 'BUREAU', 'IN_PROGRESS', 0, 'in_progress', '2026-01-15T09:12:00Z'),
('lead_0910', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-01-15T09:18:00Z'),
('lead_0910', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-01-15T09:22:00Z'),
('lead_0910', 'onboarding', 'KYC_VALIDATION', 'SUCCESS', 0, 'completed', '2026-01-15T09:30:00Z'),
('lead_0910', 'onboarding', 'KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 0, 'completed', '2026-01-15T09:36:00Z'),
('lead_0910', 'onboarding', 'LENDER_RETAIL_DEDUPE', 'default', 0, 'pending', '2026-01-15T09:45:00Z'),

('lead_0911', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-16T09:02:00Z'),
('lead_0911', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-16T09:04:00Z'),
('lead_0911', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-16T09:08:00Z'),
('lead_0911', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-01-16T09:12:00Z'),
('lead_0911', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-01-16T09:18:00Z'),
('lead_0911', 'onboarding', 'KYC_VALIDATION', 'SUCCESS', 0, 'completed', '2026-01-16T09:30:00Z'),
('lead_0911', 'onboarding', 'KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 0, 'completed', '2026-01-16T09:36:00Z'),
('lead_0911', 'onboarding', 'LENDER_RETAIL_DEDUPE', 'default', 0, 'pending', '2026-01-16T09:45:00Z'),

('lead_0912', 'onboarding', 'APPLICATION_LOADED', 'default', 0, 'started', '2026-01-17T09:02:00Z'),
('lead_0912', 'onboarding', 'LANDING_PAGE_VIEW', 'default', 0, 'viewed', '2026-01-17T09:04:00Z'),
('lead_0912', 'onboarding', 'BASIC_DETAILS_CAPTURED', 'default', 0, 'completed', '2026-01-17T09:08:00Z'),
('lead_0912', 'onboarding', 'BRE', 'REQUESTED', 0, 'requested', '2026-01-17T09:12:00Z'),
('lead_0912', 'onboarding', 'BRE', 'COMPLETED', 0, 'completed', '2026-01-17T09:18:00Z'),
('lead_0912', 'onboarding', 'KYC_VALIDATION', 'SUCCESS', 0, 'completed', '2026-01-17T09:30:00Z'),
('lead_0912', 'onboarding', 'KYC_PINCODE_SERVICEABILITY_CHECK', 'SUCCESS', 0, 'completed', '2026-01-17T09:36:00Z'),
('lead_0912', 'onboarding', 'LENDER_RETAIL_DEDUPE', 'default', 0, 'pending', '2026-01-17T09:45:00Z');
