CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    clinical_input JSONB NOT NULL,
    report_text TEXT NOT NULL,
    model_version TEXT NULL,
    prompt_version TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    dimensions JSONB NOT NULL,
    overall_quality_score DOUBLE PRECISION NULL,
    started_at TIMESTAMPTZ NULL,
    completed_at TIMESTAMPTZ NULL
);

CREATE TABLE IF NOT EXISTS decision_logs (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    risk_level TEXT NOT NULL,
    action TEXT NOT NULL,
    reasons JSONB NOT NULL,
    triggered_policies JSONB NOT NULL,
    policy_version TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL
);

