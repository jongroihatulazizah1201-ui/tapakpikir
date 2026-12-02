-- ============================================================================
-- PGTAP TEST SUITE: KEAMANAN DATABASE, RLS, CONSTRAINT, DAN TRIGGER
-- Diselaraskan dengan Spesifikasi Teknis Bagian 6 dan 13.2
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT * FROM run_pgtap_security_test();

ROLLBACK;
