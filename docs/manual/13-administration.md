# 13. Administration

**What this is for.** This chapter is for the people who set up and look after the platform for an organization: which roles exist and what each may do by
default, how staff accounts, roles, facilities and departments are managed, where each configurable setting lives, how the audit trail works, and the data
privacy points administrators should know.

**Who uses it.** Organization administrators, IT staff who support them, records officers and auditors. Other staff can read the roles section to understand
why a button or menu is missing.

> A few administration tasks still have **no screen in the staff app**: defining diagnosis coding systems, and changing or retiring a role once created.
> They are done through the platform's REST API (`/api/v1`, documented at `/api/docs` on the API server) by someone with the right permission. There is no way
> yet for an administrator to reset another person's password (two-step verification can be reset: see "Two-step verification for staff" below).

## Roles and default permissions

Access is granted by **roles**. A role is a named set of **permissions**. A person can hold several roles; their permissions add up.

A role can be granted:

- **organization-wide** — it applies at every facility; or
- **for one facility** — it applies only while that facility is selected in the top bar; or
- **for one department** of a facility.

The platform ships these system roles. Organizations can also create their own roles (see below).

| Role                       | Intended for                                                                                                                                                 |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Organization administrator | Full administrative access within the organization. Holds every permission.                                                                                  |
| Physician                  | Clinical access to patient records: document, sign, amend, prescribe, order laboratory tests.                                                                |
| Dentist                    | A physician's clinical access plus dental examinations, charting, treatment plans, procedures, imaging.                                                      |
| Nurse                      | Clinical support: triage and vitals, allergies, care plans, specimen collection, dispensing, stock.                                                          |
| Dental assistant           | Dental chairside support: dental record and imaging; clinical support like a nurse.                                                                          |
| Receptionist               | Front desk: registration and lookup, appointments, queue, portal invitations, PhilHealth answers.                                                            |
| Medical records officer    | Maintains patient records and documents; reviews imported records; DOH case reports.                                                                         |
| Medical technologist       | Laboratory specimen handling, result entry and verification, QC entry.                                                                                       |
| Pathologist                | Laboratory result approval, release and correction; catalog and quality management.                                                                          |
| Phlebotomist               | Specimen collection.                                                                                                                                         |
| Pharmacist                 | Dispensing from prescriptions; pharmacy stock.                                                                                                               |
| Cashier                    | Billing: charges, invoices, discounts, payments, deposits, PhilHealth claim preparation.                                                                     |
| Inventory officer          | Stock receiving, issuing, counts and write-offs; inventory catalog; purchase orders.                                                                         |
| Auditor                    | Read-only access to the audit trail.                                                                                                                         |
| Waiting-room display       | A screen in the waiting area: called tickets and rooms only (`clinic.queue.display`), nothing else.                                                          |
| Patient kiosk              | A self-service kiosk in the waiting area: sessions, identification and check-in only (`kiosk.session.use`), no patient records. One account per kiosk.       |
| Kiosk print agent          | The small program that prints kiosk tickets: claims ticket jobs and reports the printer's state (`kiosk.print.agent`), nothing else. One account per agent.  |
| Instrument gateway         | The on-site program that passes analyzer results to the laboratory for review (`lab.instrument.message.submit`), nothing else; it refuses a broader account. |

Holding a permission is not always enough. Starting or signing an encounter, prescribing and recording dental work also need the user's account to be linked to
an active **practitioner** of an allowed profession (for example, dental recording needs profession `dentist`). Only the responsible practitioner may sign an
encounter.

The tables below list every permission in the platform and which system roles hold it by default. The **Organization administrator** holds all of them and is
not repeated. A dash (—) means only the organization administrator has it by default.

### Organization, users and audit

| Permission            | What it allows                                                                                               | Default roles (besides Organization administrator)                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `audit.read`          | View the audit trail                                                                                         | Auditor                                                                                                                                                                     |
| `organization.manage` | Manage organization settings, facilities and departments                                                     | —                                                                                                                                                                           |
| `organization.read`   | View organization, facilities and departments                                                                | Auditor, Dental assistant, Dentist, Inventory officer, Medical records officer, Medical technologist, Nurse, Pathologist, Pharmacist, Phlebotomist, Physician, Receptionist |
| `role.manage`         | Create and edit organization roles                                                                           | —                                                                                                                                                                           |
| `user.manage`         | Create staff users, grant and revoke roles                                                                   | —                                                                                                                                                                           |
| `user.mfa.manage`     | Require two-step verification for staff, exempt integration accounts, reset a member's two-step verification | —                                                                                                                                                                           |
| `user.read`           | View staff users and their role assignments                                                                  | —                                                                                                                                                                           |

### Patients and documents

| Permission                         | What it allows                                                                                                 | Default roles (besides Organization administrator)                                                                                                       |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `document.archive`                 | Archive documents                                                                                              | Medical records officer                                                                                                                                  |
| `document.read`                    | Download documents                                                                                             | Dental assistant, Dentist, Medical records officer, Nurse, Physician                                                                                     |
| `document.upload`                  | Upload documents                                                                                               | Dental assistant, Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                       |
| `notification.manage`              | Resend a message to a patient that was not sent, or cancel one not yet sent (communication log)                | Receptionist                                                                                                                                             |
| `notification.read`                | View the communication log and patients' communication history                                                 | Dentist, Medical records officer, Physician, Receptionist                                                                                                |
| `notification.send`                | Send notifications to patients and staff                                                                       | Receptionist                                                                                                                                             |
| `outside-result.read`              | View results from outside laboratories and hospitals filed on a patient's record                               | Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                                         |
| `outside-result.record`            | File a result from an outside laboratory or hospital and mark a filing entered in error                        | Medical records officer, Nurse, Physician, Receptionist                                                                                                  |
| `outside-result.review`            | Record that a filed outside result has been read by a clinician, and list the filings awaiting review          | Dentist, Physician                                                                                                                                       |
| `outside-result.submission.manage` | Answer outside results sent by patients: open the report, file it on the record or decline it with a reason    | Medical records officer                                                                                                                                  |
| `patient.consent.manage`           | Record patient consent and communication preferences                                                           | Dental assistant, Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                       |
| `patient.identifier.reveal`        | See government and insurance identifiers in full instead of masked                                             | Cashier, Medical records officer, Receptionist                                                                                                           |
| `patient.merge`                    | Merge a duplicate patient record into the surviving record, and undo a merge                                   | Medical records officer                                                                                                                                  |
| `patient.message.manage`           | Reply to patients in MyHealth, start conversations, assign, close and reopen them                              | Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                                         |
| `patient.message.read`             | Read patients' MyHealth conversations                                                                          | Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                                         |
| `patient.portal.manage`            | Invite patients to the patient portal and disable portal accounts                                              | Medical records officer, Receptionist                                                                                                                    |
| `patient.portal.proxy.manage`      | Give, and end, a guardian's or caregiver's access to another patient's MyHealth after checking their authority | Medical records officer, Receptionist                                                                                                                    |
| `patient.qr.issue`                 | Issue, print and revoke a patient's QR code                                                                    | Medical records officer, Nurse, Receptionist                                                                                                             |
| `patient.read`                     | View a patient's registration record                                                                           | Cashier, Dental assistant, Dentist, Medical records officer, Medical technologist, Nurse, Pathologist, Pharmacist, Phlebotomist, Physician, Receptionist |
| `patient.records-request.manage`   | Review patients' records requests: share documents or decline with a reason                                    | Medical records officer                                                                                                                                  |
| `patient.register`                 | Register new patients                                                                                          | Dental assistant, Dentist, Nurse, Physician, Receptionist                                                                                                |
| `patient.search`                   | Search the patient index (minimal result fields)                                                               | Cashier, Dental assistant, Dentist, Medical records officer, Medical technologist, Nurse, Pathologist, Pharmacist, Phlebotomist, Physician, Receptionist |
| `patient.update`                   | Update patient demographics, contacts and identifiers                                                          | Dental assistant, Dentist, Medical records officer, Nurse, Physician, Receptionist                                                                       |

### Clinic (appointments, queue, triage, encounters)

| Permission              | What it allows                                                                                                       | Default roles (besides Organization administrator)                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `allergy.manage`        | Record and update allergies and allergy reviews                                                                      | Dental assistant, Dentist, Nurse, Physician                                        |
| `appointment.manage`    | Book, confirm, reschedule, cancel appointments and manage the waitlist                                               | Dentist, Physician, Receptionist                                                   |
| `appointment.read`      | View appointments, schedules and availability                                                                        | Dental assistant, Dentist, Medical records officer, Nurse, Physician, Receptionist |
| `calendar.manage`       | Add calendar events, change or cancel one's own, and invite clinicians                                               | Dentist, Nurse, Physician, Receptionist                                            |
| `calendar.read`         | View the facility calendar (meetings, events and blocked time) beside appointments                                   | Dental assistant, Dentist, Medical records officer, Nurse, Physician, Receptionist |
| `clinic.configure`      | Manage practitioners, schedules, rooms, visit types, coding systems and closures                                     | —                                                                                  |
| `clinic.dashboard.read` | View the clinic dashboard                                                                                            | Dental assistant, Dentist, Nurse, Physician, Receptionist                          |
| `clinic.queue.display`  | Show the waiting-room display (called tickets and rooms, how many wait)                                              | Receptionist, Waiting-room display                                                 |
| `clinic.queue.manage`   | Check patients in and move them through the queue                                                                    | Dental assistant, Dentist, Nurse, Physician, Receptionist                          |
| `clinic.queue.read`     | View the facility queue                                                                                              | Dental assistant, Dentist, Nurse, Physician, Receptionist                          |
| `clinic.triage.write`   | Record triage assessments and vital signs                                                                            | Dental assistant, Dentist, Nurse, Physician                                        |
| `clinical.read`         | View clinical summaries: allergies, vital signs, problem list                                                        | Dental assistant, Dentist, Medical records officer, Nurse, Physician               |
| `encounter.amend`       | Amend signed encounters                                                                                              | Dentist, Physician                                                                 |
| `encounter.read`        | View encounters, notes and diagnoses                                                                                 | Dental assistant, Dentist, Medical records officer, Nurse, Physician               |
| `encounter.sign`        | Sign (complete) encounters                                                                                           | Dentist, Physician                                                                 |
| `encounter.write`       | Start encounters, write notes, record diagnoses                                                                      | Dentist, Physician                                                                 |
| `procedure.record`      | Record a procedure performed outside a consultation, under a queue visit (catalogue entries the organization allows) | Nurse, Physician                                                                   |

### Patient kiosks and waiting-room screens

| Permission                  | What it allows                                                                                                          | Default roles (besides Organization administrator) |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `kiosk.device.manage`       | Register, rename, put into maintenance or disable kiosks and waiting-room screens                                       | —                                                  |
| `kiosk.device.read`         | See the facility's kiosks and screens and whether they are online                                                       | Receptionist                                       |
| `kiosk.print.agent`         | Act as a kiosk print agent: claim ticket print jobs of the facility and report their result and the printer's state     | Kiosk print agent                                  |
| `kiosk.print.reprint`       | Print a kiosk ticket again, with a reason                                                                               | Receptionist                                       |
| `kiosk.registration.review` | Review registrations submitted at a kiosk: approve, link to an existing patient, or reject                              | Receptionist                                       |
| `kiosk.session.use`         | Act as a patient self-service kiosk: open patient sessions, identify, submit a registration, check in and take a ticket | Patient kiosk                                      |

### Immunizations

| Permission            | What it allows                                                                                | Default roles (besides Organization administrator) |
| --------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `immunization.read`   | View a patient's immunization history and the vaccine catalogue                               | Dentist, Medical records officer, Nurse, Physician |
| `immunization.record` | Record doses given, not given or reported, add a reaction, and mark a record entered in error | Nurse, Physician                                   |

The vaccine catalogue is changed with `clinic.configure`. Give `immunization.record` to other staff who vaccinate (for example midwives or
pharmacists) through your own roles, as your policy allows.

### Patient history

| Permission       | What it allows                                                                                                                                                                  | Default roles (besides Organization administrator) |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `history.read`   | View a patient's past procedures and conditions, medications taken, family and social history (substance use and sexual history also need `encounter.write`)                    | Dentist, Medical records officer, Nurse, Physician |
| `history.record` | Record past procedures and conditions, medications taken (and mark them stopped), family history and its review, new social history versions, and mark entries entered in error | Dentist, Nurse, Physician                          |

Who sees the private parts of the social history follows `encounter.write`; change it through your own roles, as your data protection officer
advises.

### Prescriptions and care plans

| Permission              | What it allows                                                      | Default roles (besides Organization administrator)                               |
| ----------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `care-plan.manage`      | Create and update care plans, goals and activities                  | Dental assistant, Dentist, Nurse, Physician                                      |
| `care-plan.read`        | View care plans and due follow-ups                                  | Dental assistant, Dentist, Medical records officer, Nurse, Physician             |
| `prescription.cancel`   | Cancel prescriptions                                                | Dentist, Physician                                                               |
| `prescription.dispense` | Dispense prescribed items from stock and reverse mistaken dispenses | Nurse, Pharmacist                                                                |
| `prescription.issue`    | Issue and replace prescriptions                                     | Dentist, Physician                                                               |
| `prescription.read`     | View prescriptions                                                  | Dental assistant, Dentist, Medical records officer, Nurse, Pharmacist, Physician |

### Telemedicine

| Permission             | What it allows                                                    | Default roles (besides Organization administrator)        |
| ---------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| `telemedicine.conduct` | Start, join, end and escalate online consultations                | Dentist, Physician                                        |
| `telemedicine.read`    | View the online consultation queue and pre-consult questionnaires | Dental assistant, Dentist, Nurse, Physician, Receptionist |

### Laboratory

| Permission                      | What it allows                                                                                               | Default roles (besides Organization administrator)                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `lab.catalog.manage`            | Manage the laboratory catalog, reference ranges, panels and facility laboratory policy                       | Pathologist                                                                                                           |
| `lab.critical.manage`           | Document the communication of critical laboratory results                                                    | Medical technologist, Pathologist                                                                                     |
| `lab.dashboard.read`            | View the laboratory dashboard                                                                                | Medical technologist, Pathologist                                                                                     |
| `lab.instrument.message.submit` | Submit analyzer result messages (HL7 v2 / ASTM) for review, for the instrument gateway's integration account | Instrument gateway                                                                                                    |
| `lab.order.cancel`              | Cancel laboratory orders and order items                                                                     | Dentist, Physician                                                                                                    |
| `lab.order.create`              | Order laboratory tests                                                                                       | Dentist, Medical technologist, Physician                                                                              |
| `lab.order.read`                | View laboratory orders, specimens and worklists                                                              | Dental assistant, Dentist, Medical records officer, Medical technologist, Nurse, Pathologist, Phlebotomist, Physician |
| `lab.result.amend`              | Correct released laboratory results (creates a new version)                                                  | Pathologist                                                                                                           |
| `lab.result.approve`            | Approve (authorize) laboratory results                                                                       | Pathologist                                                                                                           |
| `lab.result.enter`              | Enter laboratory results                                                                                     | Medical technologist                                                                                                  |
| `lab.result.read`               | View laboratory results                                                                                      | Dental assistant, Dentist, Medical records officer, Medical technologist, Nurse, Pathologist, Physician               |
| `lab.result.release`            | Release approved laboratory results                                                                          | Pathologist                                                                                                           |
| `lab.result.verify`             | Verify laboratory results                                                                                    | Medical technologist, Pathologist                                                                                     |
| `lab.specimen.collect`          | Collect specimens (assigns accession numbers)                                                                | Dental assistant, Medical technologist, Nurse, Phlebotomist                                                           |
| `lab.specimen.receive`          | Receive specimens in the laboratory                                                                          | Medical technologist                                                                                                  |
| `lab.specimen.reject`           | Reject specimens and request recollection                                                                    | Medical technologist                                                                                                  |

### Laboratory quality

| Permission      | What it allows                                                               | Default roles (besides Organization administrator) |
| --------------- | ---------------------------------------------------------------------------- | -------------------------------------------------- |
| `lab.qc.enter`  | Enter QC runs, corrective actions and instrument maintenance and calibration | Medical technologist, Pathologist                  |
| `lab.qc.manage` | Manage QC materials, lots and targets, and instruments                       | Pathologist                                        |
| `lab.qc.read`   | View laboratory quality control, instruments and their logs                  | Medical technologist, Pathologist                  |

### Dental

| Permission                     | What it allows                                                                       | Default roles (besides Organization administrator) |
| ------------------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `dental.chart.write`           | Record dental examinations and chart teeth                                           | Dentist                                            |
| `dental.imaging.read`          | Open dental radiographs and photos                                                   | Dental assistant, Dentist                          |
| `dental.imaging.release`       | Share dental images with the patient in MyHealth, and withdraw them                  | Dentist                                            |
| `dental.imaging.upload`        | Add dental radiographs and photos                                                    | Dental assistant, Dentist                          |
| `dental.procedure.record`      | Record performed dental procedures                                                   | Dentist                                            |
| `dental.record.read`           | View the dental record: chart, examinations, treatment plans, procedures, image list | Dental assistant, Dentist, Nurse, Physician        |
| `dental.record.write`          | Correct the dental record: mark examinations, procedures and images entered in error | Dentist                                            |
| `dental.settings.manage`       | Manage the dental procedure catalog and tooth notation                               | —                                                  |
| `dental.treatment-plan.manage` | Propose dental treatment plans and record the patient's decision                     | Dentist                                            |

### Billing

| Permission                  | What it allows                                                          | Default roles (besides Organization administrator) |
| --------------------------- | ----------------------------------------------------------------------- | -------------------------------------------------- |
| `billing.charge.capture`    | Add manual charges and cancel uninvoiced charges                        | Cashier                                            |
| `billing.charge.read`       | View charges, invoices and payments                                     | Cashier, Receptionist                              |
| `billing.credit-note.issue` | Issue credit notes against issued invoices (with a reason)              | —                                                  |
| `billing.debit-note.issue`  | Issue debit notes against issued invoices (with a reason)               | —                                                  |
| `billing.deposit.record`    | Record patient deposits and apply deposit or credit balance to invoices | Cashier                                            |
| `billing.discount.apply`    | Apply discounts, including statutory discounts with evidence            | Cashier                                            |
| `billing.invoice.issue`     | Prepare and issue invoices, set payer coverage                          | Cashier                                            |
| `billing.invoice.void`      | Void issued invoices (with a reason)                                    | —                                                  |
| `billing.payment.record`    | Record patient payments                                                 | Cashier                                            |
| `billing.pricelist.manage`  | Manage billable services, prices, payers and discount rules             | —                                                  |
| `billing.refund.issue`      | Refund payments (with a reason)                                         | —                                                  |
| `billing.report.read`       | View billing reports (collections, receivables)                         | Cashier                                            |

### PhilHealth

| Permission                      | What it allows                                                                     | Default roles (besides Organization administrator) |
| ------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------- |
| `philhealth.claim.submit`       | Prepare PhilHealth claims from issued invoices and request their submission        | Cashier                                            |
| `philhealth.eligibility.manage` | View and record PhilHealth eligibility checks, and request them through an adapter | Cashier, Receptionist                              |
| `philhealth.settings.manage`    | Record facility PhilHealth accreditation numbers                                   | —                                                  |

### Inventory

| Permission                           | What it allows                                                                   | Default roles (besides Organization administrator)                           |
| ------------------------------------ | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `inventory.adjust`                   | Adjust counts and write off stock (with a reason)                                | Inventory officer                                                            |
| `inventory.catalog.manage`           | Manage items, suppliers, storage locations and reorder levels                    | Inventory officer                                                            |
| `inventory.controlled-register.read` | Read and export the register of controlled items                                 | Inventory officer, Pharmacist                                                |
| `inventory.move`                     | Receive, issue and transfer stock                                                | Dental assistant, Inventory officer, Medical technologist, Nurse, Pharmacist |
| `inventory.procurement.approve`      | Approve submitted purchase orders (never one you submitted)                      | —                                                                            |
| `inventory.procurement.manage`       | Draft, submit, cancel and close purchase orders; receive deliveries against them | Inventory officer                                                            |
| `inventory.read`                     | View stock, lots, movements, low-stock and expiry lists                          | Dental assistant, Inventory officer, Medical technologist, Nurse, Pharmacist |
| `inventory.valuation.read`           | View stock values and the cost of stock received, used and written off           | Inventory officer                                                            |

### Assistant

| Permission                | What it allows                                                                               | Default roles (besides Organization administrator)                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `assistant.use`           | See and answer the assistant's suggestions on screens you can already use                    | Cashier, Dentist, Inventory officer, Medical technologist, Nurse, Pathologist, Pharmacist, Physician, Receptionist |
| `assistant.ask`           | Ask the assistant questions about figures your role can already open (**Assistant → Ask**)   | Cashier, Dentist, Inventory officer, Medical technologist, Nurse, Pathologist, Pharmacist, Physician, Receptionist |
| `assistant.configure`     | Turn suggestion rules on or off for the organization or a facility, and set their thresholds | —                                                                                                                  |
| `assistant.insights.read` | See how often each rule's suggestions were accepted and dismissed                            | —                                                                                                                  |

### Records, reporting and integrations

| Permission                    | What it allows                                                                                                      | Default roles (besides Organization administrator) |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `doh.report.manage`           | Review disease case reports: confirm, record as reported, dismiss, submit                                           | Dentist, Medical records officer, Physician        |
| `doh.settings.manage`         | Configure reportable conditions and the facility's DOH health facility code                                         | —                                                  |
| `integration.exchange.manage` | Review outbound integration exchanges: see failures, re-queue stalled ones, record a resolution                     | —                                                  |
| `interop.fhir.import`         | Submit FHIR R4 content for import (received into the review queue, never into the record; audited)                  | —                                                  |
| `interop.fhir.import.review`  | Review FHIR imports: view received content, match the patient, accept or reject entries (audited)                   | Medical records officer                            |
| `interop.fhir.read`           | Read patient records through the FHIR R4 interface (whole-record export; audited)                                   | —                                                  |
| `management.dashboard.read`   | View the management dashboard and download its tables (aggregate figures; revenue also needs `billing.report.read`) | —                                                  |
| `management.report.manage`    | Schedule weekly or monthly management reports for named recipients (produced with the scheduler's own permissions)  | —                                                  |
| `crm.read`                    | View outreach segments and campaigns, preview who matches a segment (audited)                                       | Medical records officer                            |
| `crm.segment.manage`          | Define outreach segments from non-clinical criteria                                                                 | —                                                  |
| `crm.campaign.manage`         | Draft, submit and cancel outreach campaigns                                                                         | —                                                  |
| `crm.campaign.approve`        | Approve an outreach campaign written by someone else                                                                | —                                                  |

**Things to notice in the defaults:**

- Several powerful actions are held only by the organization administrator: voiding invoices, refunds, credit and debit notes, price lists, DOH settings,
  PhilHealth settings, dental settings, clinic configuration, approving purchase orders, integration review, FHIR read and import, and all user, role and
  organization management. Grant them to a custom role if someone else must do them.
- The facility selector lists the facilities where a person holds a role (every facility for an organization-wide role). It does not need
  `organization.read`, so a cashier-only user can choose their facility.
- The **Auditor** role reads the audit trail at **Settings → Audit log** (see below).

## How to set who signs consent forms

Under **Clinic → Procedures → Signing consent forms**: tick **A parent or guardian signs for a patient under this age** and give the age (18 is a
reference until your organization confirms its own); tick **Patients and guardians sign requested forms in MyHealth** to let staff ask patients to
sign online; and set how many days a request stays open. Your organization decides these. The system applies them and decides nothing about who may
sign for whom: a guardian signs in MyHealth only through the access you recorded for them (**Guardians and caregivers** on the patient record).

## How to print practitioners' signatures on certificates and referral letters

Under **Settings → Signatures**, tick **Print the practitioner's signature on medical certificates and referral letters** and save. Each practitioner draws their
own signature under **My account**; documents issued from then on carry it above their name. It is a mark on the page, not a digital signature: the system
records who issued each document either way. Documents already issued keep what they printed. Whether to print signatures is your organization's decision.

## How staff accounts are managed

**Settings → Staff users** (`/admin/users`, needs `user.read`; changes need `user.manage`) lists everyone in the organization with their status,
two-step verification, roles (and where each applies) and last sign-in. Every change below is audited.

1. **Add a person:** click **Add staff member**, enter their work email and the name to show. If the email is new to the platform, also set a **first
   password** (at least 12 characters) and give it to them in person; someone who already has an account keeps their own password. You are taken to their
   page to give them a role — without one they can sign in but see nothing.
2. **Grant a role:** on the person's page, under **Grant a role**, choose the role and **Where**: organization-wide, one facility, or one department of a
   facility. Click **Grant**. Roles containing permissions you do not hold yourself are not offered.
3. **Revoke a role:** click **Revoke…** next to it, give the reason and confirm. Revoked assignments are kept in history.
4. **Suspend or reactivate:** click **Suspend…** (or **Reactivate…**), give the reason and confirm. Suspension signs the person out everywhere at once. You
   cannot suspend yourself.

**Settings → Roles** (`/admin/roles`, needs `user.read`) shows every role and its permissions. With `role.manage`, **New role…** creates your
organization's own role: a name, a key (lower-case letters, digits and underscores), an optional description, and the permissions — only those you hold
yourself can be ticked. **Edit…** on one of your organization's own roles changes its name, description and permissions together (with an optional
reason for the audit trail): permissions you do not hold yourself are greyed out and stay as they are, the key never changes, and everyone holding the
role gets the new permissions at their next page — nobody needs to sign in again. If someone else saved the same role meanwhile, the screen asks you to
reload. Built-in roles cannot be edited. There is no delete: to retire a role, revoke it from each person under **Staff users**.

**Rules for granting access:**

- Nobody can grant a role, or create a role, containing permissions they do not hold themselves ("You cannot grant permissions you do not hold").
- A user's permissions are recalculated on every request, so a grant or revocation takes effect at their next action. The sidebar updates on the next page
  load.
- To link a staff account to a practitioner (needed to sign encounters, prescribe and record dental work), use the clinic set-up calls below.

**Passwords and two-step verification.** Each person changes their own password and turns two-step verification on or off under **My account** (click
their name in the top bar; see [Getting started](01-getting-started.md)). Changing a password signs out the person's other sessions. Staff who forget their
password can reset it themselves with **Forgot your password?** on the sign-in page (a link to their sign-in email; the platform's `STAFF_BASE_URL` must be
set). Two-step verification can be required for everyone (below).

**Temporary password** (needs `user.manage`; check who they are in person first): on the person's page, under **Account**, select **Reset password…**.
Enter a **Temporary password** (at least 12 characters) twice and a **Reason** (for example "forgot password, confirmed in person"), then **Set temporary
password**. Give it to them directly — never by email or chat. They are signed out everywhere, a lockout is cleared, and their page shows **Temporary
password**. When they sign in with it, every page asks them to **Choose your own password** first. It is audited with your reason. You cannot reset your
own account, and an account also used in another organization can only be reset by a platform administrator ("This account is also used outside your
organization").

## Two-step verification for patients (MyHealth)

The same page (**Settings → Sign-in security**) has a card **Two-step verification for patients**: how many active MyHealth accounts have it on
and how many do not. Patients can always turn it on themselves (chapter 12). To require it:

1. Click **Require it for patients…**, choose the date from which it is required — at least a week ahead, so patients see the notice first — give a
   reason if you like, and click **Require**. Until that date MyHealth shows patients the date; from it a patient without two-step verification can sign
   in only to set it up (Profile and Sign-in security), and the MyHealth app on a phone tells them to set it up on the web. Nobody is locked out and
   nothing is turned on for them.
2. **Stop requiring it…** lifts the requirement; patients may then turn theirs off again.

Expect questions from patients without a smartphone: the clinic decides how to help them (there is no per-patient exemption). A patient who lost the
phone and the recovery codes is helped from the patient record (**Turn off two-step verification**, chapter 2); they set it up again at the next sign-in.
Changes are audited.

## Two-step verification for staff

**Settings → Sign-in security** (`/admin/security`, needs `user.read`; changes need `user.mfa.manage`, organization administrators by default) shows
whether your organization requires two-step verification, how many active members have it on, are exempt or still lack it, the list of those still
without it, and the exempt accounts. Every change is audited.

1. **Turn on your own first.** You can require it only once your own account uses it (**My account**).
2. **Exempt integration accounts before requiring it.** Accounts that sign in without a person — the instrument gateway's, a system that sends FHIR
   imports — cannot type a code. Open the account under **Staff users**, click **Exempt from two-step verification…**, give the reason (for example
   "Instrument gateway integration account") and confirm. Remove an exemption there or on **Sign-in security**. You cannot exempt yourself.
3. **Require it:** click **Require it for all staff…**, optionally give a reason, and confirm. From their next page, a member without it sees only **Set up
   two-step verification**: nobody is locked out, but they cannot open anything else until it is on, and nobody can turn theirs off while it is required.
   **Stop requiring it…** undoes this.
4. **Lost or replaced phone:** a person with recovery codes left signs in with one and turns it on again from **My account**. Otherwise, check who is asking (in person, or by a call you place to a number you already have), open their page under **Staff users**
   and click **Reset two-step verification…** with the reason. Their sessions end at once and they set it up again at their next sign-in. You cannot reset
   your own (use **My account**), and an account that also belongs to another organization can only be reset by a platform administrator.

## The platform console (platform administrators)

Platform administrators look after every organization on the platform. **Platform** at the foot of the menu (only they
see it, and only with two-step verification on) lists each organization with its status, facilities, active staff,
patients and MyHealth accounts (counts from 1 to 4 show as **<5**) and the last staff sign-in. It never shows a patient's
details: to look inside an organization you still sign in to it as one of its members.

- **Open an organization** to see its facilities, its administrators (with their email, so you can reach them) and the
  history of suspensions. Opening it is recorded in that organization's own audit trail.
- **New organization:** enter the organization's name and code (permanent; patients type it to sign in to MyHealth), its
  first facility and its first administrator. If the administrator's email has no account yet, give a temporary
  password of at least 12 characters and pass it to them yourself; they choose their own at the first sign-in. An
  existing account keeps its password and is simply made the new organization's administrator. The administrator then
  sets up everything else (more facilities, staff, roles).
- **Suspend…** (with a reason of at least 10 characters) ends every staff and MyHealth session of the organization at once
  and stops anyone of it from signing in; its scheduled outreach waits. Nothing is deleted. Tell the organization
  yourself — the platform does not. **Reactivate…** lets them sign in again. You cannot suspend the organization you are
  signed in to; sign in to another one first. Every change and its reason is kept in the status history.

## How facilities and departments are managed

The organization itself is created by a platform administrator. **Settings → Facilities** (`/admin/facilities`, needs `organization.read`; changes
need `organization.manage`) shows each facility (clinics, laboratories, dental clinics …) with its departments.

1. **Add a facility:** click **New facility**, enter a code (lower-case letters, digits and hyphens; it cannot change later), the name, type and, if you
   like, the address, contact details and licence number. Click **Add facility**.
2. **Change a facility:** click **Edit…**, change the details or set it **Inactive**, and click **Save**. If someone else saved it meanwhile, the page
   refreshes and asks you to check again.
3. **Add a department:** click **Add department…**, enter its name and code, and click **Add**. Departments can then be used to grant a role to one
   department of a facility.

A facility records its type, Philippine address, contact details, licence number (recorded for reference, not validated), time zone and status. Only
**active** facilities appear in the staff app's facility selector. Facility changes are audited with a before/after record.

For what each type means, what is required, and what a facility needs before it can be used, see [How to set up a facility: its type and what it needs](#how-to-set-up-a-facility-its-type-and-what-it-needs).

## How to set up a facility: its type and what it needs

A **facility** is one site of your organization where care is given or supported. This guide explains what the **type** means, what you must enter, what
each kind of facility needs set up before it can do its work, and which records you keep for licences and accreditations. Set-up is done by organization
administrators (`organization.manage` for the facility itself; the other settings name their own permission).

### What the facility type is (and is not)

The type is a **label**. Choosing **Laboratory** does not switch on the laboratory module, and choosing **Clinic** does not stop you from using the
laboratory there: what a facility can do depends on the **settings, staff and roles** you give it (see the checklist below), not on its type. The label is
shown in lists and reports and helps your staff tell sites apart. You can change it later with **Edit…**.

| Type                  | Use it for                                                                  |
| --------------------- | --------------------------------------------------------------------------- |
| **Clinic**            | Outpatient consultations: reception, queue, triage, consultations, billing. |
| **Laboratory**        | A laboratory that receives orders and releases results.                     |
| **Dental clinic**     | Dental examinations, charting, treatment plans and procedures.              |
| **Hospital**          | A site with several departments that you want to run as one facility.       |
| **Diagnostic center** | A site mainly for laboratory (and other diagnostic) work.                   |
| **Telemedicine hub**  | A base for online (video) consultations.                                    |
| **Pharmacy**          | Dispensing and pharmacy stock.                                              |
| **Other**             | Anything else, for example an office or a satellite site.                   |

### What you must enter, and what is optional

Open **Settings → Facilities** (`/admin/facilities`) and click **New facility**.

| Field                                                           | Required? | Rule                                                                                                  |
| --------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------- |
| **Code**                                                        | Yes       | 2–49 lower-case letters, digits or hyphens, unique in your organization. **Cannot be changed later.** |
| **Name**                                                        | Yes       | Up to 200 characters. This is what staff see in the facility selector.                                |
| **Type**                                                        | Yes       | One of the eight types above. Default: Clinic.                                                        |
| Street address, Barangay, City / municipality, Province, Region | No        | Philippine address, kept as typed.                                                                    |
| **Postal code**                                                 | No        | Exactly 4 digits.                                                                                     |
| **Contact number**, **Email**                                   | No        | A Philippine mobile number is stored in international format; the email is stored in lower case.      |
| **Licence number (as issued)**                                  | No        | Up to 80 characters. Recorded for reference only; the platform does not check it.                     |
| Time zone                                                       | Fixed     | Asia/Manila. Clinical times for the facility are shown in it.                                         |
| **Status**                                                      | On edit   | **Active** or **Inactive**. Only active facilities appear in the selector.                            |

Nothing else is required to add a facility. A facility with only a code, name and type is valid; staff can work in it only where they hold a role.

### Checklist: setting up a new facility

Do the steps in this order. Each names the screen and the permission it needs.

1. **Add the facility** (above). Check that it shows as **Active**.
2. **Add departments** if you use them (**Add department…**), for example laboratory or pharmacy, so that you can grant a role to one department only.
3. **Give people access.** Under **Settings → Staff users** (`user.manage`), grant each person their role **for this facility** (or organization-wide). The
   facility selector lists only the facilities where a person holds a role. See [How staff accounts are managed](#how-staff-accounts-are-managed).
4. **Link clinicians to practitioners.** Doctors, dentists and nurses who sign, prescribe or chart need their account linked to an active practitioner
   (**Appointments → Schedules**, `clinic.configure`). See [chapter 3](03-appointments-and-queue.md#how-to-set-up-practitioners-schedules-rooms-and-closures).
5. **Set what is specific to the kind of work** (the table below).
6. **Record the facility's licences and accreditations** (the table after it), as issued.
7. **Choose the facility** in the top bar, register a **test patient** and walk one visit through every step the facility will use. Use test data only.
8. **Record who validated the set-up** under **Settings → Compliance** (`/admin/compliance`) for the areas that your organization's advisers must check.

### What each kind of facility needs

Set up only what the facility will use. The links go to the chapter that explains the screen.

| Type                  | Set up in the platform                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Clinic**            | Roles for reception, nurses and physicians at this facility. Practitioners, weekly schedules and rooms. **Visit types** (and, if patients may book online, the facility's booking rules). Optional: **service points** and the waiting-room display, a patient kiosk. Prices and payers for billing ([chapter 10](10-billing.md)).                                                                                                                        |
| **Laboratory**        | Roles for medical technologists, pathologists and phlebotomists. The test **catalog**, reference ranges, panels and the facility's **laboratory policy** ([chapter 6](06-laboratory.md#how-to-manage-the-catalog)). For quality work: instruments, QC materials and targets ([chapter 7](07-laboratory-quality.md#how-to-set-up-control-materials-lots-and-targets)). Reference laboratories if you send tests out. Reagent stock locations in inventory. |
| **Dental clinic**     | Roles for dentists and dental assistants, and practitioners whose profession is dentist. **Dental settings** (tooth notation, procedures and their codes, supply locations, MyHealth sharing) ([chapter 8](08-dental.md#how-to-set-up-dental-settings)). Visit types for dental visits. Prices for dental procedures.                                                                                                                                     |
| **Hospital**          | Everything a clinic needs, plus the laboratory and pharmacy items below if you run them. **Departments** for each unit, and **service points** (consultation line, emergency, imaging, other) with the routes patients follow ([chapter 3](03-appointments-and-queue.md#how-to-set-up-service-points)). Admission and bed management are not part of the platform; a hospital facility is used for its outpatient, laboratory, pharmacy and billing work. |
| **Diagnostic center** | The laboratory items above. An **imaging** service point can queue patients, but imaging orders and radiology worklists are not built. Prices for the tests and services you sell.                                                                                                                                                                                                                                                                        |
| **Telemedicine hub**  | **Online (video)** visit types, practitioners and schedules for online consultations. Your IT team must set up the video provider; without it, staff call patients on their callback number ([chapter 5](05-telemedicine.md)). Optional: require payment before the waiting room (**Settings → Clinical → Online consultations**) and the organization's own consent wording for telemedicine (`/admin/consent-wording`).                                 |
| **Pharmacy**          | Roles for pharmacists and inventory officers. The inventory **catalog**: items, suppliers and **storage locations** of this facility; reorder levels ([chapter 9](09-pharmacy-and-inventory.md#how-to-set-up-the-catalog)). Dispensing is done from prescriptions, from a location of the facility. For controlled items, the register details (licence reference and responsible person).                                                                |
| **Other**             | Only what the site uses. The type changes nothing.                                                                                                                                                                                                                                                                                                                                                                                                        |

### Licences and accreditations the platform keeps (as issued, never checked)

The platform does **not** know which licences, permits or accreditations your type of facility needs. That depends on Philippine law, on the services you
offer and on current official requirements, and it is for your organization and its advisers to decide. What the platform does is give you places to
record what was issued, so that staff, reminders and claim checks can use it. It validates none of them.

| Record                                                                                                            | Where                                                                     | Permission                   |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------- |
| Facility licence number, as issued                                                                                | **Settings → Facilities** → **Edit…** → **Licence number (as issued)**    | `organization.manage`        |
| Laboratory licence: number, classification, issuing office, validity dates, head of the laboratory, reminder days | **Settings → Licence** (`/laboratory/licence`)                            | `lab.qc.manage`              |
| PhilHealth accreditation number (with validity dates), YAKAP participation reference                              | **Prices and discounts** with the facility selected (`/billing/settings`) | `philhealth.settings.manage` |
| DOH health facility code                                                                                          | **Settings → Disease reporting** (`/reporting/settings`)                  | `doh.settings.manage`        |
| Controlled register: licence reference and responsible person                                                     | **Controlled register** (`/inventory/controlled-register`)                | `inventory.catalog.manage`   |

Keep these current: a record that is missing or out of date can make a claim checklist fail, a reminder late or a report incomplete. Having a field filled
in does not mean a requirement is met; have your adviser check each against the current official requirements and record the result under
[How to record compliance reviews](#how-to-record-compliance-reviews).

### Changing or retiring a facility

- **Edit…** changes the name, type, address, contact details and licence number. The **code** never changes. If someone saved the facility meanwhile, the page
  refreshes and asks you to check again.
- Setting a facility **Inactive** removes it from the selector. Records filed there stay; nothing is deleted. Facilities are never deleted.
- Every change is audited with a before and after record (**Settings → Audit log**).

### If something does not work

| What you see                                               | Why, and what to do                                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| A new facility is not in your selector                     | It is **Inactive**, or you hold no role there. Grant yourself a role for it under **Settings → Staff users**.                 |
| "Select your facility in the top bar first."               | The screen needs a facility; choose one in the selector.                                                                      |
| The code is refused                                        | Use 2–49 lower-case letters, digits or hyphens; the code may already be used in your organization.                            |
| A module's menu or button is missing at this facility      | The person's role does not include its permission here (roles can be granted per facility). Check **Settings → Staff users**. |
| The postal code is refused                                 | Philippine postal codes have exactly 4 digits.                                                                                |
| A claim checklist says the accreditation number is missing | Record it under **Prices and discounts** (`/billing/settings`) with this facility selected.                                   |

## Where each setting lives

Settings are kept with the module they govern. "Screen" means the staff app; "API only" means there is no screen yet.

| Setting                                                                                                                                                | Where                                                                                             | Permission to change            | See chapter                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Users, roles, role grants                                                                                                                              | Screens: `/admin/users`, `/admin/roles`                                                           | `user.manage`, `role.manage`    | this chapter                                                                                              |
| Facilities and departments                                                                                                                             | Screen: `/admin/facilities`                                                                       | `organization.manage`           | this chapter                                                                                              |
| Licences and accreditations kept per facility (facility licence, laboratory licence, PhilHealth accreditation, DOH facility code, controlled register) | See [the facility guide](#licences-and-accreditations-the-platform-keeps-as-issued-never-checked) | per record                      | this chapter                                                                                              |
| Patient kiosks, waiting-room screens and print agents (register, rename, maintenance, prints tickets, print agent)                                     | Screen: `/queue/devices` (**Queue → Devices**)                                                    | `kiosk.device.manage`           | [Appointments and queue](03-appointments-and-queue.md#how-to-set-up-a-patient-kiosk)                      |
| Calendar events (meetings, blocked time, trainings, reminders)                                                                                         | Screen: `/calendar`                                                                               | `calendar.manage`               | [Appointments and queue](03-appointments-and-queue.md#how-to-use-the-calendar)                            |
| Practitioners (and their link to a staff account), rooms, weekly schedules, closures                                                                   | Screen: `/appointments/schedules`                                                                 | `clinic.configure`              | [Appointments and queue](03-appointments-and-queue.md)                                                    |
| Diagnosis coding systems                                                                                                                               | Screen: `/clinic/coding-systems` (**Settings → Coding systems**)                                  | `clinic.configure`              | [Consultations](04-consultations-and-care-plans.md)                                                       |
| Prescribing checks: your own classes, maximum daily doses and checks per medicine                                                                      | Screen: `/clinic/prescribing` (**Settings → Prescribing checks**)                                 | `clinic.configure`              | [Consultations](04-consultations-and-care-plans.md#checks-before-issuing-suggestions)                     |
| Visit types, and which patients may book online or use at a kiosk                                                                                      | Screen: `/appointments/visit-types`                                                               | `clinic.configure`              | [Appointments and queue](03-appointments-and-queue.md)                                                    |
| Service points of each facility (consultation line, emergency room, X-ray …) where a triaged patient can be sent                                       | Screen: `/admin/service-points` (**Settings → Service points**)                                   | `clinic.configure`              | [Appointments and queue](03-appointments-and-queue.md)                                                    |
| Vaccine catalogue (names, products, codes, route and site options, doses in series for reference)                                                      | Screen: `/clinic/vaccines` (**Settings → Vaccines**)                                              | `clinic.configure`              | [Patients](02-patients.md)                                                                                |
| Procedure catalogue (your own codes and names, another code if you use one, whether the body site is asked, supplies usually used)                     | Screen: `/clinic/procedures` (**Settings → Procedures**)                                          | `clinic.configure`              | [Consultations](04-consultations-and-care-plans.md)                                                       |
| Services and prices, discount rules, payers, packages, tax and documents, document numbers                                                             | Screen: `/billing/settings`                                                                       | `billing.pricelist.manage`      | [Billing](10-billing.md)                                                                                  |
| PhilHealth accreditation number, PhilHealth YAKAP participation reference (per facility)                                                               | Screen: `/billing/settings` (facility selected)                                                   | `philhealth.settings.manage`    | [Billing](10-billing.md)                                                                                  |
| Laboratory tests, reference ranges, panels, reference laboratories and referred tests                                                                  | Screen: `/laboratory/catalog`                                                                     | `lab.catalog.manage`            | [Laboratory](06-laboratory.md)                                                                            |
| Laboratory policy per facility (self-verification and self-approval, release on approval, QC rules, QC and competency required)                        | Screen: `/laboratory/catalog` → **Laboratory policy**                                             | `lab.catalog.manage`            | [Laboratory](06-laboratory.md), [Laboratory quality](07-laboratory-quality.md)                            |
| Instruments, QC materials, lots and targets                                                                                                            | Screens: `/laboratory/instruments`, `/laboratory/qc`                                              | `lab.qc.manage`                 | [Laboratory quality](07-laboratory-quality.md)                                                            |
| Reagent tests per unit (how many tests one stock unit of a reagent performs)                                                                           | Screen: `/laboratory/reagents` → **Tests per unit**                                               | `lab.qc.manage`                 | [Laboratory quality](07-laboratory-quality.md)                                                            |
| Dental procedures, tooth notation, MyHealth dental records and online plan decisions, supply locations                                                 | Screen: `/dental/settings`                                                                        | `dental.settings.manage`        | [Dental](08-dental.md)                                                                                    |
| Assistant suggestion rules (on or off for the organization or one facility, your own thresholds)                                                       | Screen: `/admin/assistant` (**Settings → Assistant**)                                             | `assistant.configure`           | this chapter                                                                                              |
| Inventory items, suppliers, storage locations, reorder levels                                                                                          | Screen: `/inventory/catalog`                                                                      | `inventory.catalog.manage`      | [Pharmacy and inventory](09-pharmacy-and-inventory.md)                                                    |
| Reportable conditions (DOH), the facility's DOH health facility code, checking earlier diagnoses                                                       | Screen: `/reporting/settings`                                                                     | `doh.settings.manage`           | [Records, reporting and integrations](11-records-reporting-and-integrations.md)                           |
| Withholding codes and procurement methods                                                                                                              | Screen: `/inventory/compliance`                                                                   | `inventory.procurement.approve` | [Pharmacy and inventory](09-pharmacy-and-inventory.md)                                                    |
| Controlled register details (licence reference, responsible person; per facility)                                                                      | Screen: `/inventory/controlled-register`                                                          | `inventory.catalog.manage`      | [Pharmacy and inventory](09-pharmacy-and-inventory.md)                                                    |
| Laboratory licence (per facility)                                                                                                                      | Screen: `/laboratory/licence`                                                                     | `lab.qc.manage`                 | [Laboratory quality](07-laboratory-quality.md)                                                            |
| Document retention periods                                                                                                                             | Screen: `/records/retention`                                                                      | `document.retention.manage`     | [Records, reporting and integrations](11-records-reporting-and-integrations.md)                           |
| Document integrity review                                                                                                                              | Screen: `/records/integrity`                                                                      | `document.integrity.manage`     | [Records, reporting and integrations](11-records-reporting-and-integrations.md)                           |
| Records-request procedure (response time, identity check, notice to patients)                                                                          | Screen: `/records/requests/settings`                                                              | `organization.manage`           | [Records, reporting and integrations](11-records-reporting-and-integrations.md)                           |
| Breach-notification window, Data Protection Officer, the breach register                                                                               | Screen: `/admin/privacy` (**Settings → Data privacy**)                                            | `privacy.incident.manage`       | this chapter                                                                                              |
| Compliance reviews (who validated each area's configuration)                                                                                           | Screen: `/admin/compliance`                                                                       | `compliance.review.manage`      | this chapter                                                                                              |
| Integration payload keys                                                                                                                               | Deployment configuration (usage shown on `/admin/integrations` to platform administrators)        | IT / platform administrator     | [Records, reporting and integrations](11-records-reporting-and-integrations.md)                           |
| Payment provider, PhilHealth, DOH and reference-laboratory adapters                                                                                    | Not configured: no adapter exists yet (integration dependencies)                                  | —                               | [Billing](10-billing.md), [Records, reporting and integrations](11-records-reporting-and-integrations.md) |
| Session length, which organization the portal serves                                                                                                   | Deployment configuration                                                                          | IT                              | —                                                                                                         |

## How to review integrations

**Settings → Integrations** (`/admin/integrations`) lists requests to external systems that did not succeed or are stalled. You can re-queue stalled
ones or resolve others with a note. It needs `integration.exchange.manage` (organization administrators by default). Platform administrators also see which
payload key ids stored values still need. Because no PhilHealth, DOH, payment or reference-laboratory adapter is configured by default, nothing is actually
transmitted to those systems. Details are in [Records, reporting and integrations](11-records-reporting-and-integrations.md).

> **Settings** (bottom of the menu) appears only for people who can open one of its pages: **Staff users** and **Roles** (`user.read`), **Facilities** and
> **Company** (`organization.read`), **Audit log** (`audit.read`), **Integrations** (`integration.exchange.manage`), **Compliance** (`compliance.review.manage`),
> **Consent wording** (`consent.wording.manage`), **Service points** (`clinic.configure`) and the settings of each module. **Settings** itself lists the pages open to you.

## How to watch sign-in limits (platform administrators)

The platform refuses a client address that sends more than 10 sign-in or account requests a minute ("Too many attempts"). Patients using the
MyHealth app on one mobile network can share an address, so several of them may be refused together. Platform administrators see **Rate-limit
refusals, last 30 days** at the bottom of **Settings → Sign-in security** (`/admin/security`): one row per route and day, MyHealth routes
first, with how many times an address went over its allowance. No address, account or patient is shown or stored. Counts cover the whole platform
and are kept for 100 days. Repeated refusals on MyHealth sign-in are the evidence for asking IT to review the allowance; an account's own lockout
after 5 wrong passwords is separate and not counted here.

## How to write the consent wording for online consent

Patients can give some consents themselves in MyHealth, but only after reading **your organization's own wording**. The platform provides no wording and does
not say what a consent legally needs: have your data protection officer approve the text. Needs `consent.wording.manage` (organization administrators).

1. Open **Settings → Consent wording**. Each consent patients may give online (**Online consultations**, **Sharing with the patient's HMO**, **Sharing
   with PhilHealth**, **Research**) shows whether it is offered and its version.
2. Enter the **Title patients see**, **The wording**, and the **Statement the patient confirms**, then choose **Publish and offer online** (or **Publish as a new
   version** to change it). Versions are never edited: each save is a new one, and patients who are reading see the new one before they can give.
3. To stop offering a consent online, choose **Stop offering online**. Patients then give it at the clinic. Consents already given stay as they are.

The patient's record shows a consent given online as "by the patient in MyHealth" with **wording v…**, the version they read. Consent to the use of
information, to general treatment, and to MyHealth itself is always given at the clinic.

## How to set up patient QR codes

Choose **Settings → Patient QR codes** (`patient.qr.manage`). Tick **Use patient QR codes**, say whether a code is issued when a patient is registered, and
choose what it holds: a random key (recommended; a lost card is revoked and replaced) the patient number (easier to read, but anyone who knows the number can make
the same code), or a **MyHealth link**: the patient scans the card with their phone, MyHealth opens with their patient number filled in and they choose their own password
(their date of birth and email are filled in; they only enter the activation code the clinic gives them and a password). You can also tick **Offer MyHealth access at registration**: the registration form then starts with MyHealth access ticked, records the patient's consent (the registering person confirms they agreed) and shows the activation code once. Changes apply to codes issued from then on. Decide with your Data Protection Officer how cards are handed out and replaced. See
[Patients](02-patients.md#how-to-use-patient-qr-codes).

## How to turn on the assistant's suggestions

The assistant shows staff short suggestions on the screens they already use, worked out from fixed rules over your own records (no artificial
intelligence model, and nothing leaves the platform). A suggestion never changes a record: it says why it was shown and links to the screen where
someone decides. Every rule is off until you turn it on.

1. Choose **Settings → Assistant** (`assistant.configure`).
2. Under **Settings for**, choose **Whole organization**, or a facility to set it differently there.
3. On the rule's card, tick **Show these suggestions at …**, check **Your thresholds** and select **Save**.

Staff then see the rule's suggestions on its screen, and all of them in one place under **Assistant → Suggestions** in the menu
([Getting started](01-getting-started.md#how-to-see-everything-the-assistant-suggests)), with each check they may read shown as on or off. A
check whose source a person may not read is never named to them, only counted.

### How to add your own commands (screens and reports)

Staff can say or type a phrase of your choosing, in the **Go to** box (Ctrl+K) and in the Ask chat, to open a screen or to get a report of figures, for
example "inventory report" or "cashier". A report is a short list of Ask's questions; nothing in it is about one patient.

1. Choose **Settings → Assistant commands** (`assistant.configure`).
2. Under **Add a command**, type **When someone says** (for example "inventory report") and, if you like, **Called**.
3. Choose **Run a report** and pick up to six questions (for example **Low stock**, **Expiring stock**), each with a period and, where it makes sense, a
   comparison; or choose **Open a screen** and pick the screen. Select **Add command**.

A phrase is matched as typed or said, with or without "open" in front. A screen command opens only for people who may open that screen. A report asks each
question as the person who asked, so someone without access to revenue is told so and still gets the other figures. A phrase made only of numbers is refused,
because numbers are read as patient numbers. **Change** edits a command; **Switch off** hides it and frees its phrase (nothing is deleted, and every change is in
the audit log). Reports run in the Ask chat (the round Ask button), screens in the Go to box. After a report, the chat offers **Download … as CSV**, and each active report on this page has a **Download CSV** link: the file holds the same figures, asked again with the permissions of the person who downloads it (so a figure they may not see is left out and says so), and every download is recorded in the audit log.

The rules, and the screen each speaks on:

| Rule                                                          | Screen                    | Who sees it                                                                          |
| ------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------ |
| Stock may run out before a delivery arrives                   | Inventory                 | Inventory officers, nurses, organization administrators                              |
| An item was issued much more than usual                       | Inventory                 | Inventory officers, nurses, organization administrators                              |
| Stock may expire before it is used                            | Inventory                 | Inventory officers, nurses, organization administrators                              |
| Procedures with no charge                                     | Billing                   | Cashiers, receptionists, organization administrators                                 |
| A patient may not come to their appointment                   | Appointments              | Receptionists, nurses, organization administrators                                   |
| Patients are waiting longer than usual                        | Queue                     | Receptionists, nurses, organization administrators                                   |
| Before signing: what the record does not hold yet             | Consultation              | Physicians, dentists, nurses, organization administrators                            |
| Codes your clinic has used for these words                    | Consultation              | Physicians, dentists, nurses, organization administrators                            |
| A result differs sharply from the patient's last one          | Laboratory                | Medical technologists, pathologists, nurses, physicians, organization administrators |
| Unusual access to patient records                             | Audit log                 | Organization administrators                                                          |
| Compliance areas to review                                    | Settings home             | Organization administrators                                                          |
| Invoices that may have been issued twice                      | Billing                   | Cashiers, receptionists, organization administrators                                 |
| An order set for this consultation                            | Consultation              | Physicians, dentists, organization administrators                                    |
| When patients use MyHealth                                    | Outreach                  | Organization administrators                                                          |
| Audiences to consider                                         | Outreach                  | Organization administrators                                                          |
| Patients receiving many campaigns                             | Outreach                  | Organization administrators                                                          |
| The same medicine or class is already prescribed              | Prescribing               | Physicians, dentists                                                                 |
| Above your organization's maximum daily dose                  | Prescribing               | Physicians, dentists                                                                 |
| Checks your organization asks for before prescribing          | Prescribing               | Physicians, dentists                                                                 |
| Orders past their usual turnaround                            | Laboratory                | Medical technologists, pathologists, organization administrators                     |
| QC values drifting or shifted                                 | Quality control           | Medical technologists, pathologists, organization administrators                     |
| Specimen rejections concentrated on a collector or a facility | Quality control           | Pathologists, organization administrators                                            |
| Monitoring tests not done for a chronic condition             | Consultation              | Physicians, dentists, organization administrators                                    |
| Planned work the chart says cannot be done                    | Dental record             | Dentists, physicians, nurses, organization administrators                            |
| Treatment plan items waiting for the patient's decision       | Dental record             | Dentists, physicians, nurses, organization administrators                            |
| Waiting prescriptions that stock cannot fill                  | Pharmacy                  | Pharmacists, nurses, organization administrators                                     |
| Stock that expires before the course ends                     | Pharmacy (a prescription) | Pharmacists, nurses, organization administrators                                     |
| Consider seeing the patient in person                         | Online consultation       | Physicians, dentists, nurses, organization administrators                            |

Each chapter explains its suggestions: [Pharmacy and inventory](09-pharmacy-and-inventory.md#how-to-read-the-stock-suggestions),
[Billing](10-billing.md), [Appointments and queue](03-appointments-and-queue.md), [Consultations](04-consultations-and-care-plans.md),
[Laboratory](06-laboratory.md), [Dental](08-dental.md#how-to-read-the-dental-suggestions),
[Pharmacy](09-pharmacy-and-inventory.md#how-to-read-the-pharmacy-suggestions), [Telemedicine](05-telemedicine.md#how-to-escalate-to-in-person-care),
[Outreach](11-records-reporting-and-integrations.md#how-to-send-an-outreach-campaign). The starting values are only a starting point: set them from how
your clinic works.

The consultation, prescribing, laboratory, dental and online-consultation rules, and the pharmacy's expiry check, are clinical decision support:
before turning one on, have your clinicians or pharmacist check the rule and its thresholds (for example the percentage change that should prompt a
second look at a result), and record who did in **Settings → Compliance**.

**Prescribing checks** run when a doctor selects **Issue prescription** and read your own medicine settings: open **Settings → Prescribing checks**
(`clinic.configure`), select **Add a medicine**, and give its generic name and any of a **Class** (two current medicines of one class are shown as a
possible duplicate), a **Maximum daily dose** with its unit, and the checks to ask for (**Kidney function**, **Whether the patient may be pregnant**),
with a note shown to the doctor. A setting for "metformin" also covers "Metformin HCl 500 mg". Doses are compared only in the unit you give. No
dose, class or check is built in: decide them with your physicians or pharmacist. Turning a setting **Inactive** stops it without losing it.
They never choose a code, change a result or stop anyone signing.

**Unusual access to patient records** (on **Settings → Audit log**) names a staff account whose access in the last hours stands out: many
more patients than its usual working day, patients opened outside your working hours, or many refused requests. **Open their audit trail**
shows what it did. It may be a busy day or a shared screen; it may also be someone else using the account. It blocks nothing and tells no one but
administrators. Before turning it on, decide with your Data Protection Officer how staff are told that access is reviewed.

**Compliance areas to review** (on the **Settings** home) lists areas nobody has recorded validating, whose last review is older than your
interval, or whose last review found changes needed. Record reviews under **Settings → Compliance**; dismiss areas that do not apply to you.

**An order set for this consultation** offers doctors your own order sets (**Settings → Laboratory → Order sets**) when a consultation's diagnosis or
visit type matches; set them up first, with your clinicians. **Monitoring tests not done for a chronic condition** reads the same order sets: a set
with a diagnosis code is also the list of tests to repeat for that diagnosis when doctors mark it **Chronic condition**, and you choose after how many
months a test counts as not done. **When patients use MyHealth** counts MyHealth use per hour from the audit trail (counts only); before turning it on,
confirm with your Data Protection Officer that your privacy notice covers using it to time outreach.

**What it reads and when it can be wrong**, on each rule's card, opens what the rule reads, the situations in which it may speak though nothing
needs doing (its known false positives) and what it does not see, so that the lack of a suggestion is never taken to mean all is well. Read it with the people
who will see the rule's suggestions before you turn it on.

**Try these values** shows, before you save or turn anything on, how often the rule would have spoken on each of the last 14 days with the
values in the form: for example "about 2 suggestions a day (at most 4, and nothing on 3 days)". It reads the facility you are setting, or the one
selected in the top bar when you set the whole organization, and the records as they stood each day. Nothing is saved or shown to anyone. Stock
rules cannot know what was on order on a past day, so they may show more there than they would have.

A facility without a setting of its own follows the organization's; the card then says "follows the organization's setting". Once you save for a
facility, it keeps its own setting, and later changes for the whole organization no longer apply there. Each save is kept as a version and
recorded in the audit log. If someone else saved the same rule meanwhile, you see "Someone else updated this just now" and the screen shows their
change.

**Insights and reviews** (with `assistant.insights.read`) says how many rules are due for review and how many are mostly dismissed, and opens
the insights page: see [How to review the assistant's rules](#how-to-review-the-assistants-rules). Each rule's card on this page also shows its
latest review and the false positives it found.

## How to review the assistant's rules

Review every rule you turned on about every three months, and again when a release says a rule changed: keep it, adjust its thresholds, or retire it.
The full procedure, and who should take part for each kind of rule, is the runbook `docs/runbooks/assistant-rule-review.md`.

1. Choose **Settings → Assistant → Open insights and reviews** (`/admin/assistant/insights`; `assistant.insights.read`). Choose **Last 30, 90 or
   365 days**.
2. The table lists every rule with where it is on, how many times its suggestions were **Shown**, **Followed** (someone opened its link),
   **Dismissed** and marked **Not useful**. **Review due** marks a rule that is on and was never reviewed, was reviewed over 92 days ago or on an
   earlier version; **Mostly dismissed**, one with at least 20 answers of which 70% or more were dismissals or "not useful". They are listed first.
3. Open a rule. **When it can be wrong** shows what the rule reads, its known false positives and what it does not see, written with the rule for
   every organization; **What staff said** shows the latest reasons people gave when they dismissed it or marked it not useful.
4. To change its thresholds, use **Change its settings** and **Try these values** first.
5. Under **Record a review** (`assistant.configure`), choose **Keep it as it is**, **Adjust its thresholds** or **Retire it**, write what was decided
   and why, the false positives found (a pattern, never a patient's details) and the date, and select **Record review** (or **Retire the rule**).
   Retiring turns the rule off at once for the whole organization and every facility where it was on; you can turn it on again later.
6. The reviews are listed under the form, newest first, with who recorded them. They cannot be changed: record a new review to correct one.

For a clinical rule, name the clinician who validated it in the note: the review is your clinical sign-off for that rule.

## How to keep the breach register (Data privacy)

**Settings → Data privacy** (`/admin/privacy`; `privacy.incident.manage`, organization administrators by default — grant it to your Data
Protection Officer's role) keeps your organization's personal data breach register and its privacy settings. Opening the register is recorded.

1. **Settings** (right): **Notify within (hours from discovery)** is your own notification window — the National Privacy Commission's circular is
   the reference your Data Protection Officer confirms; 72 hours until you change it. Enter your **Data Protection Officer** and **How patients
   reach the DPO**: patients then see them in MyHealth under **Privacy and consents**.
2. **Record an incident…** as soon as something is discovered that may involve personal data: a title, what happened as known now, when it was
   discovered (the window starts there) and, if known, when it occurred, the kinds of data involved and an estimate of the people affected. Keep
   patient names out of these notes.
3. Open the incident to add what was done (**Note** or **Containment step**), record the **assessment** (**Notifiable** or **Not notifiable**, with
   the reason — your DPO's decision, not the platform's), record **NPC notified** with the NPC's reference and when, record that the **affected
   people were told** and how, and finally **Close** it with what was concluded. An incident is closed only once assessed; a notifiable incident
   that was not notified needs that explained in the closure note.
4. The list shows each open incident's window: hours left, or **past the window** with a warning once it has passed without an NPC notification
   recorded. Nothing is sent by the platform — you notify the NPC and the patients through your own channels and record it here.

Every step is kept in order and cannot be edited or deleted; the audit trail records who did what. See
[what the platform does and what your organization validates](../security/data-privacy-act.md).

## How to record compliance reviews

The platform does not know BIR, Dangerous Drugs Board, DOH, National Privacy Commission or public procurement rules. Everything in those areas
(tax settings, withholding codes, procurement methods, the controlled register, the laboratory licence, reporting rules and deadlines,
retention periods, the records-request procedure, dental written estimates) is your organization's own configuration. **Administration →
Compliance** (`/admin/compliance`; `compliance.review.manage`, organization administrators) keeps the record of who checked it.

1. Each area shows **Validated** with the date, **Changes needed**, or **Not reviewed**, with a link to its settings.
2. After your adviser (accountant, pharmacist, pathologist, Data Protection Officer…) checks an area against the current official requirements,
   click **Record a review…**, choose the outcome, enter the reviewer, their role, what they reviewed against and the date, and click
   **Save review**. Reviews cannot be changed; record a new one after the next check.

A recorded review is your organization's evidence, not a certification by the platform.

**Results shown to patients** covers what MyHealth shows of laboratory results: which tests patients see once released (each test's setting in the
laboratory catalogue) and the fixed sentences that explain a result under **About this result** (where the value sits against the laboratory's usual
range, what a usual range is, that a critical result went to the care team first, and that the doctor explains what it means). Have your laboratory
head or a physician read them in MyHealth, then record the review with the wording version (version 1) in **Reviewed against**. Record a new
review when a release notes a new wording version.

## The audit trail

Every sensitive action is recorded in an append-only audit trail that cannot be changed or deleted. Each entry records who, what action, when, which
organization, facility and patient, which record, the outcome, the reason where one is required, before/after values where appropriate, the request
reference, IP address and browser.

Examples of what is recorded: sign-ins (successful, failed, lockouts, verification codes), sign-outs, password and two-step verification changes, access
denials, user and role changes, facility changes, every patient record view and search, registration (including duplicate overrides with the reason),
consent, portal invitations and disabling, timeline views, document uploads and downloads, clinical documentation, prescriptions and decision-support
overrides, laboratory result actions, billing actions, PhilHealth, DOH and FHIR actions.

**Reading the audit trail.** **Settings → Audit log** (`/admin/audit`; `audit.read`: Auditor, Organization administrator) lists entries newest
first, 50 a page (**Older** / **Newer**). Filter by day range (local days), action (for example `patient.read`), record type (for example `patient`), staff
member and patient id, then click **Search**; **Clear** removes the filters. **Show** opens an entry's record id, before/after values, details and where the
request came from; **Open patient** goes to the patient concerned. Each search is itself recorded in the audit trail.

**Keeping and archiving the audit trail (platform administrators).** The audit trail is stored in monthly parts for the whole platform. Under
**Settings → Sign-in security → Audit trail retention**, **Archive** saves a month that has ended to private storage; it shows as **Archived, N
events** once it has been read back and checked, and **Download** gets the file. If your deployment has a retention period
(`AUDIT_RETENTION_MONTHS`), an archived month older than that period can be removed from the database with **Remove from database…** and a reason; the
archive stays. Without a retention period nothing is ever removed. How long audit records must be kept is your organization's decision.

When staff see "(ref xxxxxxxx)" at the end of an error message, that is the start of the request reference. It helps IT find the matching log and audit
entries.

## Data privacy notes

- **Minimum necessary.** Search results show only what is needed to identify a patient, with a masked mobile number. Browser tab titles never show patient
  names. The timeline shows summaries only, and hides kinds of records a role may not read.
- **Least privilege.** Grant the narrowest role that fits the job, per facility where possible. Review role grants when staff change jobs or leave, and suspend
  their membership on their last day. Suspension ends access immediately.
- **Consent.** Record patient consent decisions as given (see [Patients](02-patients.md)). MyHealth access needs the portal access consent, and withdrawing it
  ends access. Outreach messages respect the patient's communication preferences.
- **Messages.** SMS and email never contain clinical details. Free-text staff messages go only to the patient's MyHealth inbox.
- **Files.** Documents, reports and images are kept in private, encrypted storage and opened with links that expire after a few minutes. Each opening is
  audited.
- **Shared workstations.** The staff app signs a browser out after 20 minutes without activity (a one-minute warning first; your deployment can
  change or turn off the period with `STAFF_IDLE_MINUTES`). Still train staff to sign out of shared computers.
- **Retention.** Data retention periods and deletion or anonymization procedures are not defined in the platform. Define them with your Data Protection Officer
  against current National Privacy Commission guidance.
- **Breaches and data-subject rights.** Keep the breach register (above) and answer patients' requests for copies, corrections, erasure or
  objections under **Records → Requests**. [What the platform does and what your organization validates](../security/data-privacy-act.md).
- **No compliance claim.** Having these features does not make an organization compliant with the Data Privacy Act or any DOH, PhilHealth or BIR requirement.
  Compliance must be assessed against current official requirements before use in production.

## Rules the system enforces

- Every request is authorized on the server with the user's current permissions for the selected facility; hiding a button is never the only protection.
- Nobody can grant permissions they do not hold. Nobody can suspend their own membership.
- A role granted for a facility applies only while that facility is selected.
- Users and patients of one organization are never visible to another organization.
- Accounts lock for 15 minutes after 5 failed sign-in attempts; passwords need at least 12 characters.
- Every new password — including a first or temporary password you set for someone — is checked against passwords known from data breaches
  elsewhere. One that is found is refused ("This password has appeared in a data breach elsewhere"); when the check cannot be done, the
  password is refused too ("We couldn't check this password right now") and you try again in a few minutes.
- When two-step verification is required, a member without it (and not exempt) can only set it up, and nobody can turn theirs off.
- Audit entries cannot be updated or deleted.

## Troubleshooting / common messages

| Message                                                                                     | Meaning                                                                        | What to do                                                                                |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| You do not have permission to perform this action                                           | The user's roles do not include the permission at the selected facility.       | Check their role grants and whether the grant is limited to another facility.             |
| A staff member sees no facility selector                                                    | They hold no role in any active facility.                                      | Grant a role for the organization or for their facility.                                  |
| Facility is not accessible                                                                  | The selected facility is inactive or not in the organization.                  | Select an active facility.                                                                |
| You cannot grant permissions you do not hold                                                | The role contains permissions the granting user lacks.                         | Ask an organization administrator to grant it.                                            |
| The user already has this role in this scope                                                | The same role is already granted at that level.                                | No action needed.                                                                         |
| This person is already a member of the organization                                         | The email is already a member.                                                 | Grant roles instead of adding them again.                                                 |
| This email has no account yet: set a first password for them.                               | The email is new to the platform.                                              | Set a first password of at least 12 characters and give it to them in person.             |
| You cannot change your own membership status                                                | Self-suspension or self-reactivation is blocked.                               | Ask another administrator.                                                                |
| Facility was modified by someone else (expected version …). Reload and try again.           | Someone changed the facility at the same time.                                 | Read the facility again and repeat the change with the new version.                       |
| Too many failed attempts. Try again later.                                                  | The account is locked for 15 minutes.                                          | Wait, then have the user sign in again. Investigate repeated lockouts in the audit trail. |
| Your organization requires two-step verification. Set it up in My account to continue.      | The member has not set up the two-step verification the organization requires. | Set it up on the page shown; an integration account needs an exemption instead.           |
| Turn on two-step verification for your own account before requiring it                      | You tried to require it without using it yourself.                             | Turn it on under My account first.                                                        |
| This account also belongs to another organization; ask a platform administrator to reset it | The person signs in to more than one organization.                             | Ask a platform administrator.                                                             |

## Related chapters

- [Getting started](01-getting-started.md)
- [Patients](02-patients.md)
- [Appointments and queue](03-appointments-and-queue.md)
- [Laboratory](06-laboratory.md)
- [Laboratory quality](07-laboratory-quality.md)
- [Dental](08-dental.md)
- [Pharmacy and inventory](09-pharmacy-and-inventory.md)
- [Billing](10-billing.md)
- [Records, reporting and integrations](11-records-reporting-and-integrations.md)
- [Glossary and FAQ](14-glossary-and-faq.md)
