-- Voice and typed commands an administrator defines for the whole organization (docs/domains/assistant.md, "Commands";
-- ADR-0019). A command is a phrase and what it does: open a screen, or run a report, which is a short list of questions
-- from Ask's fixed catalogue (counts, amounts and item names; nothing about one patient). Nothing is run here: the staff
-- app asks each question as the person speaking, so every figure is checked against that person's own permissions and
-- audited as Ask is. No new permission: administrators hold `assistant.configure`, everyone who may ask holds `assistant.ask`.
--
-- Configuration, not clinical history: a command is changed in place with a version, switched off instead of deleted,
-- and every change is in the audit trail.

CREATE TABLE assistant_voice_command (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id  uuid        NOT NULL REFERENCES organization (id),
  -- What is said or typed, lower case words (the staff app and the API normalise it the same way).
  phrase           text        NOT NULL CHECK (phrase = lower(phrase) AND char_length(phrase) BETWEEN 2 AND 40 AND phrase ~ '[[:alpha:]]'),
  title            text        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 80),
  kind             text        NOT NULL CHECK (kind IN ('screen', 'report')),
  -- A screen's address in the staff app (never a full URL).
  href             text        CHECK (href IS NULL OR (href ~ '^/[^/]' AND char_length(href) <= 200)),
  -- A report's questions: [{ "questionId", "period"?, "compare"? }], at most six (validated against the catalogue by the API).
  steps            jsonb       NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(steps) = 'array' AND jsonb_array_length(steps) <= 6),
  active           boolean     NOT NULL DEFAULT true,
  version          integer     NOT NULL DEFAULT 1 CHECK (version > 0),
  created_by       uuid        NOT NULL REFERENCES app_user (id),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_by       uuid        NOT NULL REFERENCES app_user (id),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (
    (kind = 'screen' AND href IS NOT NULL AND jsonb_array_length(steps) = 0)
    OR (kind = 'report' AND href IS NULL AND jsonb_array_length(steps) BETWEEN 1 AND 6)
  )
);

-- A phrase means one thing at a time in an organization.
CREATE UNIQUE INDEX assistant_voice_command_phrase_idx ON assistant_voice_command (organization_id, phrase) WHERE active;
CREATE INDEX assistant_voice_command_org_idx ON assistant_voice_command (organization_id, active);
