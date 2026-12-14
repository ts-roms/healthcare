# Voice (Ask by voice) — phases 1 to 4

A removable module, `libs/voice` (`@healthcare/voice`, `scope:shared`, `type:ui`): speak a question, check what was heard, hear a short answer.

## What it is — and is not

- **An input and output layer.** The words heard go into the same box a person types in. The existing readers (`/assistant/ask/interpret`, the command bar's `parseCommand`) and the existing permission-checked routes do everything else. Nothing new reads figures; nothing is stored about the audio or the words (the Ask rules still apply: the words are read and dropped).
- **No model, no cost.** Recognition is the browser's own (`SpeechRecognition`, Chrome and Edge; hidden where missing) and answers are read with `speechSynthesis`. The browser's speech service may send the audio to the browser's company; the first use explains this and asks for an acknowledgement (stored in this browser only, with the language and the "read answers aloud" switch — `libs/voice/src/preference.ts`, never a word that was said). Phase 1 questions are about figures; the notice asks people not to speak patient names. Before real patient use, replace recognition with a self-hosted engine (Whisper) behind the same hook.
- **Checked before it runs, unless it is safe to send.** In the Ask chat a question heard is sent when the person stops speaking (their setting **Send a spoken question when I stop speaking**, on by default, under My account → Voice): Ask only reads figures, never a patient. When the setting is off, the words wait in the box ("Heard: … Check it, then send"). A question the reader does not recognise comes back to the box with Ask's usual reply. (An earlier "Did you mean…?" suggestion for near misses of known words was removed: it flagged correct phrases such as "no show" and stopped them being sent.) In the command bar they fill the box and results appear; nothing opens until one is chosen, always, because that opens a patient's record. Dictation is never saved by itself.
- **Spoken answers** only for questions asked by voice, only an answered card's own `sentence` (worded by the API, no patient). The switch, the language and the voice are under My account → Voice, not in the chat; a new question or reply cancels earlier speech.
- Not built (phases 3+): reading record contents aloud, wake word, dictation, self-hosted recognition.

## Phase 2 — patient navigation by voice

- **Screens by name open at once:** in the command bar a spoken phrase that is only a screen's name ("open billing", "reports") opens it without a choice (`screenToOpen` in `lib/command-bar.ts`: no patient or day in the phrase, exactly one screen of that name among those the person may open); opening a screen shows no patient data. Anything else is listed and waits for a choice.
- **Organization commands:** administrators define phrases (settings → Assistant commands, `docs/domains/assistant.md` "Commands"); a spoken or typed phrase that matches opens a screen (Go to box) or runs a report of Ask's questions (Ask chat). Typed words match too, so this does not depend on voice; each report question is asked as the person speaking.
- **Where:** the command bar only (Ctrl+K). The Ask chat stays figures-only (`VoiceInput scope="figures"`). The command bar uses `scope="patients"`.
- **What is new:** the heard phrase is read by the existing `parseCommand` ("open Reyes labs", "book Santos tomorrow", "billing Cruz") and the existing audited patient search (`patient.search`, five results, permissions of each action unchanged). Runs of spoken digits become digits (`spokenDigits`: "zero zero four two" → "0042", for a patient number). Results show the birth date beside number, age and sex to tell namesakes apart; while spoken, results are numbered 1–6 and saying "two" or "the second one" (`chosenOption`, English and Filipino) opens that result. A choice is recognised only while results are listed and only when the words are nothing but a choice, so a name is never taken for one. Nothing opens by itself: a name alone only lists matches.
- **Stronger acknowledgement:** names reach the browser's speech service. `scope="patients"` requires a separate acknowledgement (`patientNames` in the browser's voice preference) before the microphone starts. It says the service may send audio to the browser's company, to use it only where the organization allows and where others cannot overhear. No audio and no spoken words are kept here; the patient search is audited exactly as a typed one.
- **Nothing is spoken back about a patient.** Answers read aloud stay figure sentences from Ask.
- **Before real patient use:** whether the organization allows spoken names to reach a third-party service is its decision (register in `docs/security/compliance-dependencies.md`); the recommended step is self-hosted recognition (Whisper) behind `useSpeechRecognition`.

## How it is separated

| Piece                                                                    | Where                                                                      |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Recognition, speech, preference, transcript helpers, `VoiceInput` button | `libs/voice/src` (knows nothing of the API, patients or the app)           |
| The staff app's only import of it                                        | `apps/staff/src/components/voice-slot.tsx`                                 |
| Uses                                                                     | `ask-chat.tsx` (mic, speak toggle, heard line) and `command-bar.tsx` (mic) |

**To remove voice:** delete `libs/voice`; remove `@healthcare/voice` from `apps/staff/package.json` and `transpilePackages` in `apps/staff/next.config.ts`; remove `libs/voice/**/*` from `nx.json`'s exclude list; replace `voice-slot.tsx` with stubs (`VoiceInput` → `null`, `useVoiceAnswers` → no-ops); run `pnpm install`. Nothing in the API or database changes in either direction (no migration, no permission).

## Tests

`libs/voice/src/*.test.ts` (transcript cleaning, near-miss suggestions, preference storage). Recognition itself needs a real microphone and browser: checked by hand (Chrome: allow the microphone, ask "no-shows last week", check the heard line, send, hear the answer).

## Phase 3 — self-hosted speech

Recognition can run on the organization's own server, so audio and spoken patient names never reach a browser company.

- **The server:** any speech server that offers the OpenAI-compatible `POST /v1/audio/transcriptions` (self-hosted Whisper servers do). The platform does not ship or pin one: choose, size and secure it yourself (a GPU is best; a small model runs on CPU with more delay), keep it on a private network reachable only from the API, and test Filipino and Taglish phrases from your own clinics with it before relying on it. Which model and server give good enough accuracy is for you to measure; none is claimed here.
- **Configuration (API):** `SPEECH_URL` (base address, no path), optional `SPEECH_MODEL`, `SPEECH_API_KEY`, `SPEECH_TIMEOUT_MS` (default 15 s). Unset: nothing changes and the browser's recognition is used (phases 1–2).
- **Flow:** the staff app records the microphone in memory (`libs/voice` `recordUntilQuiet`: stops after a quiet moment, 12 s at most, a 6 s wait for speech), sends it as base64 JSON through a server action to `POST /api/v1/voice/transcribe` (permission `voice.use`, 20 a minute per person, 650 KB at most), which calls the speech server through the `SPEECH_TO_TEXT` port (`apps/api/src/app/voice`: `WhisperHttpSpeechToText`, `UnconfiguredSpeechToText`) and returns only text. The text is then read exactly like typed words (heard line, numbered patient results). The browser never contacts the speech server.
- **Audit and privacy:** `voice.transcribe` is audited with size, language and outcome only — never the audio or the words. Nothing is stored. The recognizer is given a fixed vocabulary prompt of the application's own terms, never anything about a person.
- **Engine choice:** `GET /voice/status` answers `server` or `browser`; the microphone appears once it is known. With `server` the note says audio goes to the organization's own server, and spoken patient names need no second acknowledgement (they stay inside the organization). A custom role must be given `voice.use` (migration `0161` grants it to every built-in role holding `assistant.ask` or `patient.search`); without it a person falls back to the browser's recognition.
- **Failure:** an unreachable or refusing speech server is `422 speech_unavailable` ("Type the question instead"); nothing falls back to the browser silently, because that would send the audio somewhere the organization chose not to.
- **Not built:** streaming recognition (the whole short recording is sent once), speaker identification, a bundled speech server in the self-host compose file.

**To remove phase 3 only:** delete `apps/api/src/app/voice`, its lines in `app.module.ts`, `SPEECH_*` in the configuration, `voice.use` (a new migration removing the permission) and `app/(staff)/voice-actions.ts`; the voice module then uses the browser engine alone. To remove voice as a whole, see above.

## Phase 4 — dictation into the consultation note

A microphone beside each section of an editable consultation note (Subjective, Objective, Assessment, Plan; `apps/staff/.../clinic/encounters/[id]/note-editor.tsx`).

- **Only with your own speech server.** Clinical words are never handed to a browser company's recognition: with the browser engine (no `SPEECH_URL`) the dictation buttons are not shown at all. `DictationButton` in `libs/voice` has no browser path.
- **Transcription only.** Nothing is summarised, coded, diagnosed or filled in. The recognizer is given a neutral prompt (`DICTATION_PROMPT`: clinical speech in English or Filipino), never anything about the patient or the consultation.
- **Route:** `POST /api/v1/voice/dictate` — permissions `voice.use` and `encounter.write`, 10 a minute per person, one clip up to 45 seconds (it ends after a 2.5 s pause) and 4,000 characters of text; audited `voice.dictate` with size, language and outcome only, never the audio or the words. Longer clips take the speech server longer: raise `SPEECH_TIMEOUT_MS` (default 15 s) if yours is slow.
- **Into the field, not the record.** The words are inserted at the caret (or replace a selection) with spacing and a capital after a sentence end (`insertDictation`), and are **selected** so what was added is plain to see; a note under the field says to read and correct it before signing. Dictating saves nothing and signs nothing: the draft, signing, amendments and revision history work exactly as for typed text. A result that would pass the 20,000-character limit is refused with a message, never cut off. Read-only (signed) notes show no microphone.
- **Layout words:** "new line" and "new paragraph" (and "bagong linya", "bagong talata") become line breaks. Punctuation is left to the recognizer: "period" is also clinical language ("menstrual period"), so it is never a command.
- **Not built:** voice commands that edit a note ("delete the last sentence"), dictation into diagnoses, orders or prescriptions (those are structured and stay typed), an ambient scribe that summarises a conversation, medical-vocabulary biasing beyond the neutral prompt. Accuracy for drug names, doses and Filipino medical speech must be measured with your own clinicians before relying on it; always read what was dictated.

## Speech server in the self-host kit

`infrastructure/self-host` has an optional `speech` service (profile `voice`, Speaches CPU image) that the API reaches through `SPEECH_URL`; see its README.

## Ported from the RentFlow voice packages

A comparison with the rental project's `voice-core` / `voice-react` (D:\codespaces\commercial\rental) led to four changes here:

- **Number words** (`spokenNumbers`): "thirty", "twenty one" or "twenty-one" become 30 and 21 in a spoken question (Ask chat), so a period reads as typed. Single digit words are left as spoken ("one" may be a choice or a pronoun); hundreds and above are not converted.
- **Spoken wording** (`toSpeakable`): an answer read aloud says "₱1,234.50" as pesos and centavos, "12%" as "12 percent" and the privacy mask "<5" as "fewer than 5", and drops markup. The text on screen is unchanged.
- **Voice choice** (`voice` in the preference, `chooseVoice`): default, female or male. A browser does not say which a voice is, so the kind is read from its name (a list in `voice-choice.ts` of common Windows, macOS, Android and Chrome voices); with no voice of the kind in the language, the default voice's pitch is shifted instead. Best effort: check it on the devices you use.
- **Confirmation rule, not code:** RentFlow's adapter lets an answer _propose_ a change that the person must confirm on screen. Nothing here changes data by voice, so there is nothing to confirm and no unused code was added. If voice ever has to change a record, it must follow that rule: the app shows what will happen, and runs it only after a click on screen through the ordinary authorized route, never from the transcript alone.

Not ported: the wake phrase (push-to-talk makes it unnecessary), RentFlow's cloud speech default (audio stays on the organization's own server or the browser), and its adapter interface (this module serves one application; extract an interface when a second one needs it).

## Measuring it

`pnpm voice:eval <folder>` (`tools/voice-eval`, `libs/voice/src/evaluation.ts`) runs recorded test phrases through the API's own voice routes and the question reader and reports word errors, key terms heard and phrases understood, per group. See `docs/runbooks/voice-evaluation.md`. It is development tooling and not part of the staff app; removing the voice module removes `libs/voice/src/evaluation.ts`, so delete `tools/voice-eval` and its script with it.
