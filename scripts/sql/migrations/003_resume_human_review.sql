-- 已有 hragent 库在 SQL Console 中执行一次。新版 001_schema.sql 已包含这些字段。
BEGIN;

ALTER TABLE public.resume_reviews
    ADD COLUMN review_decision VARCHAR(16),
    ADD COLUMN review_note TEXT,
    ADD COLUMN reviewed_by UUID,
    ADD COLUMN reviewed_at TIMESTAMPTZ,
    ADD CONSTRAINT review_decision_check CHECK (
        (review_decision IS NULL AND review_note IS NULL AND reviewed_by IS NULL AND reviewed_at IS NULL)
        OR (review_decision IS NOT NULL AND review_decision IN ('interview', 'hold', 'reject')
            AND status = 'completed' AND six_dimension_report IS NOT NULL
            AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)
    ),
    ADD CONSTRAINT review_reviewer_fk FOREIGN KEY (tenant_id, reviewed_by)
        REFERENCES public.users (tenant_id, id);

COMMIT;
