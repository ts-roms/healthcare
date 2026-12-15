import { ModulePage } from "@/components/module-page";
import { ShieldCheckIcon, ShieldOffIcon } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, CardTitle } from "@healthcare/ui/primitives";
import { api } from "@/lib/api/client";
import { can, getSession } from "@/lib/api/session";
import type { MyPractitionerSignature, StaffTourSetting } from "@/lib/api/types";
import { PasswordForm, RecoveryCodesSettings, TwoStepSettings } from "./account-forms";
import { MySignature } from "./my-signature";
import { TourSetting } from "./tour-setting";
import { VoiceSettings } from "@/components/voice-slot";

export const metadata = { title: "My account" };

/** The signed-in person's own sign-in settings: password and two-step verification. */
export default async function AccountPage() {
  const session = await getSession();
  // Practitioners draw their own signature for the certificates and letters they issue.
  const signature = can(session, "encounter.read") ? await api<MyPractitionerSignature>("/me/practitioner-signature").catch(() => null) : null;
  const tourOffered = await api<StaffTourSetting>("/organization/tour-setting")
    .then((s) => s.enabled)
    .catch(() => true);
  return (
    <ModulePage title="My account" description={`${session.user.displayName} · ${session.user.email} · ${session.organization.name}`}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-table">
            <p className="text-muted-foreground">Changing it signs you out everywhere else; this session stays signed in.</p>
            <PasswordForm />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Two-step verification</CardTitle>
            {session.user.mfaEnabled ? (
              <Badge variant="success" className="ml-auto">
                <ShieldCheckIcon aria-hidden /> On
              </Badge>
            ) : (
              <Badge variant="neutral" className="ml-auto">
                <ShieldOffIcon aria-hidden /> Off
              </Badge>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-table">
            <p className="text-muted-foreground">
              With it on, signing in also asks for a 6-digit code from an authenticator app on your phone, so a stolen password alone is not enough.
            </p>
            {session.mfaPolicy.required && !session.mfaPolicy.exempt ? (
              <p className="font-medium">Your organization requires two-step verification for staff.</p>
            ) : null}
            <TwoStepSettings enabled={session.user.mfaEnabled} required={session.mfaPolicy.required && !session.mfaPolicy.exempt} />
            {session.user.mfaEnabled ? <RecoveryCodesSettings remaining={session.user.recoveryCodesRemaining} /> : null}
          </CardContent>
        </Card>
        {signature?.practitioner ? (
          <Card>
            <CardHeader>
              <CardTitle>My signature</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-table">
              <MySignature mine={signature} />
            </CardContent>
          </Card>
        ) : null}
        <VoiceSettings className="lg:col-span-2" />
        <TourSetting offered={tourOffered} permissions={session.permissions} />
      </div>
    </ModulePage>
  );
}
