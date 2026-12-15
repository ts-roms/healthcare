"use client";

import * as React from "react";
import { PlusIcon, Trash2Icon } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  NativeSelect,
  RadioGroup,
  RadioGroupTile,
  toast,
} from "@healthcare/ui/primitives";
import type { AskCompare, VoiceCommand, VoiceCommandStep } from "@/lib/api/types";
import { periodsFor } from "@/lib/voice-commands";
import { useServerAction } from "@/lib/use-server-action";
import { saveVoiceCommand } from "./actions";

type Question = { id: string; title: string; period: "none" | "now" | "day" | "range"; comparable: boolean };
type Screen = { href: string; label: string };
const MAX_STEPS = 6;

/** The administrator's commands: those set up, each changeable or switched off, and a form to add one. */
export function CommandsClient({ commands, questions, screens }: { commands: VoiceCommand[]; questions: Question[]; screens: Screen[] }) {
  const [editing, setEditing] = React.useState<string | null>(null);
  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Add a command</CardTitle>
        </CardHeader>
        <CardContent>
          <CommandForm key={`new-${commands.length}`} questions={questions} screens={screens} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Your commands</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2">
          {commands.length === 0 ? <p className="text-table text-muted-foreground">No commands yet.</p> : null}
          {commands.map((c) => (
            <div key={`${c.id}-${c.version}`} className="rounded-md border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-table">
                  <span className="font-medium">&quot;{c.phrase}&quot;</span> {c.kind === "screen" ? "opens" : "runs"}{" "}
                  <span className="font-medium">{c.title}</span>
                  {c.kind === "report" ? (
                    <span className="text-muted-foreground">
                      {" "}
                      ({c.steps.map((s) => questions.find((q) => q.id === s.questionId)?.title ?? s.questionId).join(", ")})
                    </span>
                  ) : null}
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant={c.active ? "success" : "neutral"}>{c.active ? "On" : "Off"}</Badge>
                  {c.kind === "report" && c.active ? (
                    <a href={`/assistant/voice-commands/${c.id}/export`} download className="text-table text-primary hover:underline">
                      Download CSV
                    </a>
                  ) : null}
                  <Button type="button" size="sm" variant="outline" onClick={() => setEditing(editing === c.id ? null : c.id)}>
                    {editing === c.id ? "Close" : "Change"}
                  </Button>
                </div>
              </div>
              {editing === c.id ? (
                <div className="mt-3 border-t pt-3">
                  <CommandForm existing={c} questions={questions} screens={screens} onDone={() => setEditing(null)} />
                </div>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function CommandForm({ existing, questions, screens, onDone }: { existing?: VoiceCommand; questions: Question[]; screens: Screen[]; onDone?: () => void }) {
  const [phrase, setPhrase] = React.useState(existing?.phrase ?? "");
  const [title, setTitle] = React.useState(existing?.title ?? "");
  const [kind, setKind] = React.useState<"screen" | "report">(existing?.kind ?? "report");
  const [href, setHref] = React.useState(existing?.href ?? "");
  const [steps, setSteps] = React.useState<VoiceCommandStep[]>(existing?.steps.length ? existing.steps : [{ questionId: "" }]);
  const { pending, run } = useServerAction({ refreshOnFailure: true });
  const id = (name: string) => `${existing?.id ?? "new"}-${name}`;
  const question = (qid: string) => questions.find((q) => q.id === qid);

  const setStep = (index: number, change: Partial<VoiceCommandStep>) => setSteps((all) => all.map((s, i) => (i === index ? { ...s, ...change } : s)));

  const submit = (active: boolean) => {
    const common = { phrase, title: title.trim() || (kind === "screen" ? screens.find((s) => s.href === href)?.label : undefined) || phrase.trim(), active };
    const form =
      kind === "screen"
        ? ({ ...common, kind: "screen", href } as const)
        : ({
            ...common,
            kind: "report",
            steps: steps
              .filter((s) => s.questionId)
              .map((s) => ({ questionId: s.questionId, ...(s.period ? { period: s.period } : {}), ...(s.compare ? { compare: s.compare } : {}) })),
          } as const);
    run(
      () => saveVoiceCommand(form, existing ? { id: existing.id, version: existing.version } : undefined),
      existing ? (active ? "Command saved" : "Command switched off") : "Command added",
      () => {
        if (!existing) {
          setPhrase("");
          setTitle("");
          setHref("");
          setSteps([{ questionId: "" }]);
        }
        onDone?.();
      },
    );
  };

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (kind === "screen" && !href) return toast.error("Choose a screen.");
        if (kind === "report" && !steps.some((s) => s.questionId)) return toast.error("Add at least one question.");
        submit(existing ? existing.active : true);
      }}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor={id("phrase")}>When someone says</Label>
          <Input
            id={id("phrase")}
            value={phrase}
            onChange={(e) => setPhrase(e.target.value)}
            maxLength={80}
            autoComplete="off"
            placeholder="e.g. inventory report"
            required
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={id("title")}>Called</Label>
          <Input
            id={id("title")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            autoComplete="off"
            placeholder="Same as the screen, or the phrase"
          />
        </div>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-table font-medium">Then</legend>
        <RadioGroup value={kind} onValueChange={(v) => setKind(v === "screen" ? "screen" : "report")} className="flex flex-wrap gap-2">
          <RadioGroupTile value="report">Run a report</RadioGroupTile>
          <RadioGroupTile value="screen">Open a screen</RadioGroupTile>
        </RadioGroup>
      </fieldset>
      {kind === "screen" ? (
        <div className="grid gap-1.5 md:max-w-md">
          <Label htmlFor={id("screen")}>Screen</Label>
          <NativeSelect id={id("screen")} value={href} onChange={(e) => setHref(e.target.value)} placeholder="Choose a screen…">
            {screens.map((s) => (
              <option key={s.href} value={s.href}>
                {s.label}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : (
        <div className="grid gap-3">
          {steps.map((s, index) => {
            const q = question(s.questionId);
            const periods = q ? periodsFor(q.period) : [];
            return (
              <div key={index} className="grid items-end gap-2 md:grid-cols-[2fr_1fr_1fr_auto]">
                <div className="grid gap-1.5">
                  <Label htmlFor={id(`q${index}`)}>Question {index + 1}</Label>
                  <NativeSelect
                    id={id(`q${index}`)}
                    value={s.questionId}
                    onChange={(e) => setStep(index, { questionId: e.target.value, period: undefined, compare: undefined })}
                    placeholder="Choose a question…"
                  >
                    {questions.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor={id(`p${index}`)}>Period</Label>
                  <NativeSelect
                    id={id(`p${index}`)}
                    value={s.period ?? ""}
                    disabled={periods.length === 0}
                    onChange={(e) => setStep(index, { period: e.target.value || undefined })}
                    emptyText="Not needed"
                  >
                    {periods.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor={id(`c${index}`)}>Compare with</Label>
                  <NativeSelect
                    id={id(`c${index}`)}
                    value={s.compare ?? ""}
                    disabled={!q?.comparable}
                    onChange={(e) => setStep(index, { compare: (e.target.value || undefined) as AskCompare | undefined })}
                    emptyText="Not available"
                  >
                    <option value="">Nothing</option>
                    <option value="previous">The period before</option>
                    <option value="last-year">The same dates last year</option>
                  </NativeSelect>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove question ${index + 1}`}
                  disabled={steps.length === 1}
                  onClick={() => setSteps((all) => all.filter((_, i) => i !== index))}
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </div>
            );
          })}
          <div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={steps.length >= MAX_STEPS}
              onClick={() => setSteps((all) => [...all, { questionId: "" }])}
            >
              <PlusIcon aria-hidden /> Add a question
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending || !phrase.trim()}>
          {existing ? "Save" : "Add command"}
        </Button>
        {existing ? (
          <Button type="button" variant="outline" disabled={pending} onClick={() => submit(!existing.active)}>
            {existing.active ? "Switch off" : "Switch on"}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
