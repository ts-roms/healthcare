-- Spoken questions (docs/architecture/voice.md, "Self-hosted speech"): a short recording is turned into words on the
-- organization's own speech server. The route reads no record and stores nothing; the words then go through the same
-- readers and permission-checked routes as typed ones.

INSERT INTO permission (key, description)
VALUES
  ('voice.use', 'Speak questions and commands: turn a short recording into words on the organization''s own speech server')
ON CONFLICT DO NOTHING;

-- Whoever may ask the assistant or search for patients may speak to do it.
INSERT INTO role_permission (role_id, permission_key)
SELECT DISTINCT rp.role_id, 'voice.use'
FROM role_permission rp
JOIN role r ON r.id = rp.role_id
WHERE rp.permission_key IN ('assistant.ask', 'patient.search') AND r.is_system
ON CONFLICT DO NOTHING;
