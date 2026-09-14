-- Phase 1 bootstrap. Apply only through controlled migration tooling.
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_events (
  id uuid PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES tenants (id),
  actor_id text NOT NULL,
  actor_role text NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now(),
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text NOT NULL,
  source_device text,
  source_ip text,
  transcription_mode text,
  provider_or_engine text,
  result text NOT NULL,
  correlation_id text NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_events_tenant_time_idx ON audit_events (tenant_id, timestamp);
CREATE INDEX IF NOT EXISTS audit_events_resource_idx ON audit_events (tenant_id, resource_type, resource_id);
