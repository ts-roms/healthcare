# 1. Getting started

**What this is for.** This chapter covers the basics every staff member needs: how to sign in (including the verification code from an authenticator app), how to
choose your organization and facility, how to find your way around, what the dashboard shows, how on-screen statuses and times work, and how to sign out safely.

**Who uses it.** Everyone who uses the staff app: receptionists, nurses, physicians, dentists, medical technologists, pathologists, phlebotomists, pharmacists,
cashiers, inventory officers, records officers and administrators. Patients use a different app, MyHealth (see [Patient portal](12-patient-portal.md)).

## How to sign in

1. Open the staff app. If you are not signed in, you see the **Staff sign-in** page.
2. Enter your **Email** and **Password**, then select **Sign in**.
3. If you belong to more than one organization, the page asks you to choose one. Pick it from **Organization** ("Choose where you are working…"), enter your
   **Password** again and select **Sign in**.
4. If your account uses two-step verification, the page says "Enter the 6-digit code from your authenticator app." Type the current code in **Verification
   code** (or one of your recovery codes) and select **Verify and sign in**. Do this within 5 minutes. After that the attempt expires and you start again with your password.
5. You land on the **Dashboard**. If you were opening a specific page when you were asked to sign in, you usually go back to that page.

> Two-step verification uses a TOTP authenticator app on your phone. Turn it on under **My account** (below). If your organization requires it and yours is
> not on yet, every page shows **Set up two-step verification** after you sign in: set it up there, and the page you asked for opens.

## How to choose your facility

Much of the work is kept per facility: the queue, appointments, charges and invoices, the laboratory workbench, stock and patient registration. The app sends
the facility you choose with everything you do.

1. Find the facility selector in the top bar, next to the bell icon. It shows **Select facility…** until you choose one.
2. Pick your facility. The page reloads for that facility.

- If your organization has only one active facility, it is selected for you when you sign in.
- Your choice is kept until you sign out. It is cleared when you sign out.
- The selector appears on tablet-sized and larger screens only. On a phone-sized window, widen the window or use a larger screen to switch facility.
- Screens that need a facility show a yellow note, for example "Select your facility in the top bar first." Registration says "Patients are registered at a
  facility."
- The selector lists the facilities where you hold a role (all of them if your role covers the whole organization). If you don't see a facility selector
  at all, you have no role in any active facility. Ask your administrator.

## How to find your way around

The **sidebar** on the left lists the modules you may use, in sections: **Today** (Queue, Appointments, Calendar), **Patients** (Patients, Patient messages,
Telemedicine), **Clinical** (Consultations, Care plans, Referrals, Laboratory, Dental, Pharmacy), **Operations** (Billing, Inventory, Records, Disease
reporting, Management) and **Engagement** (Communications, Outreach). **Settings** and **Help** stay at the bottom. It is built from your permissions, so two
people can see different menus. On a small screen, open it with the menu button (**Open navigation**) at the top left. On a wide screen, the round button on the
sidebar's edge narrows it to icons; your choice is remembered in this browser.

- **Dashboard** is always shown.
- A module with several pages (for example **Laboratory** or **Billing**) shows them as **tabs** under the top bar. Tabs you cannot open are not listed (for
  example **Quality control** needs `lab.qc.read`), and a number on a tab (such as **Critical results**) counts what is waiting for you.
- A module whose pages are all out of reach is not shown at all. **Doctors** and **Waiting list** are tabs of **Appointments**; **Prescriptions** is a tab of
  **Consultations**.
- **Settings** gathers every configuration page in one place: your organization (company, facilities, service points, staff users, roles), security and privacy
  (sign-in security, data privacy, consent wording, patient QR codes, audit log, compliance, integrations), scheduling, and each module's own settings
  (procedures, vaccines, laboratory catalog, billing prices, inventory catalog, and so on). A menu on the left lists the ones you may open; on a phone it is a
  **Settings section** list above the page. Settings appears when at least one of those pages is open to you, and each page still needs its own permission. In this
  manual, **Settings → Staff users** means the **Staff users** page in that menu.
- A menu entry for a module that is not built yet would lead to a page that says "This module is part of the platform roadmap and is not built
  yet." No entry in the current menu leads there.
- **Help** at the bottom of the menu opens this manual. A search box at the top of every Help page finds the sections whose heading or text
  contains all the words you type, best matches first, each with the chapter and a passage; select one to open it. The round help button at the bottom-right corner of every page (on a phone, and for everyone who can use the assistant's **Ask**, the lifebuoy button in the top bar) opens a small **Need a hand?**
  window instead: the chapter about the screen you are on comes first (**About this screen**), then every chapter, and **Open the user manual**
  opens the manual's contents page. Press Escape or the × to close it. Hover over the button or move to it with the keyboard to see its name.

What each default role usually sees in the sidebar, besides **Dashboard**:

| Role                       | Modules in the sidebar                                                                                                                                                                    |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Organization administrator | Patients, Appointments, Queue, Consultations, Care plans, Referrals, Laboratory, Dental, Telemedicine, Billing, Pharmacy, Inventory, Communications, Disease reporting, Records, Settings |
| Physician, Dentist         | Patients, Appointments, Queue, Clinic, Laboratory, Dental, Telemedicine, Communications, Disease reporting                                                                                |
| Nurse                      | Patients, Appointments, Queue, Clinic, Laboratory, Dental, Telemedicine, Pharmacy, Inventory                                                                                              |
| Dental assistant           | Patients, Appointments, Queue, Clinic, Laboratory, Dental, Telemedicine, Inventory                                                                                                        |
| Receptionist               | Patients, Appointments, Queue, Telemedicine, Billing, Communications                                                                                                                      |
| Medical records officer    | Patients, Appointments, Clinic, Laboratory, Disease reporting, Records                                                                                                                    |
| Medical technologist       | Patients, Laboratory, Inventory                                                                                                                                                           |
| Pathologist, Phlebotomist  | Patients, Laboratory                                                                                                                                                                      |
| Pharmacist                 | Patients, Pharmacy, Inventory                                                                                                                                                             |
| Cashier                    | Patients, Billing                                                                                                                                                                         |
| Inventory officer          | Inventory                                                                                                                                                                                 |
| Auditor                    | Dashboard only                                                                                                                                                                            |

Your organization may give you a custom role, or more than one role, so your menu can differ. Seeing a menu entry does not mean you can do everything in it:
buttons you may not use are hidden, and the server checks every action again. The full list of roles and permissions is in
[Administration](13-administration.md).

## How to use the top bar

From left to right:

- **Search box** ("Search patients: name, patient no. or mobile…"). Type a patient's name, patient number or mobile number and press Enter. You go to the **Patients**
  search results. Press the `/` key anywhere (outside a text field) to jump to the search box. See [Patients](02-patients.md).
- **Facility selector** (see above).
- **Go to** (the ⌘ button, or **Ctrl+K**; **⌘K** on a Mac) — type where you want to go or what you want to do. See below.
- **Bell** — your in-app notifications. A number on the bell shows how many are unread ("99+" above 99).
- **Account menu** (your initials) — shows your name, email and organization, and has **My account** (see below), **Company settings** (when you may open them) and **Log out**.

## How to go to a screen or a patient by typing (Ctrl+K)

Press **Ctrl+K** (**⌘K** on a Mac) anywhere, or select the **⌘** button in the top bar, and type what you want, in a few words:

| You type                                 | You are offered                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| `book Reyes tomorrow`                    | **Book an appointment** for each patient named Reyes, with tomorrow already chosen |
| `Santos billing`, `check in Santos`      | That patient's billing page, or a walk-in check-in for them                        |
| `appointments friday`, `calendar nov 25` | The day board or the calendar on that day                                          |
| `lab verify`, `stock expiring`           | The laboratory's Verify worklist, the expiring stock                               |
| `Reyes` or a patient number              | The patients found, to open their record                                           |
| `settings assistant`, `audit`            | A Settings page                                                                    |

Use **↑ ↓** to choose and **Enter** to open, or click; **Esc** closes it. Days can be written as _today_, _tomorrow_, _yesterday_
(also _ngayon_, _bukas_, _kahapon_), a weekday (the next one), _Nov 25_ or _2026-11-25_. Other words it knows include _bill_, _labs_,
_history_, _vaccines_, _dental_, _360_, _timeline_ and _edit_ for a patient.

It only offers screens and actions you may open, and it changes nothing by itself: every result is a link. It reads your words with fixed word
lists, not artificial intelligence, so if it does not understand, use **Search patients for …** at the bottom, the menu, or Help. Each search
for patients is recorded in the audit log, as when you search from the top bar.

## How to see everything the assistant suggests

The assistant's suggestions appear on the screens they are about (stock on **Inventory**, missing charges on **Billing**, and so on). To see them all
in one place:

1. In the menu, under **Assistant**, choose **Suggestions**. The **Overview** shows, for each area you may open, its most pressing suggestions and
   how many of its checks are turned on at your facility.
2. Choose an area's tab (**Stock**, **Billing**, **Clinic today**, **Laboratory**, **Pharmacy**, **Outreach**, **Security and compliance**) to see
   all its suggestions, each check you may read with **On** or **Off**, and a link to the screen where you act.
3. Answer a suggestion as you would on its screen: **Why?** shows what it is based on, its link opens the screen, and **Dismiss** or **Not useful**
   hides it from you for 14 days, here and on that screen.

You see only the areas and checks your role can read; others that are turned on are counted, never named. Checks that read a consultation, a
patient's dental record or a prescription speak only on that screen: the Overview lists them with their state. The assistant runs fixed rules
and simple statistics over your organization's own records; it never changes a record, and nothing is sent outside the system. An administrator
turns checks on under **Settings → Assistant** ([Administration](13-administration.md#how-to-turn-on-the-assistants-suggestions)).

## How to ask the assistant a question

**Ask** answers everyday questions about your clinic's figures — no-shows, patients seen, waiting times, laboratory turnaround, revenue,
collections, what is owed, stock running low or expiring, what to order, today's appointments, who is waiting, the laboratory's work today — from
the screens that already show them.

1. In the menu, under **Assistant**, choose **Ask** (`/assistant/ask`).
2. Type your question in your own words, for example _No-shows last week_, _Revenue this month vs last month_ or _What is running low?_, and select
   **Ask**. You can name a period (_today_, _yesterday_, _last week_, _this month_, _in October_, _last 30 days_, _from Nov 1 to 15_; also _ngayon_,
   _kahapon_, _noong Oktubre_) and a comparison (_vs last month_, _compared to last year_). Or select one of the examples above the box (one per
   question you can ask). The box stays at the bottom of the screen while you read a long answer.
3. Read the answer. It repeats the question, the dates and the facility it used — check them — then gives one sentence, the figures (with the period
   compared and how each changed, by an arrow and in words), **How this was calculated**, and a link to the screen with the full figures.
4. To keep a question, select **Save** beside **Ask**. **Your questions**, on the left, lists your saved questions and the ones you asked lately;
   select one to ask it again with fresh figures. The star saves or stops saving, × removes one, **Clear recent** forgets the recent ones (saved ones
   stay) and **New question** clears the answer for the next question.

You can also ask from any screen, like a chat: select the round **Ask** button at the bottom-right corner (on a computer or tablet; it takes the
place of the help button, which is then in the top bar). Type your question and press Enter, or select one of the examples. Your question appears on
the right and the answer below it, as on the Ask page; select a link in an answer to open its screen (the chat closes and keeps the conversation
until you open it again). **New chat** starts over, the arrows make the chat larger (and smaller again), the **Ask** page in the Assistant menu opens the
Ask page (for saved questions and **Answer for all facilities I report on**), and × or Escape closes the chat. The conversation is forgotten when you reload the page; questions answered are kept in **Your questions** as
usual.

Good to know:

- Ask answers only what your role can already open. If a question reads figures you cannot open (for example the management dashboard), the answer
  says so and shows nothing; the questions offered to you are the ones you may ask.
- Tick **Answer for all facilities I report on** for dashboard questions about every facility you report on; other questions answer for the
  facility selected in the top bar.
- Ask reads your words with fixed word lists, not artificial intelligence. If it does not recognise a question it says so and keeps your words in
  the box: try the examples' wording. If your words fit two questions, it asks which one you meant.
- Ask never answers about a patient. To find a patient, use **Patients** or the search box.
- Your words are not kept, and they never appear in the address bar or the audit log. Only the question found, its dates, comparison and facility
  are kept in **Your questions** (until you remove them), and each answer is recorded in the audit log without your words.

## How to change your password or turn on two-step verification

Open the **Account menu** (your initials in the top bar) and choose **My account** (`/account`).

- **Password:** enter your current password, then the new one twice (at least 12 characters, not repetitive), and click **Change password**.
  You stay signed in here; every other session of yours is signed out.
- **Two-step verification:** click **Turn on**. In an authenticator app on your phone (for example Google Authenticator or Microsoft
  Authenticator), add an account with the setup key shown (on a phone you can open it directly in the app). Type the 6-digit code the app shows
  and click **Turn on**. The page then shows your 10 **recovery codes** — only this once. Write them down or print them, keep them away from your
  phone, and click **I have saved them**. From then on, signing in also asks for a code. Each code works once: if a code is refused, wait for the
  next one the app shows. To turn it off, click **Turn off…** and enter your password and a current code (or a recovery code). If your
  organization requires two-step verification, the page says so and it cannot be turned off.
- **My signature** (practitioners only): draw your signature in the box with a finger, a pen or the mouse and click **Save signature**; **Remove it** takes it away.
  When your clinic prints signatures, the medical certificates and referral letters you issue from then on carry it above your name.
- **Recovery codes:** without your phone, type a recovery code instead of the 6 digits when signing in; each works once. **My account** shows how
  many are left. **New recovery codes…** (your password and a code from the app) makes a new set, and the old ones stop working.

**Forgot your password?** On the sign-in page, select **Forgot your password?**, enter the email you sign in with and select **Send me a link**. Open
the link in the email within 30 minutes (it works once), enter the new password twice — and, if you use two-step verification, a code from your app or a recovery code —
then **Save new password**. You are signed out everywhere and sign in with the new password.

If you lose your phone and have no recovery codes left, ask your administrator to **reset** your two-step verification. You are signed out, and you set it up again at your next sign-in.
If the email does not arrive, your administrator can give you a temporary password in person. After signing in with it, every page shows **Choose your
own password**: enter the temporary password, then your new one twice, and select **Choose this password**.

## How to read your notifications

Selecting the bell opens **Notifications** (`/notifications`). These are messages the platform sent you inside the app, such as laboratory notices, quality
events and staff messages. The latest 100 are kept.

1. Unread messages have a **New** badge.
2. Select **Open** to mark a message read and go to the page it is about.
3. Select **Mark read** to mark it read without leaving the list.

When there are none, the page says "No notifications."

**Notifications in this browser.** Below the list, where the platform offers it, you can turn on short notices in this browser so you see a new
notification even with the app in another tab: select **Turn on notifications in this browser** and allow them when the browser asks. A notice
says only what kind of thing is waiting (a critical result, a referral, a records request, a quality notice) and opens the page; it never names a
patient, a number or a result. Free-text messages from colleagues stay in the app. You can have up to five browsers, remove any with **Remove**,
and check with **Send me a test**. If notifications are blocked for this site, allow them in your browser's settings first. Removing every browser
turns them off. Under **Which notices reach your browsers**, untick a kind of notice (records requests, MyHealth messages, referrals, laboratory
results, laboratory quality events, document safety, scheduled reports) to stop it showing in your browsers; it still arrives in the app. Tick it
again to turn it back on. The test notice is always sent.

## How to use the dashboard

The **Dashboard** (`/`) greets you by name ("Good morning", "Good afternoon" or "Good evening" by the facility's clock) and shows the date, your organization and
the selected facility. What you see depends on your permissions and needs a selected facility.

- **Register patient** and **Check in patient** buttons (with `patient.register`, and with `clinic.queue.manage` and `patient.search`).
- **Figures** (with `clinic.dashboard.read`; select one to open its screen): **Appointments** (with how many arrived and how many did not come),
  **Waiting** (with the average wait), **Longest wait** (red with a warning icon from 30 minutes, with the patient and ticket when you may open the
  queue), **With provider** and **Seen** (compared with the same weekday last week).
- **Cashier figures and panels** (with `billing.charge.read`; the day's collections need `billing.report.read`): **To invoice** (patients with charges
  waiting and the amount), and for someone who has no clinic figures also **Balances owed**, **Collected today** and **Invoices today**; the panels **To invoice**
  (each patient with **Create invoice**), **Balances owed** (the largest unpaid invoices) and **Collected today** by payment method. **Create invoice**
  and **End-of-day report** buttons sit at the top.
- **Queue now** (with the queue permission): how many are **Waiting**, in **Triage**, **Ready**, **With provider** and **Done**; **Open queue** opens the board.
- **Needs attention**: the urgent and soon things of the day, each with a tag (**Urgent**, **Soon**, **Info**, **Setup**) and a button to where it is dealt
  with. The chips **All**, **Patients**, **Lab** and **Setup** narrow the list. It shows, for example, a patient waiting 30 minutes or more ("Call now"),
  unsigned consultations, patients who left without being seen, overdue care-plan activities, critical laboratory results not yet acknowledged, tests
  past their turnaround time, samples not yet collected and the laboratory quality items — and, under **Setup**, a laboratory licence that was never
  recorded and practitioners without a staff account or a licence number (for those who may change practitioners). When nothing needs attention it
  says so. The orange and red numbers are only for reading the day; the system decides nothing from them.
- **Next up** (or **Your next patients** if your account is linked to a practitioner): today's next appointments with the practitioner and reason, and
  **Checked in**, **N min late** or **Expected**; **Full schedule** opens the appointments.
- **Laboratory** (with laboratory permissions): the four steps **To collect**, **Awaiting results**, **Awaiting sign-off** and **Released today**, the
  average turnaround, what was released and rejected today, and **STAT open** when there is one. Select a step to open that stage of the worklist.
  Quality staff also see the laboratory quality items under **Needs attention**. See [Laboratory](06-laboratory.md) and
  [Laboratory quality](07-laboratory-quality.md).
- **Calendar**: the month with a bar under each day for how full it is — the appointments holding a slot against the slots the schedules offer, after leave and
  closures: **Light**, **Busy** (from 40 %) or **Nearly full** (from 80 %); a day without a schedule has no bar. The arrows move by month and **Today** comes back. Under it,
  today's appointments and open slots, and **Open day**.
- **This week**: the appointments of each day from Monday (Sunday too when it has any), today in the dark bar, and how many follow-ups fall due in the
  next 7 days (**Review** opens the recall list).

The small **Live** indicator under your name tells you how the figures update:

| Indicator              | Meaning                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| **Live**               | Changes appear as they happen.                                             |
| **Connecting…**        | The live connection is starting.                                           |
| **Updates every 15 s** | The live connection is not available; the page refreshes every 15 seconds. |

## How statuses, dates and times are shown

- **Status is never shown by colour alone.** Every clinical status has a colour, an icon and a word, for example **Critical high** with a warning icon. Read the
  word, not just the colour.
- **Allergy statements are precise.** "No known allergies" appears only after someone recorded that review with the patient. A patient never asked shows
  "Allergies not recorded — ask the patient". If you may not see clinical data, you see "Allergies: no access". Never read a missing allergy badge as "no
  allergies".
- **Dates** are written like `27 Sep 2026`. **Times** use the 24-hour clock (`14:05`) in the time zone of the facility you selected (Asia/Manila unless your organization set another for that facility; also Asia/Manila
  before you select one). Birth dates and due dates are calendar
  dates and do not shift.
- **Money** is in Philippine pesos (₱).
- **Demo data.** A screen marked **Demo** with a yellow "Demo data." banner shows sample patients only. It is a design preview, is not connected to the patient
  record, and saves nothing. The patient 360 preview (`/preview/patient-360`) is such a screen. Never use it for real patients.
- **Tab titles never show patient names** (for example "Patient record"), to protect privacy on shared screens and in browser history.

## How to sign out

1. Open the **Account menu** (your initials at the right end of the top bar) and choose **Log out**.
2. You return to the sign-in page. Your session is ended on the server and your facility choice is cleared.

Always sign out of a shared workstation. The staff app does not sign you out after a period of inactivity.

## How sessions end

- While you work, your session renews itself in the background. You do not need to do anything.
- A session ends when you sign out, when your password is changed, when an administrator suspends your access, or when it reaches its maximum age (14 days by
  default; your organization's deployment can set this). The next action then takes you to sign-in with the note "Your session ended. Sign in again to
  continue."
- If the server is busy or down, you may see "The patient record service is busy". Your session is still active and the page retries by itself every 10
  seconds (the bar under the message fills until the next try). You can also select **Try again now**.

## Rules the system enforces

- Passwords must have at least 12 characters.
- A new password is checked against passwords known from data breaches elsewhere. If it is one of them you see "This password has appeared
  in a data breach elsewhere" — choose a different one. If the check cannot be done right now you see "We couldn't check this password right
  now" — nothing was changed; try again in a few minutes.
- After 5 wrong attempts in a row (wrong password or wrong verification code), the account is locked for 15 minutes.
- Sign-in and other credential requests are rate limited (about 10 a minute from one device).
- The sign-in page never tells you whether an email exists, so a typo in your email gives the same message as a wrong password.
- Every action is checked on the server with your permissions and facility, even if a button is visible.
- The live queue and laboratory updates reach you only if you may see the queue or the laboratory at that facility.

## Troubleshooting / common messages

| Message                                                                             | Meaning                                                                           | What to do                                                                                       |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Enter your email and password.                                                      | A field was empty.                                                                | Fill in both fields.                                                                             |
| Invalid email or password                                                           | The email or password is wrong (or the email is unknown).                         | Check your email for typos and try again. After 5 failures the account locks for 15 minutes.     |
| Too many failed attempts. Try again later.                                          | The account is locked after repeated failures.                                    | Wait 15 minutes. If it keeps happening, tell your administrator.                                 |
| This account is disabled                                                            | Your user account is disabled.                                                    | Contact your administrator.                                                                      |
| Your account has no active organization access                                      | Your membership in the organization is suspended or ended.                        | Contact your administrator.                                                                      |
| You belong to more than one organization. Choose one and enter your password again. | Your email is a member of several organizations.                                  | Choose the organization and re-enter your password.                                              |
| Enter the 6-digit code from your authenticator app.                                 | The code field is empty or not 6 digits.                                          | Type the current 6-digit code.                                                                   |
| Invalid verification code                                                           | The code was wrong or too old.                                                    | Wait for a new code in your app and try again. Check that your phone's clock is correct.         |
| Your sign-in attempt expired. Enter your password again.                            | More than 5 minutes passed between password and code.                             | Start again from the password.                                                                   |
| Your session ended. Sign in again to continue.                                      | You were signed out (expired, signed out elsewhere, password changed, suspended). | Sign in again.                                                                                   |
| Select your facility in the top bar first.                                          | This screen works per facility.                                                   | Choose your facility in the top bar.                                                             |
| Could not switch facility.                                                          | The facility change did not save.                                                 | Reload the page and try again.                                                                   |
| The patient record service is busy                                                  | The server is overloaded or unavailable.                                          | Wait; the page retries every 10 seconds.                                                         |
| You do not have permission to perform this action                                   | Your role does not include this action here.                                      | Ask your administrator if you need it. The reference code "(ref …)" helps them find the request. |
| The server could not be reached. Try again.                                         | Network problem between the app and the server.                                   | Check your connection and retry.                                                                 |

Many error messages end with "(ref xxxxxxxx)". Give that reference to your administrator or IT support when you report a problem.

## Related chapters

- [Patients](02-patients.md)
- [Appointments and queue](03-appointments-and-queue.md)
- [Laboratory](06-laboratory.md)
- [Patient portal (MyHealth)](12-patient-portal.md)
- [Administration](13-administration.md)
- [Glossary and FAQ](14-glossary-and-faq.md)

## Asking by voice

In Chrome and Edge, a **microphone** button appears beside the question box of **Ask** (the round Ask button at the bottom-right corner) and in the **Go to** box (Ctrl+K). The first time, a short note explains that your browser's own speech service handles the audio and may send it to the browser's company, so speak only questions about figures, never a patient's name or details; choose English or Filipino and select **Understood, start**, then allow the microphone when the browser asks.

1. Select the microphone and speak, for example "no-shows last week". It stops when you stop speaking; select it again to stop sooner.
2. When you stop speaking the question is sent by itself and answered. If you would rather always check before sending, turn off **Send a spoken question when I stop speaking** under **My account → Voice**.
3. An answer to a question you spoke is also read aloud (the sentence, never a patient), with amounts said as pesos and percentages in words. Under **My account → Voice** you can turn this off (**Read answers aloud**) and choose your language and the **Default**, **Female** or **Male** voice, and select **Hear it** to try it. The voices come from your device: if it has none of the kind you chose, the default voice is spoken higher or lower instead.
   Spoken numbers from ten to ninety-nine become digits in the box ("last thirty days" is asked as "last 30 days").

The microphone does not appear when your browser has no speech recognition: type the question instead.

### Opening a patient by voice

In the **Go to** box (Ctrl+K) the microphone also understands patients. The first time, a stronger note explains that a spoken name is heard by your browser's speech service, which may send the audio to the browser's company: use it only where your organization allows this and where others cannot overhear. Then say what you would type, for example "open Reyes labs", "book Santos tomorrow" or "billing Cruz". A patient number is understood when you say its digits ("zero zero four two").

The results appear with the patient number, age, sex and **date of birth**, so two patients with the same name can be told apart. Results are numbered: select the microphone and say "two" or "the second one" to open that result, or open one with the keyboard or mouse as usual. Nothing opens until you choose, except a screen named on its own: say "open billing", "billing reports", "reports" (the management dashboard) or "appointments" and that screen opens at once, when you may open it and only one screen has that name. A name with a patient or a day ("billing Cruz", "appointments Friday") is listed instead. Your administrator may also have added phrases of their own (for example "cashier" for Billing); they work the same way, and in the Ask chat a phrase such as "inventory report" gives several answers at once. Patient searches by voice are recorded in the audit trail like typed ones.

When your organization has its own speech server, the microphone sends your voice there instead of to your browser's company: the first-use note says so, and there is no separate step for patient names. The microphone then listens until you stop speaking (up to about twelve seconds) and shows **Reading what you said…** before the words appear. If the speech server cannot be reached, you are asked to type the question.
