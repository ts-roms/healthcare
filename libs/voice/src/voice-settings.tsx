"use client";

import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle, Label, NativeSelect, Switch } from "@healthcare/ui/primitives";
import { useSpeechOutput } from "./use-speech-output";
import { useVoicePreference } from "./use-voice-preference";
import type { VoiceChoice } from "./voice-choice";

const SAMPLE = "Revenue this month was ₱12,345.50, up 8% on last month.";

/**
 * A person's voice settings for this browser (a card for a settings page): the language they speak, whether answers are
 * read aloud and in which voice, with a button to hear it. Stored in this browser only, like the rest of the voice
 * preference; nothing said is stored.
 */
export function VoiceSettings({ className }: { className?: string }) {
  const [preference, setPreference] = useVoicePreference();
  const { supported, speak, cancel } = useSpeechOutput(preference.language, preference.voice);
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Voice</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 text-table">
        <p className="text-muted-foreground">
          These choices are kept in this browser only. Microphones appear in Ask and in the Go to box where your browser or your organization&apos;s speech
          server can listen.
        </p>
        <div className="grid gap-1.5 md:max-w-xs">
          <Label htmlFor="voice-language">Language you speak</Label>
          <NativeSelect
            id="voice-language"
            value={preference.language}
            onChange={(e) => setPreference({ language: e.target.value === "fil-PH" ? "fil-PH" : "en-PH" })}
          >
            <option value="en-PH">English</option>
            <option value="fil-PH">Filipino</option>
          </NativeSelect>
        </div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Label htmlFor="voice-speak" className="text-body font-medium">
              Read answers aloud
            </Label>
            <p className="mt-1 text-meta text-muted-foreground">Only the answer to a question you asked by voice is read, never a patient&apos;s details.</p>
          </div>
          <Switch id="voice-speak" checked={preference.speak} onCheckedChange={(on) => setPreference({ speak: on })} />
        </div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <Label htmlFor="voice-autosend" className="text-body font-medium">
              Send a spoken question when I stop speaking
            </Label>
            <p className="mt-1 text-meta text-muted-foreground">
              In Ask. If a word looks mis-heard, the question waits in the box for you to check it. Opening a patient by voice always waits for you.
            </p>
          </div>
          <Switch id="voice-autosend" checked={preference.autoSend} onCheckedChange={(on) => setPreference({ autoSend: on })} />
        </div>
        {supported ? (
          <div className="grid gap-1.5 md:max-w-xs">
            <Label htmlFor="voice-choice">Answer voice</Label>
            <NativeSelect
              id="voice-choice"
              value={preference.voice}
              disabled={!preference.speak}
              onChange={(e) => setPreference({ voice: e.target.value as VoiceChoice })}
            >
              <option value="default">Default voice</option>
              <option value="female">Female voice</option>
              <option value="male">Male voice</option>
            </NativeSelect>
            <p className="text-meta text-muted-foreground">
              Voices come from your device. If it has none of the kind you choose, the default voice is spoken higher or lower instead.
            </p>
            <div>
              <Button type="button" variant="outline" size="sm" disabled={!preference.speak} onClick={() => speak(SAMPLE)} onBlur={cancel}>
                <Volume2Icon aria-hidden /> Hear it
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
