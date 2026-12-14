import { redirect } from "next/navigation";
import { StaffSettingsPage } from "@/components/settings-page";
import { api } from "@/lib/api/client";
import { can, getSession } from "@/lib/api/session";
import type { AskQuestion, VoiceCommand } from "@/lib/api/types";
import { commandScreens } from "@/lib/command-bar";
import { CommandsClient } from "./commands-client";

export const metadata = { title: "Assistant commands" };

export default async function AssistantCommandsPage() {
  const session = await getSession();
  if (!can(session, "assistant.configure")) redirect("/");
  const [commands, questions] = await Promise.all([api<VoiceCommand[]>("/assistant/voice-commands/manage"), api<AskQuestion[]>("/assistant/ask/questions")]);
  // The screens offered are the ones the administrator may open; each person is still held to their own permissions when they use a command.
  const screens = commandScreens(session.permissions, { platformAdmin: session.user.isPlatformAdmin }).map((s) => ({ href: s.href, label: s.label }));

  return (
    <StaffSettingsPage
      group="Organization"
      title="Assistant commands"
      description="Your own phrases for opening a screen or running a report of figures, in the Go to box and the Ask chat."
      details={[
        'A command is a phrase and what it does. Staff say it with the microphone or type it exactly, with or without "open" in front.',
        "A screen command opens that screen, and only for people who may open it.",
        'A report command asks Ask\'s questions one after another (up to six), for example "inventory report": what is low, what is expiring. Each figure is read with the permissions of the person who asked, so a person who may not see revenue is told so and the rest is answered.',
        "Reports show counts, amounts and item names: never a patient. A phrase made only of numbers is refused, because numbers are read as patient numbers.",
        "Every change is recorded in the audit log. A command is switched off, not deleted; a switched-off phrase can be used again.",
      ]}
    >
      <CommandsClient
        commands={commands}
        questions={questions.map((q) => ({ id: q.id, title: q.title, period: q.period, comparable: q.comparable }))}
        screens={screens}
      />
    </StaffSettingsPage>
  );
}
