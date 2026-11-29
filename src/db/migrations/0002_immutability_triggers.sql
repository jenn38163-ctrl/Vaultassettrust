-- Migration 0002: Append-Only Immutability Triggers
-- Prevents UPDATE or DELETE mutations on committed financial journals and journal lines

CREATE OR REPLACE FUNCTION fn_prevent_financial_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'IMMUTABLE_RECORD_VIOLATION: Committed financial journals and lines cannot be updated or deleted. Issue a reversing/adjusting journal entry instead.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_journal_update ON financial_journals;
CREATE TRIGGER trg_prevent_journal_update
BEFORE UPDATE OR DELETE ON financial_journals
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();

DROP TRIGGER IF EXISTS trg_prevent_lines_update ON financial_journal_lines;
CREATE TRIGGER trg_prevent_lines_update
BEFORE UPDATE OR DELETE ON financial_journal_lines
FOR EACH ROW EXECUTE FUNCTION fn_prevent_financial_mutation();
