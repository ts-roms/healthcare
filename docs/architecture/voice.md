# Voice (Ask by voice) — phases 1 and 2

A removable module, `libs/voice` (`@healthcare/voice`, `scope:shared`, `type:ui`): speak a question, check what was heard, hear a short answer.

## What it is — and is not

- **An input and output layer.** The words heard go into the same box a person types in. The existing readers (`/assistant/ask/interpret`, the command bar's `parseCommand`) and the existing permission-checked routes do everything else. Nothing new reads figures; nothing is stored about the audio or the words (the Ask rules still apply: the words are read and dropped).
- **No model, no cost.** Recognition is the browser's own (`SpeechRecognition`, Chrome and Edge; hidden where missing) and answers are read with `speechSynthesis`. The browser's speech service may send the audio to the browser's company; the first use explains this and asks for an acknowledgement (stored in this browser only, with the language and the "read answers aloud" switch — `libs/voice/src/preference.ts`, never a word that was said). Phase 1 questions are about figures; the notice asks people not to speak patient names. Before real patient use, replace recognition with a self-hosted engine (Whisper) behind the same hook.
- **Checked before it runs.** In the Ask chat the heard words wait in the box ("Heard: … Check it, then send"), with "Did you mean…?" chips for near misses of words the questions use (`likelyMishearings`: nothing is replaced alone). In the command bar they fill the box and results appear; nothing opens until one is chosen.
- **Spoken answers** only for questions asked by voice, only an answered card's own `sentence` (worded by the API, no patient), and `Volume` toggle to mute. A new question or reply cancels earlier speech.
- Not built (phases 3+): reading record contents aloud, wake word, dictation, self-hosted recognition.

## Phase 2 — patient navigation by voice

- **Where:** the command bar only (Ctrl+K). The Ask chat stays figures-only (`VoiceInput scope="figures"`). The command bar uses `scope="patients"`.
- **What is new:** the heard phrase is read by the existing `parseCommand` ("open Reyes labs", "book Santos tomorrow", "billing Cruz") and the existing audited patient search (`patient.search`, five results, permissions of each action unchanged). Runs of spoken digits become digits (`spokenDigits`: "zero zero four two" → "0042", for a patient number). Results show the birth date beside number, age and sex to tell namesakes apart; while spoken, results are numbered 1–6 and saying "two" or "the second one" (`chosenOption`, English and Filipino) opens that result. A choice is recognised only while results are listed and only when the words are nothing but a choice, so a name is never taken for one. Nothing opens by itself: a name alone only lists matches.
- **Stronger acknowledgement:** names reach the browser's speech service. `scope="patients"` requires a separate acknowledgement (`patientNames` in the browser's voice preference) before the microphone starts. It says the service may send audio to the browser's company, to use it only where the organization allows and where others cannot overhear. No audio and no spoken words are kept here; the patient search is audited exactly as a typed one.
- **Nothing is spoken back about a patient.** Answers read aloud stay figure sentences from Ask.
- **Before real patient use:** whether the organization allows spoken names to reach a third-party service is its decision (register in `docs/security/compliance-dependencies.md`); the recommended step is self-hosted recognition (Whisper) behind `useSpeechRecognition`.

## How it is separated

| Piece                                                                    | Where                                                                      |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Recognition, speech, preference, mishearing helpers, `VoiceInput` button | `libs/voice/src` (knows nothing of the API, patients or the app)           |
| The staff app's only import of it                                        | `apps/staff/src/components/voice-slot.tsx`                                 |
| Uses                                                                     | `ask-chat.tsx` (mic, speak toggle, heard line) and `command-bar.tsx` (mic) |

**To remove voice:** delete `libs/voice`; remove `@healthcare/voice` from `apps/staff/package.json` and `transpilePackages` in `apps/staff/next.config.ts`; remove `libs/voice/**/*` from `nx.json`'s exclude list; replace `voice-slot.tsx` with stubs (`VoiceInput` → `null`, `mishearingsFor` → `[]`, `correctWord` → input, `useVoiceAnswers` → no-ops); run `pnpm install`. Nothing in the API or database changes in either direction (no migration, no permission).

## Tests

`libs/voice/src/*.test.ts` (transcript cleaning, near-miss suggestions, preference storage). Recognition itself needs a real microphone and browser: checked by hand (Chrome: allow the microphone, ask "no-shows last week", check the heard line, send, hear the answer).
