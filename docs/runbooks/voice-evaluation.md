# Measuring how well voice understands your clinic

Voice is only as good as the speech recognition under it and the question reader above it. This tool measures both on
recordings you make, so you can see where it fails before staff rely on it, and again after changing the speech server, its
model or the grammar. It uses the API's own routes, so it measures what staff get.

## 1. Record test phrases

- **Invented phrases and invented names only.** Never record a real patient's name or details: the report prints what was
  heard, and the audio is sent to your speech server.
- Record 40–60 short phrases, in the voices and rooms your staff really use (a phone's voice recorder is enough). Aim for a
  mix: plain questions, Filipino and Taglish questions, patient commands with invented names ("open Reyes labs"), drug names
  with doses, numbers, and a few dictated note sentences.
- Formats: `.webm`, `.ogg`, `.mp4`/`.m4a`, `.wav`; each at most 650 KB (about a minute of phone audio). Keep the recordings out
  of Git: put them under `tools/voice-eval/data/` (ignored).

## 2. Describe them (`manifest.json`)

See `tools/voice-eval/example/manifest.json`. Per recording: `id`, `file`, `says` (the words as they should be heard),
`language` (`en-PH` or `fil-PH`), `group` (the label the report groups by, such as `taglish-questions` or `drug-names`),
`purpose` (`question`, the default, or `dictation`), `keyTerms` (names, drugs, doses that must be heard) and, for a question,
`asks` (the catalogue question it should be taken as: `questionId`, optionally `period` and `compare`).

`pnpm voice:eval <folder> --check` only confirms that every recording is found.

## 3. Run it

Use a staff account without two-step verification that holds `voice.use`, `assistant.ask` and, for dictation cases,
`encounter.write` (a test account is best). The API must have `SPEECH_URL` set.

```powershell
$env:VOICE_EVAL_API = "http://localhost:3333/api/v1"
$env:VOICE_EVAL_EMAIL = "…"
$env:VOICE_EVAL_PASSWORD = "…"
$env:VOICE_EVAL_FACILITY_ID = "…"      # the facility the questions are read at
pnpm voice:eval tools/voice-eval/data --json report.json --min-understood 0.9
```

(`VOICE_EVAL_ORGANIZATION_ID` too, if the account belongs to several organizations.) The tool stays under the routes' per-minute
limits, so 50 phrases take a few minutes. Every call is audited as usual (`voice.transcribe`, `voice.dictate`; interpreting a question reads no figures and is not audited).

## 4. Read the report

| Column          | Meaning                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Word errors     | Words wrong (substituted, added, missed) over words said; 0% is perfect. Punctuation, case, accents and hyphens ignored. |
| Heard exactly   | Share of phrases recognised word for word.                                                                               |
| Key terms heard | Names, drugs and doses found in what was heard, allowing one slip per five letters ("rayes" counts for "Reyes").         |
| Understood      | Of the phrases that should be a question, how many the reader took as the right question and period.                     |

What to do with it:

- **Word errors high, understood high:** recognition is imperfect but the reader copes; fine.
- **Word errors low, understood low:** the grammar is the problem. Look at the "Understood as" column for the phrases and add
  the synonyms or Filipino forms to the question catalogue or the command bar's words.
- **Word errors high:** the speech server or model is the problem. Try a larger model or another server, record again, compare.
- **Key terms low for drug names or doses:** dictation of medicines is not safe to rely on without the clinician reading it
  (it never should be, but now you know how closely). Consider a larger model.
- Compare groups: Taglish and drug names are usually the weak ones.

A figure from fifty phrases is a guide, not a guarantee. Re-run it whenever the speech server, its model or the grammar
changes, and keep the report with your validation notes (`docs/security/compliance-dependencies.md` lists voice among the
items the organization validates).
