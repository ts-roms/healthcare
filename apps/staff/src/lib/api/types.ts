/**
 * Response shapes of the healthcare API (apps/api) used by the staff app.
 *
 * Hand-mirrored from the API's views/DTOs because the frontend may not import
 * backend libraries (layer:ui boundary). Move these into `type:contract`
 * libraries (or generate them from the OpenAPI document) as domains grow.
 */

import type { ToothFinding, ToothNotation, ToothSurface } from "@healthcare/domain";

export interface TokenResponse {
  status: "authenticated";
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
  organizationId: string;
}

export interface MfaRequiredResponse {
  status: "mfa_required";
  challengeToken: string;
}

export type LoginResponse = TokenResponse | MfaRequiredResponse;

export interface OrganizationChoice {
  id: string;
  code?: string;
  name: string;
}

export interface Me {
  user: {
    id: string;
    email: string;
    displayName: string;
    mfaEnabled: boolean;
    /** Unused single-use recovery codes (0 without two-step verification). */
    recoveryCodesRemaining: number;
    isPlatformAdmin: boolean;
    /** Signed in with a temporary password from an administrator: every page asks for a new one first. */
    passwordChangeRequired?: boolean;
  };
  organization: { id: string; code: string; name: string };
  facilityId: string | null;
  /** The organization's two-step verification requirement for this member; with `enrollmentRequired`, permissions are empty. */
  mfaPolicy: { required: boolean; exempt: boolean; enrollmentRequired: boolean };
  permissions: string[];
}

export interface Facility {
  id: string;
  code: string;
  name: string;
  facilityType: string;
  timezone: string;
  status: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export type PatientSex = "male" | "female" | "intersex" | "unknown";

export interface PatientSummary {
  id: string;
  patientNumber: string;
  displayName: string;
  sex: PatientSex;
  birthDate: string;
  age: number;
  status: string;
  mergedIntoPatientId: string | null;
  primaryMobileMasked: string | null;
  /** Found through a record merged into this one (its number, phone or identifier matched). */
  resolvedFrom?: { id: string; patientNumber: string } | null;
}

/** A merge link between two records (patient merge: link, don't move). */
export interface PatientMergeLink {
  id: string;
  patientNumber: string;
  displayName: string;
  mergedAt: string | null;
  mergedBy: string | null;
}

export interface PatientContact {
  id: string;
  system: "mobile" | "phone" | "email";
  value: string;
  use: string | null;
  isPrimary: boolean;
}

export interface PatientAddress {
  id: string;
  use: string | null;
  /** House/unit number, street, subdivision or sitio/purok. */
  line1: string | null;
  barangay: string | null;
  cityMunicipality: string;
  province: string | null;
  region: string | null;
  postalCode: string | null;
  country: string | null;
  psgcCode: string | null;
  isPrimary: boolean;
}

export interface PatientIdentifier {
  id: string;
  type: string;
  value: string;
  issuer: string | null;
  validFrom: string | null;
  validUntil: string | null;
}

export interface PatientRelationship {
  id: string;
  relationship: string;
  relatedPatientId: string | null;
  name: string | null;
  contactNumber: string | null;
  isEmergencyContact: boolean;
  isLegalGuardian: boolean;
  notes: string | null;
}

export interface PatientConsent {
  id: string;
  consentType: string;
  decision: string;
  effectiveAt: string;
  expiresAt: string | null;
  capturedVia: string;
  /** The signed form, when one was attached. */
  documentId: string | null;
  notes: string | null;
  recordedAt: string;
  /** Recorded by staff, or by the patient in MyHealth (a withdrawal). */
  recordedVia: "staff" | "myhealth";
  /** The version of the organization's wording the patient read, for a consent given online. */
  wordingVersion?: number | null;
}

export interface PatientDetail {
  id: string;
  patientNumber: string;
  displayName: string;
  familyName: string;
  givenName: string;
  middleName: string | null;
  suffix: string | null;
  sex: PatientSex;
  genderIdentity: string | null;
  birthDate: string;
  birthDateIsEstimated: boolean;
  age: number;
  civilStatus: string | null;
  nationality: string | null;
  occupation: string | null;
  status: string;
  deceasedAt: string | null;
  mergedIntoPatientId: string | null;
  /** A retired record: the surviving record it was merged into (this record is read only). */
  mergedInto: PatientMergeLink | null;
  /** Records merged into this one: their records are shown here, marked with the number they were filed under. */
  mergedRecords: PatientMergeLink[];
  registeredFacilityId: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  contacts: PatientContact[];
  addresses: PatientAddress[];
  identifiers: PatientIdentifier[];
  /** The numbers above are masked: this member may not see them in full (`patient.identifier.reveal`). */
  identifiersMasked?: boolean;
  relationships: PatientRelationship[];
  consents: PatientConsent[];
  communicationPreferences: Array<{ channel: string; category: string; optedIn: boolean }>;
}

export interface DuplicateCandidate {
  patient: PatientSummary;
  level: "certain" | "high" | "possible";
  reasons: string[];
}

export interface RegisteredPatient {
  id: string;
  patientNumber: string;
  version: number;
  /** A QR code was issued with the registration (the organization's setting, unless the registering person declined). */
  qrCodeIssued?: boolean;
}

// ---- Patient QR codes (docs/domains/patient.md) ------------------------------------------------------------------------

export type PatientQrContent = "token" | "patient_number" | "portal_link";

/** Whether the organization offers the staff app's guided tour (`GET /organization/tour-setting`). */
export interface StaffTourSetting {
  enabled: boolean;
  version: number;
  updatedAt: string | null;
}

export interface PatientQrSetting {
  enabled: boolean;
  issueAtRegistration: boolean;
  inviteAtRegistration: boolean;
  content: PatientQrContent;
  version: number;
  updatedAt: string | null;
}

export interface PatientQrCode {
  id: string;
  status: "active" | "revoked";
  content: PatientQrContent;
  issuedVia: "registration" | "patient_record";
  issuedAt: string;
  revokedAt: string | null;
  revokeReason: string | null;
}

export interface PatientQrState {
  enabled: boolean;
  /** `payload` is what the code encodes; draw it, never log it. */
  active: (PatientQrCode & { payload: string }) | null;
  history: PatientQrCode[];
}

// ---- Patient 360 summary (GET /patients/:id/summary; needs patient.read + clinical.read) -----------

export interface AllergyRecord {
  id: string;
  /** The record it is filed under (a record merged into this patient, or the patient). */
  patientId?: string;
  category: "medication" | "food" | "environment" | "biologic" | "other";
  substance: string;
  reaction: string | null;
  severity: "mild" | "moderate" | "severe" | null;
  criticality: "low" | "high" | "unable_to_assess";
  verification: "unconfirmed" | "confirmed";
  status?: "active" | "inactive" | "resolved" | "entered_in_error";
  recordedAt: string;
  /** Optimistic lock for status changes. */
  version?: number;
}

export interface AllergySummary {
  allergies: AllergyRecord[];
  /** "not_reviewed" (never asked) is clinically different from "no_known_allergies". */
  status: "has_allergies" | "no_known_allergies" | "not_reviewed";
  lastReviewedAt: string | null;
}

export interface ProblemRecord {
  id: string;
  patientId?: string;
  code: string;
  display: string;
  codeSystemKey: string;
  isChronic: boolean;
  certainty: "provisional" | "confirmed" | "refuted";
  recordedAt: string;
}

export interface VitalsRecord {
  id: string;
  measuredAt: string;
  systolicMmhg: number | null;
  diastolicMmhg: number | null;
  heartRateBpm: number | null;
  respiratoryRateBpm: number | null;
  temperatureC: number | null;
  spo2Percent: number | null;
  weightKg: number | null;
  heightCm: number | null;
}

export interface UpcomingAppointment {
  id: string;
  startsAt: string;
  status: string;
  reason: string | null;
}

export interface PrescriptionItemView {
  id: string;
  genericName: string;
  brandName: string | null;
  strength: string | null;
  dosageForm: string | null;
  frequency: string;
  frequencyText: string | null;
  instructions: string;
}

export interface PrescriptionSummaryView {
  id: string;
  patientId?: string;
  issuedAt: string;
  items: PrescriptionItemView[];
}

export interface CarePlanSummaryView {
  id: string;
  title: string;
  status: string;
  startDate: string;
  openActivities: Array<{ id: string }>;
}

export interface PatientSummaryResponse {
  allergies: AllergySummary;
  problemList: ProblemRecord[];
  recentEncounters: Array<{ id: string; patientId?: string; startedAt: string | null; status: string }>;
  latestVitals: VitalsRecord[];
  upcomingAppointments: UpcomingAppointment[];
  /** null when the viewer lacks prescription.read. */
  activePrescriptions: PrescriptionSummaryView[] | null;
  /** null when the viewer lacks care-plan.read. */
  openCarePlans: CarePlanSummaryView[] | null;
  /** Records merged into this patient: a row whose `patientId` is one of these was filed under that number. */
  linkedRecords?: Array<{ id: string; patientNumber: string }>;
}

// ---- Patient merge (GET /patients/:id/merge-preview, POST /patients/:id/merge | unmerge, GET /patients/:id/merges) ----

export type MergeWorkKind =
  | "encounter_in_progress"
  | "online_consultation_in_progress"
  | "queue_visit"
  | "upcoming_appointment"
  | "lab_order_open"
  | "draft_invoice"
  | "uninvoiced_charge"
  | "account_balance"
  | "care_plan_active"
  | "referral_open";

export interface MergeWorkItem {
  kind: MergeWorkKind;
  id: string;
  label: string;
  at: string | null;
  link: { type: "encounter" | "visit" | "appointment" | "lab_order" | "invoice" | "billing_patient" | "care_plan" | "referral"; id: string } | null;
}

export interface MergeDifference {
  code: string;
  field: string;
  retired: string | null;
  survivor: string | null;
}

export type MergePortalHandling = "none" | "moved_to_survivor" | "retired_disabled" | "survivor_kept";

export interface MergeRecordView {
  id: string;
  patientNumber: string;
  displayName: string;
  familyName: string;
  givenName: string;
  middleName: string | null;
  suffix: string | null;
  sex: PatientSex;
  birthDate: string;
  age: number;
  status: string;
  deceasedAt: string | null;
  registeredFacilityId: string;
  createdAt: string;
  version: number;
  identifiers: Array<{ type: string; value: string; issuer: string | null }>;
  contacts: Array<{ system: string; value: string; isPrimary: boolean }>;
  portalAccount: { status: string } | null;
  consents: Array<{ consentType: string; decision: string; recordedAt: string }>;
  mergedRecords: Array<{ id: string; patientNumber: string }>;
}

export interface MergePreview {
  retired: MergeRecordView;
  survivor: MergeRecordView;
  ineligibility: { code: string; message: string } | null;
  differences: MergeDifference[];
  blockers: MergeWorkItem[];
  warnings: MergeWorkItem[];
  portalAccount: MergePortalHandling;
  repointed: Array<{ id: string; patientNumber: string }>;
  canMerge: boolean;
}

export interface MergeHistoryEntry {
  id: string;
  action: "merged" | "unmerged" | "repointed";
  retired: { id: string; patientNumber: string };
  survivor: { id: string; patientNumber: string };
  reason: string;
  performedAt: string;
  performedBy: { id: string; name: string | null };
  relatedMergeId: string | null;
}

// ---- Clinic: queue and appointments (Phase 2) -----------------------------------------------------

export interface PatientBrief {
  patientNumber: string;
  displayName: string;
  sex: PatientSex;
  age: number;
}

export type VisitStatus = "waiting" | "in_triage" | "awaiting_consultation" | "in_consultation" | "completed" | "cancelled" | "left_without_being_seen";
export type VisitPriority = "routine" | "urgent" | "emergency";

/** GET /queue/display: the waiting-room display (no patient details, no visit ids). */
export interface QueueDisplay {
  facilityName: string;
  date: string;
  timeZone: string;
  /** Called tickets, newest first: the first is the one being called now. */
  calls: Array<{ ticket: string; calledTo: string; calledAt: string }>;
  waiting: number;
  /** The clinic's own words and colour for the screen (migration 0139); all null while it uses the defaults. */
  branding: { headline: string | null; footerMessage: string | null; accentColor: string | null };
  /** The same calls grouped by service point (department), when the facility turned that on; null otherwise. */
  groups: Array<{ name: string; calls: Array<{ ticket: string; calledTo: string; calledAt: string }>; waiting: number }> | null;
}

/** GET /queue row. */
export interface QueueVisit {
  id: string;
  facilityId: string;
  patientId: string;
  appointmentId: string | null;
  arrivalMode: "walk_in" | "appointment";
  /** The patient checked in from MyHealth (an online consultation's waiting room, or online check-in for an in-person visit). */
  checkedInVia: "staff" | "patient_portal" | "kiosk";
  ticket: string;
  queueNumber: number;
  queueDate: string;
  priority: VisitPriority;
  status: VisitStatus;
  chiefComplaint: string | null;
  checkedInAt: string;
  calledAt: string | null;
  calledTo: string | null;
  assignedPractitionerId: string | null;
  version: number;
  waitingMinutes: number;
  patient: PatientBrief | null;
  /** The visit's consultation once started. */
  encounterId: string | null;
  /** From the visit type; an online visit is started from Telemedicine. */
  modality: "in_person" | "telemedicine";
  /** Where the visit is (migration 0113); null = the facility's consultation line. */
  servicePointId: string | null;
  servicePoint: ServicePointBrief | null;
  /** The visit's route (migration 0115), in order; empty when none was planned. */
  route: RouteStep[];
  /** How many times the desk sent a called patient who did not come forward back into the line (migration 0137). */
  skippedCount: number;
  /** When a called patient never came forward and the visit was closed as a no-show (migration 0138). */
  noShowAt: string | null;
  /** How many times a closed visit was put back in line (migration 0138). */
  requeuedCount: number;
}

/** A visit as returned by the queue commands (walk-in, check-in, move, call, route). */
export type Visit = Omit<QueueVisit, "patient" | "waitingMinutes" | "encounterId" | "modality" | "servicePoint" | "route"> & { visitTypeId: string };

// ---- Service points (migration 0113) -----------------------------------------------------------------

export type ServicePointKind = "consultation" | "emergency" | "imaging" | "other";

/** `GET /clinic/service-points` row: a queue line of the facility as the organization names it. */
export interface ServicePoint {
  id: string;
  facilityId: string;
  code: string;
  name: string;
  kind: ServicePointKind;
  status: "active" | "inactive";
  /** What the waiting-room display says when a route sends a patient here (migration 0115); the name when null. */
  location: string | null;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export type ServicePointBrief = Pick<ServicePoint, "id" | "code" | "name" | "kind" | "location">;

/** `GET /clinic/route-templates` (migration 0116): the stops a facility plans again and again, applied to a visit's route by a person. */
export interface RouteTemplate {
  id: string;
  facilityId: string;
  code: string;
  name: string;
  status: "active" | "inactive";
  version: number;
  createdAt: string;
  updatedAt: string;
  steps: ServicePointBrief[];
  /** Active, and every stop is still an active service point. */
  usable: boolean;
  /** Visit types this template is offered first for at the facility. */
  defaultForVisitTypeIds: string[];
}

/** `GET /clinic/service-point-settings` (migration 0115); `version` is null while the facility uses the defaults. */
export interface ServicePointSettings {
  facilityId: string;
  autoCallOnRoute: boolean;
  seniorsFirst: boolean;
  /** Where to call the patient when staff open each step (migration 0127); null = nothing is called for that step. */
  callOnTriageTo: string | null;
  callOnConsultationTo: string | null;
  callOnProcedureTo: string | null;
  version: number | null;
  updatedAt: string | null;
}

export type RouteStepStatus = "planned" | "current" | "done" | "skipped";

/** One stop of a visit's route (migration 0115), as `GET /queue` rows and `GET /queue/visits/:id/route` list them. */
export interface RouteStep {
  id: string;
  position: number;
  status: RouteStepStatus;
  servicePointId: string;
  servicePoint: ServicePointBrief | null;
  startedAt: string | null;
  completedAt: string | null;
  /** The note left at "done here", or the reason for skipping. */
  note: string | null;
}

/** What the route commands answer (`PUT …/route-plan`, `POST …/route/next`, `POST …/route/skip`). */
export interface VisitRouteResult {
  visit: Visit;
  route: RouteStep[];
  /** The patient was called to the next stop's location (the facility calls automatically). */
  called: boolean;
}

/** `GET /queue/visits/:id/routing` row: one move between service points (from null = the consultation line). */
export interface VisitRouting {
  id: string;
  from: ServicePointBrief | null;
  to: ServicePointBrief | null;
  routedBy: string;
  reason: string | null;
  routedAt: string;
}

export type AppointmentStatusApi = "booked" | "confirmed" | "checked_in" | "completed" | "cancelled" | "no_show";

/** GET /appointments row. */
export interface AppointmentItem {
  id: string;
  facilityId: string;
  patientId: string;
  practitionerId: string;
  visitTypeId: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatusApi;
  bookingChannel: string;
  /** Booked by the patient in MyHealth (no staff user). */
  bookedByPatient?: boolean;
  /** The last change was the patient's own, in MyHealth (e.g. they cancelled it). */
  updatedByPatient?: boolean;
  reason: string | null;
  cancelledAt?: string | null;
  /** The staff member who cancelled (user id); null when the patient cancelled in MyHealth. */
  cancelledBy?: string | null;
  /** Their display name, for the schedule's "cancelled by" note. */
  cancelledByName?: string | null;
  cancellationReason?: string | null;
  version: number;
  patient: PatientBrief | null;
  /** The room, when the booking names one (migration 0096 views). */
  room?: { id: string; name: string } | null;
}

export interface Practitioner {
  id: string;
  userId: string | null;
  displayName: string;
  profession: string;
  specialty: string | null;
  status: "active" | "inactive";
}

export interface VisitType {
  id: string;
  code: string;
  name: string;
  defaultDurationMinutes: number;
  modality: "in_person" | "telemedicine";
  status: "active" | "inactive";
  requiresTriage: boolean;
  /** Patients may book this visit type themselves in MyHealth. */
  onlineBooking: boolean;
  /** A patient kiosk offers this visit type for a walk-in check-in (in-person types only). */
  kioskEnabled: boolean;
  version: number;
}

export interface Availability {
  date: string;
  timeZone: string;
  durationMinutes: number;
  slots: Array<{ startsAt: string; endsAt: string; roomId: string | null }>;
}

/** `GET /patients/:id/portal-account` */
export interface PortalAccountStatus {
  status: "none" | "invited" | "active" | "disabled";
  email: string | null;
  invitedAt: string | null;
  activationExpiresAt: string | null;
  /** The invitation code can no longer be used (expired or too many wrong attempts). */
  invitationExpired: boolean;
  /** Why the patient's latest activation attempt failed (staff only; the patient sees a generic message). */
  lastActivationFailure: { reason: "expired" | "birth_date_mismatch" | "code_mismatch"; at: string } | null;
  failedActivationAttempts: number;
  maxActivationAttempts: number;
  activatedAt: string | null;
  lastLoginAt: string | null;
  disabledAt: string | null;
  disabledReason: string | null;
  /** The patient's latest portal access consent is granted and in effect. */
  portalConsent: boolean;
  /** The patient proved their sign-in email with a code. */
  emailVerified: boolean;
  /** The patient uses two-step verification; the clinic can turn it off after checking identity. */
  mfaEnabled: boolean;
  /** The clinic exempted the patient from its two-step verification requirement (migration 0107), and why. */
  mfaExemption: { reason: string; exemptedAt: string } | null;
}

/** `POST /patients/:id/portal-account/invitations`: the code is returned once and never stored in plain text. */
export interface PortalInvitation {
  activationCode: string;
  expiresAt: string;
}

// ---- Clinic: encounters (Phase 2) -----------------------------------------------------------------

export type EncounterStatus = "in_progress" | "completed" | "entered_in_error";

export interface Encounter {
  id: string;
  facilityId: string;
  patientId: string;
  visitId: string | null;
  appointmentId: string | null;
  practitionerId: string;
  modality: "in_person" | "telemedicine";
  status: EncounterStatus;
  chiefComplaint: string | null;
  startedAt: string;
  completedAt: string | null;
  signedByPractitionerId: string | null;
  enteredInErrorReason: string | null;
  updatedAt: string;
  version: number;
}

export interface NoteRevision {
  id: string;
  encounterId: string;
  revisionNumber: number;
  kind: "draft" | "signed" | "amendment";
  templateKey: string;
  subjective: string | null;
  objective: string | null;
  assessment: string | null;
  plan: string | null;
  sections: Record<string, unknown>;
  amendmentReason: string | null;
  authoredBy: string;
  authoredAt: string;
}

export interface DiagnosisView {
  id: string;
  encounterId: string;
  codeSystemKey: string | null;
  codeSystemVersion: string | null;
  code: string | null;
  display: string;
  rank: "primary" | "secondary";
  certainty: "provisional" | "confirmed" | "refuted";
  isChronic: boolean;
  notes: string | null;
  status: "active" | "resolved" | "entered_in_error";
  statusReason: string | null;
  recordedAt: string;
}

export interface TriageView {
  id: string;
  chiefComplaint: string;
  painScore: number | null;
  priority: VisitPriority;
  riskFlags: string[];
  notes: string | null;
  assessedAt: string;
}

/** GET /encounters/:id */
export interface EncounterDetail extends Encounter {
  note: NoteRevision | null;
  revisionCount: number;
  diagnoses: DiagnosisView[];
  vitals: Array<VitalsRecord & { bmi: number | null }>;
  triage: TriageView[];
}

export interface CodingSystem {
  id: string;
  key: string;
  name: string;
  version: string | null;
  status: "active" | "inactive";
}

// ---- Prescriptions (Phase 2) ------------------------------------------------------------------------

export type PrescriptionRoute =
  | "oral"
  | "sublingual"
  | "buccal"
  | "topical"
  | "transdermal"
  | "inhalation"
  | "nasal"
  | "ophthalmic"
  | "otic"
  | "rectal"
  | "vaginal"
  | "subcutaneous"
  | "intramuscular"
  | "intravenous"
  | "other";

export type PrescriptionFrequency =
  | "once"
  | "once_daily"
  | "twice_daily"
  | "three_times_daily"
  | "four_times_daily"
  | "every_4_hours"
  | "every_6_hours"
  | "every_8_hours"
  | "every_12_hours"
  | "at_bedtime"
  | "weekly"
  | "as_needed"
  | "custom";

export interface PrescriptionLine {
  id: string;
  lineNumber: number;
  genericName: string;
  brandName: string | null;
  strength: string | null;
  dosageForm: string | null;
  doseAmount: number | null;
  doseUnit: string | null;
  route: PrescriptionRoute;
  frequency: PrescriptionFrequency;
  frequencyText: string | null;
  asNeededReason: string | null;
  durationValue: number | null;
  durationUnit: "days" | "weeks" | "months" | null;
  quantity: number;
  quantityUnit: string;
  refills: number;
  instructions: string;
}

/** Drug–allergy decision support finding (a name match only; no drug-class knowledge). */
export interface AllergyWarning {
  allergyId: string;
  substance: string;
  medication: string;
  criticality: string;
  reaction: string | null;
  basis: "name_match";
}

/** GET /prescriptions, POST /prescriptions */
export interface Prescription {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  prescriberPractitionerId: string;
  prescriptionNumber: string;
  status: "active" | "cancelled" | "superseded";
  issuedAt: string;
  issuedBy: string;
  notes: string | null;
  replacesPrescriptionId: string | null;
  allergyOverrideReason: string | null;
  allergyWarnings: AllergyWarning[];
  cancelledAt: string | null;
  cancellationReason: string | null;
  items: PrescriptionLine[];
}

// ---- Care plans (Phase 2) ---------------------------------------------------------------------------

export type CarePlanCategory = "chronic_disease" | "preventive" | "post_procedure" | "maternal" | "other";
export type CarePlanStatus = "draft" | "active" | "on_hold" | "completed" | "cancelled";
export type CareActivityKind =
  "follow_up_appointment" | "laboratory_monitoring" | "medication" | "lifestyle" | "education" | "referral" | "patient_task" | "provider_task";
export type CareActivityStatus = "planned" | "scheduled" | "in_progress" | "completed" | "cancelled";
export type CareGoalStatus = "proposed" | "active" | "achieved" | "not_achieved" | "cancelled";

/** GET /care-plans?patientId row. */
export interface CarePlan {
  id: string;
  patientId: string;
  title: string;
  category: CarePlanCategory;
  description: string | null;
  status: CarePlanStatus;
  startDate: string;
  endDate: string | null;
  authorPractitionerId: string | null;
  sourceEncounterId: string | null;
  statusReason: string | null;
  updatedAt: string;
  version: number;
}

export interface CareGoal {
  id: string;
  description: string;
  targetMeasure: string | null;
  targetValue: string | null;
  targetDate: string | null;
  status: CareGoalStatus;
}

export interface CareActivity {
  id: string;
  carePlanId: string;
  goalId: string | null;
  kind: CareActivityKind;
  description: string;
  assignee: "patient" | "care_team";
  assigneePractitionerId: string | null;
  dueDate: string | null;
  recurrenceIntervalDays: number | null;
  status: CareActivityStatus;
  linkedAppointmentId: string | null;
  completedAt: string | null;
  statusReason: string | null;
}

/** GET /care-plans/:id */
export interface CarePlanDetail extends CarePlan {
  problems: Array<{ id: string; diagnosisId: string | null; description: string }>;
  goals: CareGoal[];
  activities: CareActivity[];
  progressNotes: Array<{ id: string; note: string; recordedBy: string; recordedAt: string }>;
}

// ---- Clinic dashboard (Phase 2) ---------------------------------------------------------------------

/** GET /clinic/dashboard — one facility, one day. */
export interface ClinicDashboard {
  facilityId: string;
  date: string;
  appointments: { byStatus: Record<string, number>; total: number; noShowRate: number };
  queue: {
    byStatus: Record<string, number>;
    waiting: number;
    inConsultation: number;
    walkedOut: number;
    averageWaitMinutes: number | null;
    longestCurrentWaitMinutes: number | null;
  };
  /** inProgress counts every unsigned encounter at the facility, not only today's. */
  encounters: { inProgress: number; completedToday: number };
  providerWorkload: Array<{ practitionerId: string; displayName: string; booked: number; seen: number; waiting: number }>;
}

/** GET /clinic/dashboard/load: appointments and schedule slots per local day at the selected facility (counts only). */
export interface ClinicLoadDay {
  date: string;
  /** Appointments that day, cancelled ones left out (no-shows count). */
  scheduled: number;
  /** Of them, the ones holding a slot (no-shows do not). */
  booked: number;
  /** Slots the weekly schedules offer that day, less leave and closures. */
  slots: number;
}
export interface ClinicLoad {
  facilityId: string;
  timeZone: string;
  from: string;
  to: string;
  days: ClinicLoadDay[];
}

/** GET /care-plans/activities/due row (recall list). */
export interface DueCareActivity {
  id: string;
  carePlanId: string;
  patientId: string;
  kind: CareActivityKind;
  description: string;
  dueDate: string | null;
  status: CareActivityStatus;
  assignee: "patient" | "care_team";
  recurrenceIntervalDays: number | null;
  planTitle: string;
  planCategory: CarePlanCategory;
  overdue: boolean;
  /** When the patient was last sent a recall reminder for this activity (SMS / MyHealth), if ever. */
  lastReminderAt?: string | null;
  /** Minimal identification (number, name, sex, age). */
  patient: PatientBrief | null;
}

// ---- Laboratory (Phase 3) ---------------------------------------------------------------------------

export type LabResultType = "numeric" | "text" | "coded";
export type LabOrderSource = "clinic" | "telemedicine" | "dental" | "external" | "patient_request";
export type LabPriority = "routine" | "stat" | "scheduled";
export type LabOrderStatus = "active" | "completed" | "cancelled";
export type LabItemStatus = "pending_collection" | "collected" | "received" | "resulted" | "released" | "cancelled";
export type LabSpecimenStatus = "collected" | "received" | "rejected" | "stored" | "disposed";
export type LabResultStatus = "entered" | "verified" | "approved" | "released" | "superseded" | "cancelled";
export type LabResultFlag = "normal" | "low" | "high" | "critical_low" | "critical_high" | "abnormal";
export type LabWorklistStage = "collect" | "receive" | "enter" | "verify" | "approve" | "release";

export interface LabCatalogEntry {
  id: string;
  code: string;
  name: string;
  status: "active" | "inactive";
  version: number;
}

export interface LabSpecimenType extends LabCatalogEntry {
  container: string | null;
  collectionInstructions: string | null;
}

export interface LabReferenceRange {
  id: string;
  testId: string;
  sex: "male" | "female" | null;
  ageMinDays: number;
  ageMaxDays: number | null;
  low: number | null;
  high: number | null;
  criticalLow: number | null;
  criticalHigh: number | null;
  textRange: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
}

/** GET /laboratory/tests row (current ranges) or /laboratory/tests/:id (full range history). */
export interface LabTest extends LabCatalogEntry {
  departmentId: string;
  specimenTypeId: string;
  loincCode: string | null;
  resultType: LabResultType;
  unit: string | null;
  decimalPlaces: number | null;
  codedValues: string[];
  abnormalCodedValues: string[];
  turnaroundMinutes: number | null;
  requiresFasting: boolean;
  patientReleasable: boolean;
  collectionInstructions: string | null;
  referenceRanges: LabReferenceRange[];
}

export interface LabPanel extends LabCatalogEntry {
  testIds: string[];
}

/** GET /laboratory/order-sets: tests and panels the organization orders together, and when each is offered (migration 0155). */
export interface LabOrderSet {
  id: string;
  code: string;
  name: string;
  note: string | null;
  status: "active" | "inactive";
  version: number;
  updatedAt: string;
  items: Array<{ kind: "test" | "panel"; id: string; code: string; name: string; status: "active" | "inactive"; testIds: string[] }>;
  triggers: Array<{ kind: "diagnosis_code" | "visit_type"; value: string; codeSystemKey: string | null }>;
}

export interface LabPolicy {
  facilityId: string;
  allowSelfVerification: boolean;
  allowSelfApproval: boolean;
  releaseOnApproval: boolean;
  /** Quality control (Phase 9): Westgard rules that reject a run, QC window, whether results need accepted QC. */
  qcRejectRules: QcRejectRule[];
  qcValidHours: number;
  qcRequired: boolean;
  /** A new reagent lot for a test starts its QC window again. */
  qcAfterReagentChange: boolean;
  /** Result entry needs a current "competent" assessment of the person for the test or its department. */
  competencyRequired: boolean;
  version: number;
}

export interface LabResult {
  id: string;
  facilityId: string;
  patientId: string;
  orderId: string;
  orderItemId: string;
  testId: string;
  versionNumber: number;
  supersedesResultId: string | null;
  correctionReason: string | null;
  status: LabResultStatus;
  resultType: LabResultType;
  valueNumeric: number | null;
  valueText: string | null;
  valueCoded: string | null;
  unit: string | null;
  flag: LabResultFlag | null;
  critical: boolean;
  refLow: number | null;
  refHigh: number | null;
  refCriticalLow: number | null;
  refCriticalHigh: number | null;
  refText: string | null;
  comment: string | null;
  method: string | null;
  instrument: string | null;
  /** The registered instrument and the QC in force when the result was entered (snapshot). */
  instrumentId: string | null;
  qcRunId: string | null;
  qcStatus: QcStatus | "none" | null;
  /** Reagent lots loaded on the instrument for the test when the result was entered. */
  reagents: LabRecordedReagent[];
  patientReleasable: boolean;
  enteredAt: string;
  enteredBy: string;
  enteredByName: string | null;
  verifiedAt: string | null;
  verifiedByName: string | null;
  selfVerified: boolean;
  approvedAt: string | null;
  approvedByName: string | null;
  selfApproved: boolean;
  releasedAt: string | null;
  releasedByName: string | null;
  cancellationReason: string | null;
  /** Files on this version (pending uploads are shown to laboratory staff only). */
  attachments: LabResultAttachment[];
}

export interface LabResultAttachment {
  id: string;
  resultId: string;
  title: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  status: "pending" | "attached" | "removed";
  createdAt: string;
  attachedAt: string | null;
}

export interface LabSpecimen {
  id: string;
  facilityId: string;
  patientId: string;
  orderId: string;
  specimenTypeId: string;
  accessionNumber: string;
  status: LabSpecimenStatus;
  collectedAt: string;
  collectedByName: string | null;
  receivedAt: string | null;
  receivedByName: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  version: number;
}

export interface LabOrderItem {
  id: string;
  orderId: string;
  testId: string;
  testCode: string;
  testName: string;
  panelCode: string | null;
  specimenId: string | null;
  status: LabItemStatus;
  cancellationReason: string | null;
  departmentId: string;
  specimenTypeId: string;
  resultType: LabResultType;
  unit: string | null;
  codedValues: string[];
  turnaroundMinutes: number | null;
  /** Current result; before release only laboratory staff receive it. */
  result: LabResult | null;
}

/** GET /laboratory/orders/:id */
export interface LabOrder {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string | null;
  orderNumber: string;
  source: LabOrderSource;
  priority: LabPriority;
  scheduledFor: string | null;
  clinicalIndication: string | null;
  notes: string | null;
  fastingRequired: boolean;
  status: LabOrderStatus;
  orderedAt: string;
  orderingPractitionerName: string | null;
  externalOrderer: string | null;
  orderedByName: string | null;
  cancellationReason: string | null;
  version: number;
  patient: PatientBrief | null;
  items: LabOrderItem[];
  specimens: LabSpecimen[];
}

/** GET /laboratory/worklist row: one specimen (or, to collect, one order) and the tests waiting at that stage. */
export interface LabWorklistRow {
  key: string;
  order: Omit<LabOrder, "items" | "specimens" | "patient">;
  patient: PatientBrief | null;
  specimen: LabSpecimen | null;
  items: LabOrderItem[];
}

/** GET /laboratory/dashboard */
export interface LabDashboard {
  facilityId: string;
  date: string;
  pendingCollection: number;
  /** Of `pendingCollection`, the tests of STAT orders. */
  statPendingCollection: number;
  awaitingReceipt: number;
  awaitingEntry: number;
  awaitingVerification: number;
  awaitingApproval: number;
  awaitingRelease: number;
  statOpen: number;
  overdue: number;
  releasedToday: number;
  averageTurnaroundMinutes: number | null;
  rejectedToday: number;
  criticalUnacknowledged: number;
}

/** GET /laboratory/critical-results row */
export interface LabCriticalAlert {
  id: string;
  resultId: string;
  status: "open" | "communicated" | "acknowledged";
  raisedAt: string;
  communicatedAt: string | null;
  communicatedTo: string | null;
  communicationMethod: "phone" | "in_person" | "secure_message" | "other" | null;
  readBackConfirmed: boolean | null;
  communicationNote: string | null;
  communicatedByName: string | null;
  acknowledgedAt: string | null;
  acknowledgedByName: string | null;
  orderId: string;
  orderNumber: string;
  testName: string;
  patient: PatientBrief | null;
  orderingPractitionerName: string | null;
  result: LabResult;
}

/** GET /laboratory/patients/:id/results row: a released result with its test. */
export interface PatientLabResult extends LabResult {
  testCode: string;
  testName: string;
  orderNumber: string;
  collectedAt: string | null;
}

/** GET /laboratory/patients/:id/trends */
export interface LabTrend {
  analyte: string;
  testName: string;
  unit: string | null;
  points: Array<{
    resultId: string;
    collectedAt: string | null;
    releasedAt: string | null;
    testCode: string;
    valueNumeric: number | null;
    valueText: string | null;
    valueCoded: string | null;
    unit: string | null;
    flag: LabResultFlag | null;
    critical: boolean;
    refLow: number | null;
    refHigh: number | null;
    refText: string | null;
    corrected: boolean;
  }>;
}

// ---- Telemedicine (Phase 5) -------------------------------------------------------------------------

export type TelemedicineStatus = "scheduled" | "waiting" | "in_consultation" | "ended" | "escalated";

export interface TelemedicineSessionSummary {
  status: TelemedicineStatus;
  questionnaireSubmittedAt: string | null;
  redFlags: string[];
  consentAcknowledgedAt: string | null;
  patientJoinedAt: string | null;
  clinicianJoinedAt: string | null;
  startedAt: string | null;
  endedAt: string | null;
  encounterId: string | null;
  patientInstructions: string | null;
}

export interface TelemedicineAppointment {
  id: string;
  patientId: string;
  practitionerId: string;
  practitionerName: string;
  startsAt: string;
  endsAt: string;
  status: string;
  reason: string | null;
  visitType: string;
}

/** `GET /telemedicine/consultations/video-status`: whether video is set up and the video server answers right now. */
export interface VideoReadiness {
  configured: boolean;
  /** Null when not configured. */
  reachable: boolean | null;
  checkedAt: string;
  detail: string | null;
}

/** `GET /telemedicine/consultations` */
export interface TelemedicineDay {
  date: string;
  timeZone: string;
  videoConfigured: boolean;
  consultations: Array<{
    appointment: TelemedicineAppointment;
    patient: PatientBrief | null;
    visitStatus: string | null;
    encounterId: string | null;
    session: TelemedicineSessionSummary;
  }>;
}

export interface TelemedicineQuestionnaire {
  reasonForVisit: string;
  symptoms?: string;
  symptomDurationDays?: number;
  currentMedications?: string;
  newAllergies?: string;
  redFlags: string[];
  locationCity: string;
  callbackNumber: string;
}

/** `GET /telemedicine/consultations/:appointmentId` and the actions' responses. */
/** `GET /telemedicine/settings` (`clinic.configure`). */
export interface TelemedicineSetting {
  /** An online visit must be paid for before the patient may enter the waiting room. */
  paymentRequired: boolean;
  version: number;
  updatedAt: string | null;
}

/** Where payment for an online visit stands, on the consultation detail. Amounts in centavos. */
export interface TelemedicinePayment {
  required: boolean;
  state: "not_required" | "unpaid" | "paid";
  invoiceId: string | null;
  invoiceNumber: string | null;
  amount: number;
  balance: number;
}

/** `GET /telemedicine/consultations/:id/messages` */
export interface TelemedicineChat {
  messages: Array<{ id: string; sender: "patient" | "staff"; name: string; body: string; sentAt: string }>;
  open: boolean;
}

/** Which acknowledgement the patient confirmed: the organization's own wording (a version) or the platform's plain statement. */
export interface TelemedicineAcknowledgement {
  source: "organization" | "platform";
  version: number | null;
  title: string | null;
}

export interface TelemedicineConsultation {
  appointment: TelemedicineAppointment;
  /** Only on `GET /telemedicine/consultations/:id`. */
  acknowledgement?: TelemedicineAcknowledgement | null;
  /** Only on `GET /telemedicine/consultations/:id`. */
  payment?: TelemedicinePayment;
  session: TelemedicineSessionSummary & {
    questionnaire: TelemedicineQuestionnaire | null;
    redFlagLabels: string[];
    escalationReason: string | null;
  };
  videoConfigured: boolean;
  video?: VideoJoin | null;
}

export interface VideoJoin {
  url: string;
  token: string;
  room: string;
  expiresInSeconds: number;
}

// ---- Billing (Phase 7) ------------------------------------------------------------------------------
// Money is integer centavos (PHP) in the API: 50000 = ₱500.00.

export type BillingCategory = "consultation" | "procedure" | "laboratory" | "dental" | "telemedicine" | "supply" | "other";
export type PaymentMethod = "cash" | "card" | "e_wallet" | "bank_transfer" | "check" | "other";

export interface BillingServicePrice {
  id: string;
  serviceId: string;
  unitPrice: number;
  effectiveFrom: string;
  effectiveUntil: string | null;
}

export interface BillingService {
  id: string;
  code: string;
  name: string;
  category: BillingCategory;
  sourceKind: "visit_type" | "lab_test" | "dental_procedure" | "clinic_procedure" | null;
  sourceCode: string | null;
  status: "active" | "inactive";
  version: number;
  currentPrice: number | null;
  prices: BillingServicePrice[];
  isPackage?: boolean;
  taxClass?: "vatable" | "vat_exempt" | "zero_rated" | null;
  /** What the price is for: one item, or each surface treated (a service charged for a dental procedure; migration 0067). */
  chargeUnit?: "each" | "surface";
}

export interface BillingPayer {
  id: string;
  code: string;
  name: string;
  payerType: "hmo" | "philhealth" | "insurance" | "company" | "other";
  status: "active" | "inactive";
}

export interface DiscountRule {
  id: string;
  code: string;
  name: string;
  kind: "senior_citizen" | "pwd" | "employee" | "promotional" | "other";
  statutory: boolean;
  rateBp: number;
  categories: BillingCategory[];
  requiresEvidence: boolean;
  stackable: boolean;
  effectiveFrom: string;
  effectiveUntil: string | null;
  status: "active" | "inactive";
}

export interface BillingCharge {
  id: string;
  patientId: string;
  serviceId: string;
  serviceCode: string;
  category: BillingCategory;
  sourceType: "encounter" | "lab_order_item" | "dental_procedure" | "clinic_procedure" | "manual" | "package" | "appointment";
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  serviceDate: string;
  status: "pending" | "invoiced" | "cancelled";
  invoiceId: string | null;
  cancelReason: string | null;
  capturedAt: string;
  version: number;
  patient: PatientBrief | null;
}

export interface BillingWorklistRow {
  patientId: string;
  count: number;
  amount: number;
  oldest: string;
  patient: PatientBrief | null;
}

export type InvoiceStatus = "draft" | "issued" | "void";

export interface InvoiceSummary {
  id: string;
  patientId: string;
  invoiceNumber: string | null;
  status: InvoiceStatus;
  grossTotal: number;
  discountTotal: number;
  netTotal: number;
  payerTotal: number;
  patientTotal: number;
  paidTotal: number;
  balance: number;
  createdAt: string;
  issuedAt: string | null;
  voidedAt: string | null;
  version: number;
  patient: PatientBrief | null;
}

export interface InvoiceLine {
  id: string;
  chargeId: string;
  category: BillingCategory;
  description: string;
  serviceDate: string;
  quantity: number;
  unitPrice: number;
  grossAmount: number;
  discountAmount: number;
  netAmount: number;
}

export interface InvoiceDiscount {
  id: string;
  ruleId: string;
  ruleCode: string;
  ruleName: string;
  rateBp: number;
  amount: number;
  evidenceIdMasked: string | null;
  evidenceNote: string | null;
}

export interface InvoiceCoverage {
  id: string;
  payerId: string;
  payerName: string;
  payerType: BillingPayer["payerType"];
  amount: number;
  reference: string | null;
  status: "pending" | "submitted" | "settled" | "denied";
  settledAmount: number | null;
  statusNote: string | null;
}

export interface LedgerEntry {
  id: string;
  kind: "payment" | "refund";
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  receiptNumber: string | null;
  refundOfId: string | null;
  reason: string | null;
  recordedAt: string;
}

export interface InvoiceDetail extends Omit<InvoiceSummary, "patient"> {
  facilityId: string;
  notes: string | null;
  voidReason: string | null;
  replacedById: string | null;
  items: InvoiceLine[];
  discounts: InvoiceDiscount[];
  payers: InvoiceCoverage[];
  payments: LedgerEntry[];
  patient: PatientBrief | null;
}

export interface DailyBillingReport {
  date: string;
  invoices: { issued: number; voided: number; grossTotal: number; discountTotal: number; netTotal: number; payerTotal: number; patientTotal: number };
  discounts: Array<{ code: string; name: string; count: number; amount: number }>;
  collections: Array<{ method: PaymentMethod; count: number; amount: number }>;
  collectedTotal: number;
  refunds: Array<{ method: PaymentMethod; count: number; amount: number }>;
  refundedTotal: number;
  receivables: { patientBalance: number; invoices: number; payerPending: number };
}

// ---- PhilHealth claims (libs/interoperability/src/lib/philhealth) ----------------------------------

export interface IntegrationSpecification {
  system: string;
  name: string;
  /** "dependency": no official specification yet — nothing can be transmitted. */
  status: "dependency" | "stubbed" | "implemented" | "certified";
  specificationVersion: string | null;
  note: string;
}

export interface ClaimReadinessCheck {
  code: string;
  ok: boolean;
  message: string;
}

export interface ClaimExchange {
  id: string;
  status: "queued" | "accepted" | "rejected" | "failed" | "not_configured";
  attempts: number;
  externalReference: string | null;
  outcomeDetail: { reasons?: Array<{ code: string; message: string }> };
  lastError: string | null;
  requestedAt: string;
  completedAt: string | null;
}

export interface PhilHealthClaimPreview {
  integration: IntegrationSpecification;
  invoiceId: string;
  ready: boolean;
  checks: ClaimReadinessCheck[];
  claim: {
    facility: { accreditationNumber: string | null };
    patient: { patientNumber: string; familyName: string; givenName: string; philhealthPin: string | null };
    coverage: { amountClaimed: number };
    servicePeriod: { from: string; to: string };
    diagnoses: Array<{ codeSystem: string; code: string; display: string; primary: boolean }>;
  } | null;
  submissions: ClaimExchange[];
  /** Informational: the latest answered eligibility check for the dates of service. */
  eligibility: EligibilityCheck | null;
}

export interface PhilHealthAccreditation {
  facilityId: string;
  accreditationNumber: string;
  validFrom: string | null;
  validUntil: string | null;
  version: number;
}

// ---- DOH case reporting (libs/interoperability/src/lib/doh) ----------------------------------------

export type CaseReportStatus = "pending_review" | "queued" | "reported" | "rejected" | "failed" | "dismissed";

export interface CaseReportSummary {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  diagnosisId: string;
  category: string;
  diagnosisCode: string;
  diagnosisDisplay: string;
  status: CaseReportStatus;
  reportedVia: "external_channel" | "adapter" | null;
  externalReference: string | null;
  statusReason: string | null;
  detectedAt: string;
  reviewedAt: string | null;
  version: number;
  /** Set when a check of earlier diagnoses opened it (rather than detection as the diagnosis was recorded). */
  rescanId: string | null;
  /** When it is due under the organization's own rule (migration 0074); null: the rule sets no deadline. */
  dueAt: string | null;
  /** Still waiting to be reported and past its due time. */
  overdue: boolean;
  patient: { patientNumber: string; displayName: string } | null;
}

export interface CaseReportDetail extends Omit<CaseReportSummary, "patient"> {
  integration: IntegrationSpecification;
  ready: boolean;
  checks: ClaimReadinessCheck[];
  report: {
    category: string;
    facility: { name: string; facilityCode: string | null };
    patient: {
      patientNumber: string;
      familyName: string;
      givenName: string;
      middleName: string | null;
      sex: string;
      birthDate: string;
      address: { line1: string | null; barangay: string | null; cityMunicipality: string; province: string | null; region: string | null } | null;
      contactNumber: string | null;
    };
    diagnosis: { code: string; display: string; certainty: string; recordedAt: string };
    consultation: { date: string; modality: string; clinician: string | null };
  };
  submissions: ClaimExchange[];
}

export interface ReportableRule {
  id: string;
  codeSystemKey: "icd-10";
  codePrefix: string;
  category: string;
  sourceNote: string | null;
  status: "active" | "inactive";
  createdAt: string;
  /** The organization's own deadline: report within this many days of the diagnosis (migration 0074). */
  reportWithinDays: number | null;
}

export interface DohFacilityCode {
  facilityId: string;
  facilityCode: string;
  version: number;
}

export interface EligibilityCheck {
  id: string;
  facilityId: string;
  patientId: string;
  serviceDate: string;
  status: "queued" | "eligible" | "not_eligible" | "undetermined" | "failed";
  source: "external_channel" | "adapter";
  externalReference: string | null;
  note: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface EligibilityOverview {
  integration: IntegrationSpecification;
  checks: EligibilityCheck[];
  readiness: ClaimReadinessCheck[] | null;
}

// ---- Integration exchange review (libs/interoperability/src/lib/exchange) ---------------------------

export interface ExchangeReviewItem {
  id: string;
  system: string;
  operation: string;
  status: "queued" | "accepted" | "rejected" | "failed" | "not_configured";
  resourceType: string;
  resourceId: string;
  patientId: string | null;
  patient: { patientNumber: string; displayName: string } | null;
  attempts: number;
  externalReference: string | null;
  outcomeDetail: { reasons?: Array<{ code: string; message: string }>; detail?: Record<string, string> };
  lastError: string | null;
  payloadDigest: string;
  payloadSealed: boolean;
  stalled: boolean;
  requestedAt: string;
  lastAttemptAt: string | null;
  completedAt: string | null;
  resolvedAt: string | null;
  resolutionNote: string | null;
}

export interface ExchangeReviewList {
  summary: { needsReview: number; stalled: number; queued: number };
  exchanges: ExchangeReviewItem[];
}

/** An archived copy of a released laboratory report (GET /laboratory/patients/:id/report-archive). */
export interface LabReportArchiveEntry {
  id: string;
  orderId: string;
  orderNumber: string;
  /** 1, 2, … per order: each release (or correction) of the order's results is a new version. */
  archiveVersion: number;
  resultCount: number;
  corrected: boolean;
  status: "pending" | "stored" | "failed";
  createdAt: string;
  storedAt: string | null;
}

// ---- Billing: patient deposits and credit notes (migration 0035) -----------------------------------

/** deposit (+), credit from a credit note (+), application to an invoice (−), release by a void (+), refund (−). */
export type AccountEntryKind = "deposit" | "credit" | "application" | "release" | "refund" | "transfer_in" | "transfer_out";

export interface AccountEntry {
  id: string;
  facilityId: string;
  patientId: string;
  kind: AccountEntryKind;
  amount: number;
  method: PaymentMethod | null;
  reference: string | null;
  receiptNumber: string | null;
  invoiceId: string | null;
  creditNoteId: string | null;
  applicationId: string | null;
  reason: string | null;
  recordedAt: string;
  /** On the account ledger (not on an invoice's entries). */
  invoiceNumber?: string | null;
  creditNoteNumber?: string | null;
}

/** The patient's deposit and credit balance at the selected facility. */
export interface PatientAccount {
  patientId: string;
  facilityId: string;
  balance: number;
  entries: AccountEntry[];
}

export interface CreditNoteLine {
  id: string;
  creditNoteId: string;
  invoiceItemId: string | null;
  debitNoteLineId?: string | null;
  description: string;
  amount: number;
}

export interface CreditNote {
  id: string;
  facilityId: string;
  patientId: string;
  invoiceId: string;
  creditNoteNumber: string;
  reason: string;
  amount: number;
  /** The part that reduced what the patient owed on the invoice. */
  appliedAmount: number;
  /** The part already paid, credited to the patient's account. */
  accountCredit: number;
  issuedBy: string;
  issuedAt: string;
  lines: CreditNoteLine[];
  invoiceNumber?: string | null;
}

/** What `GET /billing/invoices/:id` adds for deposits and credit notes. */
export interface InvoiceSettlement {
  depositAppliedTotal: number;
  creditedTotal: number;
  creditNoteTotal: number;
  accountEntries: AccountEntry[];
  creditNotes: CreditNote[];
}

export type InvoiceWithSettlement = InvoiceDetail & InvoiceSettlement;

export interface DailyAccountFigures {
  deposits: {
    received: Array<{ method: PaymentMethod; count: number; amount: number }>;
    receivedTotal: number;
    appliedTotal: number;
    refunds: Array<{ method: PaymentMethod; count: number; amount: number }>;
    refundedTotal: number;
    held: number;
  };
  creditNotes: { count: number; amount: number; appliedAmount: number; accountCredit: number };
}

export interface BillingPrefixes {
  invoicePrefix: string;
  receiptPrefix: string;
  creditNotePrefix: string;
}

// ---- DOH: checks of earlier diagnoses against the rules (libs/interoperability/src/lib/doh/doh-rescans.service.ts) ----

/** GET /doh/rescans: recent checks, with the organization's time zone and today's date there. */
export interface DohRescanOverview {
  timeZone: string;
  today: string;
  rescans: DohRescan[];
}

export type DohRescanStatus = "queued" | "running" | "completed" | "failed";

export interface DohRescan {
  id: string;
  fromDate: string;
  toDate: string;
  timeZone: string;
  status: DohRescanStatus;
  /** Coded diagnoses checked, those matching an active rule, and case reports this check opened. */
  scanned: number;
  matched: number;
  opened: number;
  lastError: string | null;
  requestedBy: string;
  requestedAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

// ---- Inventory (libs/inventory) ---------------------------------------------------------------------

export type InventoryCategory = "medicine" | "medical_supply" | "reagent" | "laboratory_consumable" | "dental_supply" | "ppe" | "vaccine" | "other";

export interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: InventoryCategory;
  stockUnit: string;
  tracksLots: boolean;
  controlled: boolean;
  status: "active" | "inactive";
  version: number;
}

export interface InventorySupplier {
  id: string;
  code: string;
  name: string;
  contact: string | null;
  status: "active" | "inactive";
}

export interface InventoryLocation {
  id: string;
  facilityId: string;
  code: string;
  name: string;
  status: "active" | "inactive";
}

export interface StockRow {
  location: { id: string; name: string };
  item: { id: string; code: string; name: string; category: InventoryCategory; stockUnit: string; controlled: boolean };
  onHand: number;
  usable: number;
  reorderLevel: number | null;
  status: "out" | "low" | "ok";
  lots: Array<{ lotId: string; lotNumber: string | null; expiryDate: string | null; quantity: number; expiry: "expired" | "expiring" | "ok" | "no_expiry" }>;
}

export interface InventoryMovement {
  id: string;
  movementGroupId: string;
  kind: "receipt" | "issue" | "transfer_out" | "transfer_in" | "adjustment" | "write_off" | "return";
  locationId: string;
  itemId: string;
  lotId: string;
  quantity: number;
  balanceAfter: number;
  supplierId: string | null;
  unitCost: number | null;
  reference: string | null;
  issuedTo: string | null;
  reason: string | null;
  /** The workflow that moved the stock (a dispense, a reagent load, a purchase order line, a dental procedure). */
  sourceType: "prescription_dispense" | "lab_reagent_load" | "purchase_order_line" | "dental_procedure" | null;
  sourceId: string | null;
  recordedBy: string;
  recordedAt: string;
  itemName: string;
  stockUnit: string;
  locationName: string;
  lotNumber: string | null;
  expiryDate: string | null;
}

export type PurchaseOrderStatus = "draft" | "submitted" | "approved" | "partially_received" | "received" | "cancelled" | "closed";

/** GET /inventory/purchase-orders(/:id) */
export interface PurchaseOrder {
  id: string;
  facilityId: string;
  poNumber: string;
  supplierId: string;
  locationId: string;
  status: PurchaseOrderStatus;
  expectedDate: string | null;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  submittedBy: string | null;
  submittedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  endedBy: string | null;
  endedAt: string | null;
  endReason: string | null;
  updatedAt: string;
  version: number;
  supplier: { id: string; code: string; name: string } | null;
  location: { id: string; name: string } | null;
  /** The organization's own procurement method and its reference (migration 0074). */
  procurementMethodId: string | null;
  procurementReference: string | null;
  procurementMethod: { id: string; code: string; name: string; referenceLabel: string | null } | null;
  lines: Array<{
    id: string;
    lineNumber: number;
    item: { id: string; code: string; name: string; stockUnit: string; tracksLots: boolean; controlled: boolean };
    quantityOrdered: number;
    quantityReceived: number;
    outstanding: number;
    /** Centavos per stock unit. */
    unitCost: number | null;
  }>;
  /** Centavos, over the priced lines. */
  totalCost: number;
  unpricedLines: number;
  submittedByYou: boolean;
}

/** GET /inventory/reorder-suggestions */
export interface ReorderSuggestion {
  location: { id: string; name: string };
  item: { id: string; code: string; name: string; stockUnit: string; category: InventoryCategory };
  usable: number;
  onOrder: number;
  reorderLevel: number;
  reorderQuantity: number | null;
  suggestedQuantity: number | null;
  lastSupplier: { id: string; name: string; unitCost: number | null } | null;
}

// ---- Dispensing (libs/prescription) ---------------------------------------------------------------

/** GET /dispensing/stock */
export interface DispensableStock {
  locationId: string;
  locationName: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  stockUnit: string;
  controlled: boolean;
  quantity: number;
}

export interface PrescriptionDispense {
  id: string;
  facilityId: string;
  prescriptionId: string;
  prescriptionItemId: string;
  patientId: string;
  inventoryItemId: string;
  locationId: string;
  quantity: number;
  itemName: string;
  stockUnit: string;
  stockMovementGroupId: string;
  note: string | null;
  dispensedBy: string;
  dispensedAt: string;
  status: "recorded" | "reversed";
  reversedBy: string | null;
  reversedAt: string | null;
  reversalReason: string | null;
}

/** GET /dispensing/prescriptions/:id */
export interface DispensingView {
  prescription: Prescription;
  patient: { patientNumber: string; displayName: string; sex: string; age: number } | null;
  items: Array<{
    prescriptionItemId: string;
    lineNumber: number;
    prescribed: { quantity: number; quantityUnit: string; refills: number };
    dispensed: Array<{ stockUnit: string; quantity: number }>;
    /** In the prescribed unit; null when something was dispensed in another unit. */
    remaining: number | null;
  }>;
  dispenses: PrescriptionDispense[];
}

/** GET /dispensing/dispenses */
export interface RecentDispenses {
  date: string;
  dispenses: Array<PrescriptionDispense & { patient: { patientNumber: string; displayName: string } | null }>;
}

// ---- Dental (libs/dental) ------------------------------------------------------------------------

export type DentalProcedureSite = "mouth" | "tooth" | "surface";
export type DentalChartEffect = "restoration" | "sealant" | "crown" | "root_canal" | "missing" | "implant" | "pontic";

export interface DentalProcedureType {
  id: string;
  code: string;
  name: string;
  site: DentalProcedureSite;
  chartEffect: DentalChartEffect | null;
  status: "active" | "inactive";
  version: number;
  /** The procedures this one may turn out to be (fee ranges on estimates; migration 0066). */
  alternativeIds: string[];
}

export interface DentalSettings {
  notation: ToothNotation;
  procedureTypes: DentalProcedureType[];
}

export interface DentalChartTooth {
  tooth: string;
  findings: ToothFinding[];
  note: string | null;
  source: { type: "examination" | "procedure"; id: string };
  recordedAt: string;
  recordedBy: string;
  recordedByName: string | null;
}

export interface DentalToothHistoryEntry {
  tooth: string;
  findings: ToothFinding[];
  note: string | null;
  source: { type: "examination" | "procedure"; id: string; status: DentalRecordStatus };
  recordedAt: string;
  recordedByName: string | null;
}

export type DentalRecordStatus = "recorded" | "entered_in_error";

export interface DentalExamination {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  practitionerId: string;
  practitionerName: string | null;
  oralHygiene: "good" | "fair" | "poor" | null;
  notes: string | null;
  status: DentalRecordStatus;
  enteredInErrorReason: string | null;
  recordedAt: string;
  teeth: Array<{ tooth: string; findings: ToothFinding[]; note: string | null }>;
}

export type DentalPlanStatus = "proposed" | "accepted" | "in_progress" | "completed" | "declined" | "discontinued";
export type DentalPlanItemStatus = "proposed" | "accepted" | "declined" | "completed" | "cancelled";

export interface DentalPlanItem {
  id: string;
  planId: string;
  phase: number;
  procedureTypeId: string;
  procedure: { code: string; name: string; site: DentalProcedureSite } | null;
  tooth: string | null;
  surfaces: ToothSurface[];
  note: string | null;
  status: DentalPlanItemStatus;
  procedureId: string | null;
  version: number;
  /** The listed price (centavos; null: none) the item carried when the patient decided it, and the date priced on. */
  decisionEstimate?: number | null;
  decisionEstimateOn?: string | null;
  /** The high end when the item had a fee range at the decision (decisionEstimate is then the low end). */
  decisionEstimateHigh?: number | null;
}

/** GET /dental/treatment-plans/:id/estimate (libs/dental/src/lib/plans/dental-fee-estimates.ts). Amounts in centavos. */
export interface DentalPlanEstimate {
  planId: string;
  planStatus: DentalPlanStatus;
  pricedOn: string;
  currency: "PHP";
  items: Array<{
    itemId: string;
    phase: number;
    tooth: string | null;
    surfaces: ToothSurface[];
    procedure: { code: string; name: string } | null;
    status: DentalPlanItemStatus;
    /** In the estimate: awaiting the patient's decision, or accepted and not yet done; null: not part of it. */
    part: "awaiting" | "accepted" | null;
    listed: { serviceCode: string; serviceName: string; unitPrice: number; perSurface: boolean } | null;
    /** Surfaces charged when priced per surface (at least one), else 1; null without a listed price. */
    quantity: number | null;
    /** The listed price times the quantity; null without a listed price. */
    amount: number | null;
    /** With procedures it may turn out to be: the range of listed prices and each of them (null: a single price). */
    range: {
      low: number;
      high: number;
      unpricedAlternatives: number;
      alternatives: Array<{ code: string; name: string; unitPrice: number | null; amount: number | null }>;
    } | null;
    atDecision: { amount: number | null; high: number | null; pricedOn: string } | null;
  }>;
  totals: {
    awaitingDecision: number;
    accepted: number;
    remaining: number;
    awaitingDecisionHigh: number;
    acceptedHigh: number;
    remainingHigh: number;
    unpricedItems: number;
  };
  disclaimer: string;
  note: string | null;
  /** Until when a printed estimate holds (the organization's validity days; migration 0074). */
  validUntil: string | null;
  /** A decision recorded by staff needs a signed written estimate covering the items decided. */
  writtenRequired: boolean;
  /** Signed written estimates recorded for the plan, newest first. */
  written: DentalWrittenEstimate[];
}

export interface DentalTreatmentPlan {
  id: string;
  facilityId: string;
  patientId: string;
  practitionerId: string;
  practitionerName?: string | null;
  title: string;
  notes: string | null;
  status: DentalPlanStatus;
  decisionNote: string | null;
  decidedAt: string | null;
  /** Where the latest decision was taken: told to staff, or by the patient in MyHealth. */
  decisionChannel: "in_person" | "portal" | null;
  discontinuedReason: string | null;
  createdAt: string;
  version: number;
  items: DentalPlanItem[];
}

export interface DentalProcedure {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  practitionerId: string;
  practitionerName: string | null;
  procedureTypeId: string;
  procedure: { code: string; name: string };
  label: string;
  tooth: string | null;
  surfaces: ToothSurface[];
  notes: string | null;
  planItemId: string | null;
  status: DentalRecordStatus;
  enteredInErrorReason: string | null;
  performedAt: string;
}

export type DentalImageKind = "periapical" | "bitewing" | "panoramic" | "cephalometric" | "occlusal" | "cbct" | "intraoral_photo" | "extraoral_photo" | "other";

export interface DentalImage {
  id: string;
  patientId: string;
  documentId: string;
  encounterId: string | null;
  kind: DentalImageKind;
  teeth: string[];
  takenOn: string;
  notes: string | null;
  status: DentalRecordStatus;
  enteredInErrorReason: string | null;
  recordedAt: string;
  recordedByName: string | null;
  /** Shared with the patient in MyHealth (null when not). */
  release: { releasedAt: string; releasedBy: string } | null;
}

export interface DentalRecord {
  patient: PatientBrief & { id: string };
  notation: ToothNotation;
  chart: DentalChartTooth[];
  examinations: DentalExamination[];
  plans: DentalTreatmentPlan[];
  procedures: DentalProcedure[];
  images: DentalImage[];
  perioCharts: DentalPerioChartSummaryItem[];
}

export type DentalPerioSite = "MB" | "B" | "DB" | "ML" | "L" | "DL";

/** Figures over a periodontal chart's measurements (display aid, not a classification). */
export interface DentalPerioSummary {
  teeth: number;
  sitesProbed: number;
  bleedingPercent: number | null;
  plaquePercent: number | null;
  sitesDepth4Plus: number;
  sitesDepth6Plus: number;
  maxProbingDepth: number | null;
  meanAttachmentLevel: number | null;
  suppurationSites: number;
  mobileTeeth: number;
  furcationTeeth: number;
}

export interface DentalPerioChartSummaryItem {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  practitionerId: string;
  practitionerName: string | null;
  notes: string | null;
  status: DentalRecordStatus;
  enteredInErrorReason: string | null;
  recordedAt: string;
  summary: DentalPerioSummary;
}

export interface DentalPerioTooth {
  tooth: string;
  mobility: number | null;
  furcation: number | null;
  sites: Array<{ site: DentalPerioSite; probingDepth: number | null; gingivalMargin: number | null; bleeding: boolean; suppuration: boolean; plaque: boolean }>;
}

export interface DentalPerioChange {
  tooth: string;
  site: DentalPerioSite;
  before: number;
  after: number;
}

/** GET /dental/perio-charts/:id */
export interface DentalPerioChartDetail extends DentalPerioChartSummaryItem {
  teeth: DentalPerioTooth[];
  previous: { id: string; recordedAt: string; summary: DentalPerioSummary; changes: { deeper: DentalPerioChange[]; shallower: DentalPerioChange[] } } | null;
}

export interface DentalVisit {
  encounterId: string;
  patientId: string;
  practitionerId: string;
  practitionerName: string;
  status: "in_progress" | "completed" | "entered_in_error";
  startedAt: string;
  chiefComplaint: string | null;
  patient: PatientBrief | null;
  examinations: number;
  procedures: number;
}

export interface DentalVisits {
  date: string;
  visits: DentalVisit[];
}

// ---- Laboratory quality control and instruments (Phase 9, /laboratory/qc, /laboratory/instruments) ----

export type QcStatus = "accepted" | "warning" | "rejected";
export type QcRejectRule = "1_3s" | "2_2s" | "R_4s" | "4_1s" | "10_x";
export type LabInstrumentStatus = "active" | "out_of_service" | "retired";
export type LabInstrumentEventKind = "maintenance" | "calibration" | "repair" | "verification" | "out_of_service" | "returned_to_service" | "retired";

export interface LabInstrument {
  id: string;
  facilityId: string;
  departmentId: string | null;
  code: string;
  name: string;
  manufacturer: string | null;
  model: string | null;
  serialNumber: string | null;
  status: LabInstrumentStatus;
  version: number;
  lastCalibration: { performedAt: string; outcome: "pass" | "fail" | null; nextDueOn: string | null } | null;
  lastMaintenance: { performedAt: string; nextDueOn: string | null } | null;
  calibrationOverdue: boolean;
}

export interface LabInstrumentLogEntry {
  id: string;
  instrumentId: string;
  kind: LabInstrumentEventKind;
  outcome: "pass" | "fail" | null;
  performedAt: string;
  nextDueOn: string | null;
  notes: string | null;
  recordedAt: string;
  recordedByName: string | null;
}

export interface LabQcTarget {
  id: string;
  qcLotId: string;
  testId: string;
  instrumentId: string;
  mean: number;
  sd: number;
  source: string | null;
  effectiveFrom: string;
  testCode: string;
  testName: string;
  unit: string | null;
  instrumentName: string;
}

export interface LabQcLot {
  id: string;
  materialId: string;
  lotNumber: string;
  expiresOn: string;
  status: "active" | "retired";
  targets: LabQcTarget[];
}

export interface LabQcMaterial {
  id: string;
  code: string;
  name: string;
  level: string;
  manufacturer: string | null;
  status: "active" | "inactive";
  lots: LabQcLot[];
}

export interface LabQcRun {
  id: string;
  facilityId: string;
  instrumentId: string;
  testId: string;
  qcLotId: string;
  value: number;
  targetMean: number;
  targetSd: number;
  zScore: number;
  status: QcStatus;
  violations: string[];
  comment: string | null;
  runAt: string;
  enteredByName: string | null;
  lotNumber: string;
  materialName: string;
  level: string;
  actions: Array<{ id: string; action: string; recordedAt: string; recordedByName: string | null }>;
  reagents: LabRecordedReagent[];
}

export interface LabQcBoard {
  policy: { qcRequired: boolean; qcValidHours: number; qcRejectRules: QcRejectRule[]; qcAfterReagentChange: boolean };
  rows: Array<{
    instrumentId: string;
    instrumentName: string;
    instrumentStatus: LabInstrumentStatus;
    testId: string;
    testCode: string;
    testName: string;
    unit: string | null;
    decisiveRun: { id: string; status: QcStatus; runAt: string; qcLotId: string; violations: string[] } | null;
    lots: Array<{ runId: string; qcLotId: string; status: QcStatus; runAt: string; violations: string[] }>;
    resultsAllowed: boolean;
    /** Runs from here on count (the QC window, or the newest reagent lot change). */
    qcSince: string;
    reagents: Array<LabRecordedReagent & { loadedAt: string; expired: boolean }>;
  }>;
}

// ---- PhilHealth YAKAP (libs/philhealth/src/lib/yakap*.ts) --------------------------------------------

/** PhilHealth's answer about a patient's YAKAP registration, in the platform's own neutral vocabulary (recorded, never decided). */
export type YakapRegistrationStatus = "registered" | "not_registered" | "pending" | "unknown";

export interface YakapParticipation {
  id: string;
  facilityId: string;
  participationReference: string;
  validFrom: string | null;
  validUntil: string | null;
  updatedBy: string;
  updatedAt: string;
  version: number;
}

export interface YakapRegistration {
  id: string;
  facilityId: string;
  patientId: string;
  status: YakapRegistrationStatus;
  effectiveDate: string | null;
  externalReference: string | null;
  note: string | null;
  recordedBy: string;
  recordedAt: string;
}

export interface YakapRegistrationOverview {
  integration: IntegrationSpecification;
  /** The selected facility's participation reference (null when none is recorded or no facility is selected). */
  participation: YakapParticipation | null;
  registrations: YakapRegistration[];
}

export interface YakapConsultation {
  encounterId: string;
  facilityId: string;
  facilityName: string;
  date: string;
  modality: string;
  status: "in_progress" | "completed" | "entered_in_error";
  visitTypeName: string | null;
  clinicianName: string | null;
  latestSubmission: ClaimExchange | null;
}

export interface YakapConsultationList {
  integration: IntegrationSpecification;
  consultations: YakapConsultation[];
}

/** The platform's format-neutral package of one consultation (not PhilHealth's format). */
export interface YakapEncounterPackage {
  model: "platform-yakap-1";
  facility: { id: string; name: string; participationReference: string | null };
  patient: {
    patientNumber: string;
    familyName: string;
    givenName: string;
    middleName: string | null;
    sex: string;
    birthDate: string;
    philhealthPin: string | null;
  };
  registration: { status: YakapRegistrationStatus; effectiveDate: string | null; reference: string | null; recordedAt: string } | null;
  encounter: {
    id: string;
    date: string;
    startedAt: string;
    completedAt: string | null;
    modality: string;
    visitType: string | null;
    clinician: { name: string; profession: string; licenseNumber: string | null } | null;
  };
  diagnoses: Array<{ codeSystem: "icd-10"; code: string; display: string; primary: boolean; certainty: string }>;
  prescriptions: Array<{
    prescriptionNumber: string;
    issuedAt: string;
    items: Array<{ genericName: string; brandName: string | null; strength: string | null; dosageForm: string | null; quantity: number; quantityUnit: string }>;
  }>;
  labOrders: Array<{ orderNumber: string; orderedAt: string; tests: Array<{ code: string; name: string; loincCode: string | null }> }>;
}

export interface YakapPackagePreview {
  integration: IntegrationSpecification;
  encounterId: string;
  patientId: string;
  consultation: {
    date: string;
    modality: string;
    status: "in_progress" | "completed" | "entered_in_error";
    facilityId: string;
    facilityName: string;
    visitTypeName: string | null;
    clinicianName: string | null;
  };
  registration: { status: YakapRegistrationStatus; effectiveDate: string | null; externalReference: string | null; recordedAt: string } | null;
  ready: boolean;
  checks: ClaimReadinessCheck[];
  /** PIN masked. Null until the readiness checks pass. */
  package: YakapEncounterPackage | null;
  submissions: ClaimExchange[];
}
// ---- Laboratory send-outs to reference laboratories (Phase 8) -----------------------------------------
// The declarations below extend LabResult, LabOrderItem and LabDashboard (interface merging).

export type LabSendOutStatus = "prepared" | "dispatched" | "results_received" | "rejected" | "cancelled";

export interface LabResult {
  /** Performed by a reference laboratory (null: the facility's own laboratory); the name is a snapshot. */
  sendOutId: string | null;
  referenceLaboratoryId: string | null;
  performingLaboratory: string | null;
}

/** The latest send-out of a test on its current specimen. */
export interface LabItemSendOut {
  id: string;
  status: LabSendOutStatus;
  referenceLaboratoryId: string;
  referenceLaboratoryName: string;
  dispatchedAt: string | null;
  referenceAccession: string | null;
  resultsReceivedAt: string | null;
  rejectionReason: string | null;
}

export interface LabOrderItem {
  sendOut: LabItemSendOut | null;
}

export interface LabDashboard {
  sendOutsToDispatch: number;
  sendOutsAwaitingResults: number;
  sendOutsOverdue: number;
}

/** GET /laboratory/reference-labs */
export interface ReferenceLaboratory {
  id: string;
  code: string;
  name: string;
  contactName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  /** As recorded by staff; not verified. */
  accreditationReference: string | null;
  notes: string | null;
  status: "active" | "inactive";
  version: number;
}

/** GET /laboratory/referrals (selected facility) */
export interface LabTestReferral {
  facilityId: string;
  testId: string;
  testCode: string;
  testName: string;
  testTurnaroundMinutes: number | null;
  referenceLaboratoryId: string;
  referenceLaboratoryName: string;
  referenceLaboratoryStatus: "active" | "inactive";
  turnaroundMinutes: number | null;
  updatedAt: string;
  version: number;
}

/** GET /laboratory/send-outs row */
export interface LabSendOut {
  id: string;
  status: LabSendOutStatus;
  facilityId: string;
  patientId: string;
  orderId: string;
  orderItemId: string;
  specimenId: string;
  referenceLaboratoryId: string;
  referenceLaboratoryName: string;
  turnaroundMinutes: number | null;
  preparedAt: string;
  preparedByName: string | null;
  dispatchId: string | null;
  manifestNumber: string | null;
  dispatchedAt: string | null;
  referenceAccession: string | null;
  resultsReceivedAt: string | null;
  resultsReceivedByName: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  /** Turnaround counted from dispatch. */
  dueAt: string | null;
  minutesOut: number | null;
  overdue: boolean;
  orderNumber: string;
  priority: LabPriority;
  testCode: string;
  testName: string;
  itemStatus: LabItemStatus;
  accessionNumber: string;
  collectedAt: string;
  specimenTypeName: string;
  patient: PatientBrief | null;
  version: number;
}

/** GET /laboratory/send-out-dispatches/:id (the list rows carry a count instead of the send-outs) */
export interface LabSendOutDispatch {
  id: string;
  facilityId: string;
  referenceLaboratoryId: string;
  referenceLaboratoryName: string | null;
  manifestNumber: string;
  courier: string;
  courierReference: string | null;
  dispatchedAt: string;
  dispatchedByName: string | null;
  electronicReference: string | null;
  electronicAcknowledgedAt: string | null;
}

export interface LabSendOutDispatchSummary extends LabSendOutDispatch {
  sendOuts: number;
}

export interface LabSendOutDispatchDetail extends LabSendOutDispatch {
  sendOuts: LabSendOut[];
}

/** GET /integrations/reference-laboratories/dispatches/:id/submissions */
export interface ReferenceLabSubmissionStatus {
  integration: {
    system: string;
    name: string;
    status: "dependency" | "stubbed" | "implemented" | "certified";
    specificationVersion: string | null;
    note: string;
  };
  dispatchId: string;
  ready: boolean;
  checks: Array<{ key: string; ok: boolean; message: string }>;
  submissions: Array<{
    id: string;
    status: string;
    attempts: number;
    externalReference: string | null;
    lastError: string | null;
    requestedAt: string;
    completedAt: string | null;
  }>;
}

// ---- FHIR imports (GET/POST /fhir-imports; interop.fhir.import.review) and external history -----------

/** Where an allergy came from (declaration merged into AllergyRecord above; migration 0048). */
export interface AllergyRecord {
  source?: "staff" | "external_import";
  /** "fhir-import:<import id>#<entry index>" for an accepted import. */
  sourceReference?: string | null;
}

export type FhirImportStatus = "pending_review" | "accepted" | "partially_accepted" | "rejected";
export type FhirImportEntryOutcome = "pending" | "accepted" | "rejected" | "not_supported";
export type FhirImportKind =
  "patient" | "allergy" | "condition" | "observation" | "medication" | "document" | "immunization" | "procedure" | "family_history" | "not_supported";

export interface FhirImportSummary {
  id: string;
  status: FhirImportStatus;
  sourceKind: "bundle" | "resource";
  bundleType: "collection" | "document" | "searchset" | null;
  declaredSource: string | null;
  resourceCounts: Record<string, number>;
  entryCount: number;
  patientId: string | null;
  matchedAt: string | null;
  rejectionReason: string | null;
  receivedAt: string;
  completedAt: string | null;
  contentPurged: boolean;
  version: number;
}

export interface FhirImportListItem extends FhirImportSummary {
  pendingEntries: number;
  patient: { patientNumber: string; displayName: string } | null;
}

export interface ImportedCode {
  system: string | null;
  code: string | null;
  display: string | null;
}

interface ImportedBase {
  resourceType: string;
  acceptable: boolean;
  notes: string[];
}
export type SubjectMatch = "import_patient" | "other_patient" | "not_stated";

export interface ImportedPatient extends ImportedBase {
  kind: "patient";
  familyName: string | null;
  givenNames: string[];
  nameText: string | null;
  suffix: string | null;
  sex: "male" | "female" | "unknown" | null;
  gender: string | null;
  birthDate: string | null;
  deceased: boolean;
  identifiers: Array<{ system: string | null; value: string; type: string | null }>;
  telecom: Array<{ system: string | null; value: string; use: string | null }>;
  addresses: Array<{
    use: string | null;
    lines: string[];
    city: string | null;
    district: string | null;
    state: string | null;
    postalCode: string | null;
    country: string | null;
    text: string | null;
  }>;
}

export interface ImportedAllergyItem extends ImportedBase {
  kind: "allergy";
  subject: SubjectMatch;
  substance: string | null;
  codes: ImportedCode[];
  category: string;
  criticality: "low" | "high" | "unable_to_assess";
  severity: "mild" | "moderate" | "severe" | null;
  reaction: string | null;
  clinicalStatus: string | null;
  verificationStatus: string | null;
  recordedDate: string | null;
}

export interface ImportedConditionItem extends ImportedBase {
  kind: "condition";
  subject: SubjectMatch;
  display: string | null;
  codes: ImportedCode[];
  category: string | null;
  clinicalStatus: string | null;
  verificationStatus: string | null;
  onset: string | null;
  abatement: string | null;
  recordedDate: string | null;
}

export interface ImportedObservationItem extends ImportedBase {
  kind: "observation";
  subject: SubjectMatch;
  category: "laboratory" | "vital-signs" | "other";
  display: string | null;
  codes: ImportedCode[];
  value: string | null;
  interpretation: string | null;
  referenceRange: string | null;
  status: string;
  effective: string | null;
}

export interface ImportedMedicationItem extends ImportedBase {
  kind: "medication";
  subject: SubjectMatch;
  statement: "statement" | "request";
  medication: string | null;
  codes: ImportedCode[];
  dosage: string | null;
  status: string;
  date: string | null;
}

export interface ImportedDocumentItem extends ImportedBase {
  kind: "document";
  subject: SubjectMatch;
  type: string | null;
  description: string | null;
  status: string;
  date: string | null;
  attachments: Array<{ contentType: string | null; title: string | null; size: number | null; inline: boolean; url: string | null }>;
}

export type ImportedItem =
  | ImportedPatient
  | ImportedAllergyItem
  | ImportedConditionItem
  | ImportedObservationItem
  | ImportedMedicationItem
  | ImportedDocumentItem
  | ImportedImmunizationItem
  | ImportedProcedureItem
  | ImportedFamilyHistoryItem
  | (ImportedBase & { kind: "not_supported" });

export interface FhirImportEntry {
  id: string;
  index: number;
  resourceType: string;
  kind: FhirImportKind;
  /** What accepting creates. */
  becomes: "allergy" | "immunization" | "past_procedure" | "family_history" | "external_history" | "patient_match" | null;
  outcome: FhirImportEntryOutcome;
  reason: string | null;
  resultType: "allergy_intolerance" | "external_history_entry" | "immunization" | "past_procedure" | "family_history_entry" | "patient" | null;
  resultId: string | null;
  decidedAt: string | null;
  /** Null once the received content was deleted by the retention rule. */
  item: ImportedItem | null;
}

export interface ImportPatientBrief {
  id: string;
  patientNumber: string;
  displayName: string;
  sex: PatientSex;
  birthDate: string;
  status: string;
}

export interface FhirImportDetail extends FhirImportSummary {
  patient: ImportPatientBrief | null;
  importedPatient: ImportedPatient | null;
  registration: {
    possible: boolean;
    draft: {
      familyName: string;
      givenName: string;
      suffix?: string;
      sex: string;
      birthDate: string;
      contacts: Array<{ system: string; value: string }>;
      addresses: Array<{ line1?: string; cityMunicipality: string; province?: string; region?: string; postalCode?: string }>;
      identifiers: Array<{ type: string; value: string }>;
    } | null;
  };
  entries: FhirImportEntry[];
}

export interface FhirImportCandidates {
  searchable: boolean;
  candidates: Array<{ patient: ImportPatientBrief; level: "certain" | "high" | "possible"; reasons: string[] }>;
}

/** GET /patients/:id/external-history (clinical.read). */
export interface ExternalHistoryEntry {
  id: string;
  patientId: string;
  kind: "condition" | "observation" | "medication" | "document";
  category: string | null;
  display: string;
  codeSystem: string | null;
  code: string | null;
  valueText: string | null;
  statusText: string | null;
  effectiveText: string | null;
  source: "external_import";
  sourceReference: string;
  declaredSource: string | null;
  status: "active" | "entered_in_error";
  enteredInErrorReason: string | null;
  recordedAt: string;
}

// ---- Billing: debit notes, payer credits, packages, online payment, tax profile (migrations 0036–0039) ----

export type TaxClass = "vatable" | "vat_exempt" | "zero_rated";
export type VatStatus = "not_configured" | "vat_registered" | "non_vat";

export interface DebitNoteLine {
  id: string;
  debitNoteId: string;
  serviceId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface DebitNote {
  id: string;
  facilityId: string;
  patientId: string;
  invoiceId: string;
  debitNoteNumber: string;
  reason: string;
  amount: number;
  issuedBy: string;
  issuedAt: string;
  lines: DebitNoteLine[];
  invoiceNumber?: string | null;
}

/** A credit note's part that reduced a payer's coverage. */
export interface CreditNotePayer {
  id: string;
  creditNoteId: string;
  invoicePayerId: string;
  amount: number;
  payerName?: string;
}

export interface OnlinePayment {
  id: string;
  amount: number;
  status: "pending" | "succeeded" | "failed" | "cancelled" | "expired";
  provider: string;
  paidAmount: number | null;
  failureCode: string | null;
  createdAt: string;
  completedAt: string | null;
}

/** What `GET /billing/invoices/:id` adds for debit notes, payer credits, online payment and the tax snapshot. */
export interface InvoiceFollowUps {
  debitNotes: DebitNote[];
  debitedTotal: number;
  onlinePayments: OnlinePayment[];
  creditNotes: Array<CreditNote & { payerAmount: number; payers: CreditNotePayer[] }>;
  payers: Array<InvoiceCoverage & { creditedAmount: number }>;
  items: Array<InvoiceLine & { taxClass: TaxClass | null; vatAmount: number }>;
  taxStatus: VatStatus | null;
  vatRateBp: number | null;
  sellerRegisteredName: string | null;
  sellerTin: string | null;
  vatableSales: number;
  vatAmount: number;
  vatExemptSales: number;
  zeroRatedSales: number;
}

export type InvoiceFull = Omit<InvoiceWithSettlement, "creditNotes" | "payers" | "items"> & InvoiceFollowUps;

export interface BillingPackage extends BillingService {
  isPackage: true;
  packageValidityDays: number | null;
  items: Array<{ serviceId: string; serviceCode: string; serviceName: string; quantity: number }>;
}

export interface PackageEnrollment {
  id: string;
  facilityId: string;
  patientId: string;
  packageServiceId: string;
  packageName: string;
  packageCode: string;
  status: "active" | "cancelled";
  startsOn: string;
  endsOn: string | null;
  cancelReason: string | null;
  version: number;
  saleCharge: { id: string; status: BillingCharge["status"]; invoiceId: string | null } | null;
  items: Array<{ serviceId: string; serviceName: string; included: number; used: number; left: number }>;
}

/** The organization's own tax and document settings (BIR as configuration). */
export interface TaxProfile {
  registeredName: string | null;
  tin: string | null;
  businessAddress: string | null;
  vatStatus: VatStatus;
  vatRateBp: number | null;
  permitReference: string | null;
  documentNote: string | null;
  depositsAcrossFacilities: boolean;
  version: number;
}

export type SequenceKind = "invoice" | "receipt" | "credit_note" | "debit_note";

export interface BillingSettingsFull extends BillingPrefixes {
  debitNotePrefix: string;
  series: Array<{ kind: SequenceKind; prefix: string; nextValue: number; lastValue: number | null }>;
}

/** What the patient account view adds when deposits can be used across facilities. */
export interface SharedAccount {
  usableAcrossFacilities: boolean;
  facilities: Array<{ facilityId: string; facilityName: string; balance: number }> | null;
  organizationBalance: number | null;
}

export interface DailyNoteFigures {
  debitNotes: { count: number; amount: number };
  creditNotes: { count: number; amount: number; appliedAmount: number; accountCredit: number; payerAmount: number };
}

// ---- Reagent lots on instruments (Phase 9) ----------------------------------------------------------

export interface LabRecordedReagent {
  loadId: string;
  itemCode: string;
  itemName: string;
  lotNumber: string | null;
  expiryDate: string | null;
}

export interface LabReagentLoad {
  id: string;
  instrumentId: string;
  instrumentName: string;
  testId: string | null;
  testName: string | null;
  inventoryItemId: string;
  inventoryLotId: string;
  itemCode: string;
  itemName: string;
  lotNumber: string | null;
  expiryDate: string | null;
  loadedAt: string;
  loadedByName: string | null;
  unloadedAt: string | null;
  unloadedByName: string | null;
  unloadReason: string | null;
  /** Stock taken from inventory when the lot was loaded. */
  stockLocationId: string | null;
  stockQuantity: number | null;
  /** Tests the load holds (stock taken × yield, or stated at the load); null when not known (migration 0064). */
  capacityTests: number | null;
  expired: boolean;
  /** Runs counted against the load and what is left. */
  use: LabReagentUseSummary;
}

/** GET /laboratory/reagents/available */
export interface LabAvailableReagentLot {
  lotId: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  lotNumber: string | null;
  expiryDate: string | null;
  quantity: number;
  stockUnit: string;
}

// ---- Integration payload keys (libs/interoperability/src/lib/exchange/payload-keys.service.ts; platform administrators) ----

export interface PayloadKeyUsage {
  /** null: sealed before key ids existed. */
  keyId: string | null;
  configured: boolean;
  current: boolean;
  queuedPayloads: number;
  importContents: number;
}

export interface PayloadKeyOverview {
  currentKeyId: string;
  keys: PayloadKeyUsage[];
}

/** Rate-limit refusals per route template and Asia/Manila day, platform-wide (platform administrators). */
export interface RateLimitRefusals {
  days: number;
  timeZone: string;
  rows: Array<{ day: string; route: string; refusals: number }>;
}

// ---- Laboratory quality management (Phase 9): temperatures, nonconformance, EQA, competency ----------------

export type StorageUnitKind = "refrigerator" | "freezer" | "incubator" | "water_bath" | "room" | "other";

export interface LabStorageUnit {
  id: string;
  facilityId: string;
  departmentId: string | null;
  code: string;
  name: string;
  kind: StorageUnitKind;
  minCelsius: number;
  maxCelsius: number;
  readingIntervalHours: number | null;
  status: "active" | "retired";
  version: number;
  lastReading: { celsius: number; readAt: string; outOfRange: boolean } | null;
  readingDue: boolean;
  excursionsLast7Days: number;
}

export interface LabTemperatureReading {
  id: string;
  storageUnitId: string;
  celsius: number;
  minCelsius: number;
  maxCelsius: number;
  outOfRange: boolean;
  readAt: string;
  note: string | null;
  recordedByName: string | null;
  nonconformanceId: string | null;
}

export type NonconformanceCategory =
  "pre_analytical" | "analytical" | "post_analytical" | "equipment" | "temperature_excursion" | "qc_failure" | "eqa_failure" | "safety" | "complaint" | "other";
export type NonconformanceSeverity = "minor" | "major" | "critical";
export type NonconformanceEntryKind = "note" | "correction" | "root_cause" | "corrective_action" | "preventive_action" | "effectiveness_check";

export interface LabNonconformance {
  id: string;
  facilityId: string;
  number: string;
  category: NonconformanceCategory;
  severity: NonconformanceSeverity;
  title: string;
  description: string;
  occurredAt: string;
  instrumentId: string | null;
  instrumentName: string | null;
  qcRunId: string | null;
  temperatureReadingId: string | null;
  eqaResultId: string | null;
  specimenId: string | null;
  specimenAccession: string | null;
  status: "open" | "investigating" | "closed";
  reportedAt: string;
  reportedByName: string | null;
  closedAt: string | null;
  version: number;
}

export interface LabNonconformanceDetail extends LabNonconformance {
  entries: Array<{ id: string; kind: NonconformanceEntryKind | "reclassified" | "closed"; body: string; recordedAt: string; recordedByName: string | null }>;
  missingToClose: string[];
}

export interface LabEqaScheme {
  id: string;
  code: string;
  provider: string;
  name: string;
  status: "active" | "inactive";
}

export type EqaEvaluation = "acceptable" | "unacceptable" | "not_graded";

export interface LabEqaSurvey {
  id: string;
  facilityId: string;
  schemeId: string;
  roundCode: string;
  receivedOn: string;
  dueOn: string | null;
  scheme: { id: string; code: string; provider: string; name: string };
  status: "received" | "reported" | "evaluated";
  results: Array<{
    id: string;
    testId: string;
    testName: string;
    sampleCode: string;
    reportedValue: string;
    reportedByName: string | null;
    evaluation: EqaEvaluation | null;
    targetValue: string | null;
    providerScore: string | null;
    evaluationNote: string | null;
    evaluatedByName: string | null;
    nonconformance: { id: string; number: string } | null;
  }>;
}

export type CompetencyMethod = "direct_observation" | "blind_sample" | "record_review" | "written_assessment" | "other";

export interface LabCompetencyOverview {
  competencyRequired: boolean;
  staff: Array<{
    userId: string;
    displayName: string;
    areas: Array<{
      id: string;
      testId: string | null;
      departmentId: string | null;
      method: CompetencyMethod;
      outcome: "competent" | "not_yet_competent";
      assessedOn: string;
      nextDueOn: string | null;
      notes: string | null;
      assessedByName: string | null;
      state: "competent" | "due" | "not_yet_competent";
    }>;
  }>;
}

// ---- MyHealth dental records (libs/dental/src/lib/portal/dental-portal-settings.service.ts; GET/PUT /dental/settings/portal) ----

export interface DentalPortalSetting {
  /** Patients see their treatment plans, completed procedures and tooth chart in MyHealth (off by default). */
  portalDentalRecords: boolean;
  /** Patients accept or decline plan items in MyHealth (needs dental records shown). */
  portalPlanDecisions: boolean;
  /** The organization's own text patients confirm before deciding online. */
  portalPlanAcknowledgement: string | null;
  /** MyHealth shows fee estimates on plans (needs dental records shown). */
  portalPlanEstimates: boolean;
  /** The organization's own note under every fee estimate (printed and in MyHealth). */
  feeEstimateNote: string | null;
  /** How long a printed estimate holds, in days (printed as "valid until"; migration 0074). */
  writtenEstimateValidityDays: number | null;
  /** A decision recorded by staff needs the patient's signed written estimate. */
  writtenEstimateRequired: boolean;
  /** 0 until first set. */
  version: number;
  updatedAt: string | null;
  updatedByName: string | null;
}

// ---- Dental supplies from inventory (libs/dental/src/lib/supplies; migration 0057) ----

/** GET /dental/supplies/options */
export interface DentalSupplyOptions {
  facilityId: string | null;
  defaultLocationId: string | null;
  locations: Array<{ id: string; code: string; name: string }>;
  items: Array<{
    id: string;
    code: string;
    name: string;
    category: string;
    stockUnit: string;
    controlled: boolean;
    status: "active" | "inactive";
    /** Usable (not expired) stock per location id of the selected facility. */
    usable: Record<string, number>;
  }>;
  templates: Array<{ procedureTypeId: string; items: Array<{ itemId: string; quantity: number }> }>;
}

export interface DentalSupplyUseLine {
  id: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  stockUnit: string;
  lotId: string;
  lotNumber: string | null;
  expiryDate: string | null;
  quantity: number;
  returnsLineId: string | null;
  /** Issued lines: how much is still out (not returned). Null on return lines. */
  outstanding: number | null;
}

export interface DentalSupplyUse {
  id: string;
  procedureId: string;
  kind: "issue" | "return";
  locationId: string;
  locationName: string | null;
  reason: string | null;
  recordedBy: string;
  recordedByName?: string | null;
  recordedAt: string;
  lines: DentalSupplyUseLine[];
}

/** A supply use of a dental or clinic procedure (same shape from both APIs). */
export type SupplyUse = DentalSupplyUse;
export type SupplyUseLine = DentalSupplyUseLine;

/** What a supplies form needs: the facility's stock locations and the items with usable stock per location. */
export type SupplyOptions = Omit<DentalSupplyOptions, "templates" | "defaultLocationId"> & { defaultLocationId?: string | null };

/** `GET /clinic/procedure-supplies/options`: as for dental, with templates per catalogue entry. */
export interface ProcedureSupplyOptions extends SupplyOptions {
  templates: Array<{ definitionId: string; items: Array<{ itemId: string; quantity: number }> }>;
}

/** GET /dental/patients/:id adds the supplies used by the patient's procedures. */
export interface DentalRecordSupplies {
  supplyUses?: DentalSupplyUse[];
}

// ---- Staff in-app inbox (GET /me/notifications, GET /me/notifications/unread-count) ----------------------------

/** `GET /me/push`: the browsers the signed-in member allowed to receive notifications (migration 0101). */
export interface StaffPushStatus {
  /** The platform can send push (it has its key pair). */
  configured: boolean;
  vapidPublicKey: string | null;
  devices: Array<{ id: string; label: string; createdAt: string; lastSuccessAt: string | null }>;
  /** The browser asking (by its push address), when registered. */
  thisDeviceId: string | null;
  /** Which kinds of notice also push to the member's browsers (migration 0106); every kind is on until turned off. */
  preferences: StaffPushPreference[];
}

export interface StaffPushPreference {
  kind: string;
  label: string;
  enabled: boolean;
}

export interface StaffNotice {
  id: string;
  templateKey: string;
  subject: string | null;
  text: string;
  /** The staff page the message is about, when there is one. */
  href: string | null;
  createdAt: string;
  readAt: string | null;
}

// ---- Laboratory quality summary (GET /laboratory/quality/summary, lab.qc.read) ----------------------------------

export interface LabQualitySummary {
  facilityId: string;
  date: string;
  nonconformances: { open: number; investigating: number; critical: number; major: number };
  qc: { rejected: number; missing: number; resultsBlocked: number };
  instruments: { outOfService: number; calibrationOverdue: number };
  /** Loaded reagent lots with a tenth of their tests or less left (migration 0065). */
  reagents: { low: number };
  temperatures: { readingsDue: number; outOfRangeNow: number; excursionsLast7Days: number };
  eqa: { overdue: number; awaitingEvaluation: number };
  competency: { required: boolean; due: number; notYetCompetent: number; staffNotAssessed: number };
  /** The facility's laboratory licence as recorded (migration 0074). */
  licence: { state: LabLicenceState; validUntil: string | null };
}

// ---- Patient timeline (GET /patients/:id/timeline) ----------------------------------------------------------------

export type PatientTimelineKind =
  | "appointment"
  | "queue_visit"
  | "triage"
  | "encounter"
  | "referral"
  | "medical_certificate"
  | "procedure"
  | "vitals"
  | "allergy"
  | "consent"
  | "prescription"
  | "dispense"
  | "lab_order"
  | "specimen"
  | "lab_result_release"
  | "critical_value"
  | "dental"
  | "dental_imaging"
  | "care_plan"
  | "invoice"
  | "payment"
  | "billing_note"
  | "deposit"
  | "philhealth_claim"
  | "philhealth_eligibility"
  | "doh_case_report"
  | "communication"
  | "external_history"
  | "document"
  | "immunization"
  | "outside_result"
  | "records_request";

export type PatientTimelineLinkType =
  | "appointment"
  | "telemedicine"
  | "encounter"
  | "referral"
  | "patient_laboratory"
  | "dental_record"
  | "care_plan"
  | "invoice"
  | "patient_external_history"
  | "patient_immunizations"
  | "patient_outside_results"
  | "patient_record"
  | "billing_account"
  | "doh_case_report"
  | "records_request";

/** One timeline row: short display text only (no notes, values or message content); the link opens the record. */
export interface PatientTimelineEntry {
  id: string;
  kind: PatientTimelineKind;
  occurredAt: string;
  facility: { id: string; name: string } | null;
  title: string;
  detail: string | null;
  status: string | null;
  marker: "entered_in_error" | "cancelled" | "void" | null;
  flag: "abnormal" | "critical" | null;
  link: { type: PatientTimelineLinkType; id: string } | null;
  /** The patient number of a record merged into this patient that the entry is filed under; null for the patient's own. */
  filedUnder?: string | null;
  sourceIds: Record<string, string>;
}

export interface PatientTimelinePage {
  items: PatientTimelineEntry[];
  nextCursor: string | null;
  /** Kinds the user may not see (no counts). */
  withheld: PatientTimelineKind[];
  timeZone: string;
}

// ---- Outreach (GET /outreach/segments, /outreach/campaigns; crm.read) ---------------------------------------------

export type OutreachChannel = "sms" | "email" | "push" | "in_app";

export type OutreachDeliveryMode = "all" | "first_available";

export interface OutreachSegmentCriteria {
  ageMin?: number;
  ageMax?: number;
  sex?: "male" | "female";
  cityMunicipality?: string;
  province?: string;
  registeredFrom?: string;
  registeredTo?: string;
  lastVisitBefore?: string;
  noVisitForMonths?: number;
  carePlanActivityDueWithinDays?: number;
  optedInChannel?: OutreachChannel;
  birthMonth?: number;
  myHealth?: "active" | "not_active";
  registeredFacilityId?: string;
  identifierOnFile?: "philhealth_pin" | "hmo_member_id";
}

export interface OutreachSegment {
  id: string;
  name: string;
  description: string | null;
  criteria: OutreachSegmentCriteria;
  status: "active" | "archived";
  version: number;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
}

/** Who can be messaged on each channel, by the same consent and contact checks a send makes (counts only). */
export interface OutreachReach {
  /** Patients whose reach was checked (a very large segment is checked in part). */
  evaluated: number;
  sampled: boolean;
  byChannel: Array<{ channel: OutreachChannel; reachable: number; notReached: Array<{ reason: string; total: number }> }>;
  /** Patients who can be messaged on at least one of the channels. */
  reachableOnAny: number;
  unreachable: number;
}

export interface OutreachSegmentPreview {
  total: number;
  members: Array<{ patientId: string; patientNumber: string; displayName: string; sex: string; age: number }>;
  truncated: boolean;
  reach: OutreachReach;
}

/** GET /outreach/campaigns/:id/reach: the campaign's own channels, and what the organization's limits would do to it now. */
export interface OutreachCampaignReach extends OutreachReach {
  frequencyCap: { maxCampaigns: number; windowDays: number; heldBack: number } | null;
  quietHours: { start: string; end: string; channels: OutreachChannel[]; holdingNow: boolean; until: string | null } | null;
  includeBookingLink: boolean;
  deliveryMode: OutreachDeliveryMode;
  /** One message per patient only: how many patients each channel would carry, and how many no channel reaches. */
  plannedChannels: { byChannel: Array<{ channel: OutreachChannel; total: number }>; none: number } | null;
}

/** GET /outreach/settings: how often and when outreach goes out (both off until set). */
export interface OutreachSettings {
  frequencyCap: { maxCampaigns: number; windowDays: number } | null;
  quietHours: { enabled: boolean; start: string | null; end: string | null; channels: Array<"sms" | "email" | "push"> };
  version: number;
  updatedAt: string | null;
}

export type OutreachCampaignStatus = "draft" | "submitted" | "approved" | "sending" | "completed" | "cancelled";

export interface OutreachCampaignSummary {
  patients: number;
  /** Messages queued to go out when quiet hours end. */
  heldForQuietHours: number;
  byChannel: Array<{ channel: OutreachChannel; queued: number; delivered: number; suppressed: number; failed: number }>;
  suppressedByReason: Array<{ reason: string; total: number }>;
}

export interface OutreachCampaign {
  id: string;
  segmentId: string;
  segmentName: string;
  name: string;
  channels: OutreachChannel[];
  subject: string | null;
  body: string;
  /** Ends with a link to book a visit in MyHealth. */
  includeBookingLink: boolean;
  /** Every channel named, or one message per patient on the first channel that reaches them. */
  deliveryMode: OutreachDeliveryMode;
  /** The recurring campaign this is one occurrence of, and the local day it is for. */
  seriesId: string | null;
  occurrenceOn: string | null;
  status: OutreachCampaignStatus;
  sendAt: string | null;
  createdBy: string;
  submittedBy: string | null;
  submittedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  cancelledBy: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  startedAt: string | null;
  completedAt: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  /** Counts once sending started; null before. */
  summary: OutreachCampaignSummary | null;
}

// ---- Scheduled management reports (GET|POST /management/report-schedules, GET /management/reports) ------------------

export type ManagementReportTable = string;

export interface ManagementReportSchedule {
  id: string;
  name: string;
  cadence: "weekly" | "monthly";
  tables: ManagementReportTable[];
  /** One facility, or null for every facility the owner may report on. */
  facilityId: string | null;
  recipientUserIds: string[];
  /** Whose permissions produce the report: whoever last created or changed the schedule. */
  ownerUserId: string;
  status: "active" | "paused";
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ManagementReportRun {
  id: string;
  scheduleId: string;
  periodFrom: string;
  periodTo: string;
  facilityId: string | null;
  status: "producing" | "produced" | "partial" | "failed";
  withheld: Array<{ table: ManagementReportTable; reason: string }>;
  error: string | null;
  startedAt: string;
  producedAt: string | null;
  files: Array<{ table: ManagementReportTable; storedAt: string | null }>;
}

// ---- Management dashboard (GET /management/dashboard, management.dashboard.read; amounts in centavos) ------------

export interface ManagementDashboard {
  from: string;
  to: string;
  timeZone: string;
  /** Facilities covered (null: the whole organization). */
  facilityIds: string[] | null;
  facilities: Array<{ id: string; name: string }>;
  wholeOrganization: boolean;
  /** Patient counts from 1 to this − 1 are shown as "<5". */
  suppressionThreshold: number;
  /**
   * Sections left out for lack of permission on every facility in scope: "billing" (billing.report.read), "inventory"
   * (inventory.valuation.read), "dispensing" (prescription.read).
   */
  withheld: ManagementSection[];
  keyFigures: ManagementKeyFigures;
  /** The period of the same length just before the range, with each key figure's change. */
  /** The comparison period: the same length just before the range, or the same dates one year earlier (`mode`). */
  previous: {
    from: string;
    to: string;
    mode: ManagementComparisonMode;
    keyFigures: ManagementKeyFigures;
    changes: Record<keyof ManagementKeyFigures, ManagementFigureChange>;
  };
  patients: {
    registered: ManagementPatientCount;
    seen: ManagementPatientCount;
    returning: ManagementPatientCount;
    firstTime: ManagementPatientCount;
    returningRate: number | null;
    returningRateSuppressed: boolean;
  };
  clinic: {
    appointments: { booked: number; completed: number; noShow: number; cancelled: number; selfBooked: number; noShowRate: number | null };
    visits: {
      checkedIn: number;
      walkIns: number;
      leftWithoutBeingSeen: number;
      averageWaitMinutes: number | null;
      medianWaitMinutes: number | null;
      p90WaitMinutes: number | null;
    };
    encounters: { completed: number; telemedicine: number; patientsSeen: ManagementPatientCount; returningPatients: ManagementPatientCount };
    providers: Array<{
      practitionerId: string;
      displayName: string;
      encounters: number;
      patients: ManagementPatientCount;
      appointments: number;
      noShows: number;
      bookedMinutes: number;
      availableMinutes: number;
      /** Booked ÷ available minutes; may exceed 1. */
      utilization: number | null;
    }>;
    utilization: { bookedMinutes: number; availableMinutes: number; rate: number | null };
  };
  laboratory: {
    orders: { orders: number; stat: number; cancelled: number };
    testsOrdered: number;
    released: number;
    corrections: number;
    averageTurnaroundMinutes: number | null;
    medianTurnaroundMinutes: number | null;
    p90TurnaroundMinutes: number | null;
    withinTargetRate: number | null;
    specimensRejected: number;
    specimens: { collected: number; rejected: number; rejectionRate: number | null };
    byInstrument: Array<{ instrumentId: string | null; name: string | null; results: number }>;
    topTests: Array<{ testId: string; name: string; ordered: number }>;
    byDepartment: Array<{
      departmentId: string;
      name: string;
      released: number;
      averageTurnaroundMinutes: number | null;
      medianTurnaroundMinutes: number | null;
      withinTargetRate: number | null;
    }>;
  };
  dental: {
    procedures: number;
    patients: ManagementPatientCount;
    byProcedure: Array<{ code: string; name: string; procedures: number; patients: ManagementPatientCount }>;
  };
  telemedicine: {
    started: number;
    ended: number;
    escalated: number;
    inProgress: number;
    escalationRate: number | null;
    /** Minutes from the patient joining the waiting room to the consultation starting. */
    averageWaitMinutes: number | null;
    medianWaitMinutes: number | null;
    p90WaitMinutes: number | null;
    /** Joined the waiting room in the period and never seen (a patient count). */
    joinedNotSeen: ManagementPatientCount;
  };
  retention: {
    lookbackMonths: number;
    returnWindowDays: number;
    seen: ManagementPatientCount;
    retained: ManagementPatientCount;
    retentionRate: number | null;
    retentionRateSuppressed: boolean;
    returnCohort: ManagementPatientCount;
    returned: ManagementPatientCount;
    returnRate: number | null;
    returnRateSuppressed: boolean;
  };
  /** Null when withheld (see `withheld`). */
  billing: {
    invoices: { issued: number; grossTotal: number; discountTotal: number; netTotal: number; payerTotal: number; patientTotal: number; voided: number };
    creditNotesTotal: number;
    debitNotesTotal: number;
    collectedTotal: number;
    refundedTotal: number;
    netCollected: number;
    collections: Array<{ method: PaymentMethod; collected: number; refunded: number; payments: number }>;
    byCategory: Array<{ category: BillingCategory; net: number; quantity: number }>;
    topServices: Array<{
      serviceId: string;
      code: string;
      name: string;
      category: BillingCategory;
      quantity: number;
      net: number;
      patients: ManagementPatientCount;
    }>;
  } | null;
  /** Null when withheld. Centavos at the cost each stock movement recorded; transfers between locations are not use. */
  inventory: {
    received: ManagementStockFigure & { movements: number };
    used: ManagementStockFigure;
    writtenOff: ManagementStockFigure;
    /** What left per workflow (`sourceType` null: a plain issue, write-off or count adjustment), most value first. */
    usedBySource: Array<
      ManagementStockFigure & { sourceType: InventoryMovementSource | "immunization" | "clinic_procedure" | null; kind: string; movements: number }
    >;
    topItems: Array<{ itemId: string; code: string; name: string; category: string; stockUnit: string; quantity: number; value: number }>;
  } | null;
  /** Null when withheld. */
  dispensing: {
    prescriptionsIssued: number;
    prescriptionsCancelled: number;
    dispenses: number;
    reversed: number;
    prescriptionsDispensed: number;
    patients: ManagementPatientCount;
    topItems: Array<{ inventoryItemId: string; name: string; stockUnit: string; quantity: number; dispenses: number }>;
  } | null;
  daily: Array<{
    date: string;
    registered: ManagementPatientCount;
    patientsSeen: ManagementPatientCount;
    encounters: number;
    labReleased: number;
    /** Null when billing is withheld. */
    invoiced: number | null;
    collected: number | null;
    /** Null when dispensing is withheld. */
    dispenses: number | null;
  }>;
  /** "How is this calculated?" text per figure. */
  definitions: Record<ManagementMetricKey, string>;
}

export type ManagementSection = "billing" | "inventory" | "dispensing";

/** A stock quantity with its value at recorded cost (centavos) and the quantity moved before costs were recorded. */
export interface ManagementStockFigure {
  quantity: number;
  value: number;
  unvaluedQuantity: number;
}

// ---- Management dashboard extras (suppression, comparison, definitions) ----------------------------------------

/** A patient count as disclosed: exact from 5 up (and 0), otherwise "<5". */
export type ManagementPatientCount = number | "<5";

export type ManagementComparisonMode = "previous" | "last-year";

export type ManagementMetricKey =
  | "patientsSeen"
  | "newPatients"
  | "returningPatients"
  | "consultations"
  | "noShowRate"
  | "averageWait"
  | "utilization"
  | "invoicedNet"
  | "collected"
  | "labReleased"
  | "labTurnaround"
  | "labDepartments"
  | "labWithinTarget"
  | "specimenRejectionRate"
  | "resultsPerInstrument"
  | "dentalProcedures"
  | "telemedicine"
  | "telemedicineWait"
  | "retentionRate"
  | "returnRate"
  | "stock"
  | "dispensing"
  | "comparison"
  | "suppression";

/** A key figure's change against the previous period, and which direction is an improvement. */
export interface ManagementFigureChange {
  unit: "count" | "patients" | "rate" | "minutes" | "centavos";
  better: "up" | "down" | "neither";
  /** Null when either value is unknown, withheld or suppressed. */
  change: {
    /** For a rate a fraction (0.05 = 5 percentage points). */
    absolute: number;
    relative: number | null;
    direction: "up" | "down" | "flat";
    assessment: "better" | "worse" | "unchanged" | "neutral";
  } | null;
}

/** Headline figures of the management dashboard (amounts in centavos; null when billing is withheld). */
export interface ManagementKeyFigures {
  patientsSeen: ManagementPatientCount;
  newPatients: ManagementPatientCount;
  consultations: number;
  noShowRate: number | null;
  averageWaitMinutes: number | null;
  medianWaitMinutes: number | null;
  netInvoiced: number | null;
  netCollected: number | null;
  labTestsReleased: number;
  labTurnaroundMinutes: number | null;
  medianLabTurnaroundMinutes: number | null;
  dentalProcedures: number;
  specimenRejectionRate: number | null;
  retentionRate: number | null;
  /** Centavos; null when inventory is withheld. */
  stockUsed: number | null;
  /** Null when dispensing is withheld. */
  dispenses: number | null;
}

// ---- Inventory valuation and supplier invoices (migration 0061; amounts in centavos) ------------------------------

/** GET /inventory/valuation */
export interface InventoryValuation {
  totalValue: number;
  unvaluedLines: number;
  byCategory: Array<{ category: InventoryCategory; value: number; lines: number }>;
  byLocation: Array<{ locationId: string; name: string; value: number; lines: number }>;
  lines: Array<{
    itemId: string;
    code: string;
    name: string;
    category: InventoryCategory;
    stockUnit: string;
    locationId: string;
    locationName: string;
    quantity: number;
    value: number;
    unvaluedQuantity: number;
    averageUnitCost: number | null;
  }>;
}

export type InventoryMovementKind = "receipt" | "issue" | "transfer_out" | "transfer_in" | "adjustment" | "write_off" | "return";
export type InventoryMovementSource = "prescription_dispense" | "lab_reagent_load" | "purchase_order_line" | "dental_procedure";

/** GET /inventory/valuation/usage — signed quantities and values (receipts positive, uses negative). */
export interface InventoryUsage {
  from: string;
  to: string;
  timeZone: string;
  rows: Array<{
    kind: InventoryMovementKind;
    sourceType: InventoryMovementSource | null;
    quantity: number;
    value: number;
    unvaluedQuantity: number;
    movements: number;
  }>;
  topItems: Array<{ itemId: string; name: string; stockUnit: string; quantity: number; value: number }>;
}

export type SupplierInvoiceStatus = "recorded" | "approved" | "paid" | "void";

export interface SupplierInvoice {
  id: string;
  facilityId: string;
  purchaseOrderId: string;
  poNumber: string | null;
  supplierId: string;
  supplier: { id: string; code: string; name: string } | null;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string | null;
  linesTotal: number;
  vatAmount: number;
  total: number;
  notes: string | null;
  status: SupplierInvoiceStatus;
  recordedAt: string;
  recordedByYou: boolean;
  approvedAt: string | null;
  approvalNote: string | null;
  paidOn: string | null;
  paymentReference: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  overdue: boolean;
  /** What was withheld at payment under the organization's own code (migration 0074); entered by staff. */
  withheldAmount: number;
  withholdingReference: string | null;
  withholdingCode: { id: string; code: string; description: string } | null;
  /** The total less what was withheld, once paid. */
  netPaid: number | null;
  version: number;
}

export interface SupplierInvoiceDetail extends SupplierInvoice {
  lines: Array<{
    id: string;
    purchaseOrderLineId: string;
    lineNumber: number;
    itemName: string;
    stockUnit: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    quantityOrdered: number;
    quantityReceived: number;
    orderUnitCost: number | null;
    /** Invoiced less ordered price per stock unit; null when the order had no price. */
    variance: number | null;
  }>;
}

/** GET /inventory/purchase-orders/:id/invoicing */
export interface PurchaseOrderInvoicing {
  purchaseOrderId: string;
  poNumber: string;
  supplierId: string;
  lines: Array<{
    purchaseOrderLineId: string;
    lineNumber: number;
    itemId: string;
    itemName: string;
    stockUnit: string;
    quantityOrdered: number;
    quantityReceived: number;
    orderUnitCost: number | null;
    quantityInvoiced: number;
    invoiceable: number;
  }>;
}

// ---- Patient 360 workspace (GET /patients/:id/workspace; panels gated per domain) --------------------------------

export type PatientWorkspacePanel =
  | "current_encounter"
  | "encounter_history"
  | "critical_results"
  | "lab_orders"
  | "dental_images"
  | "documents"
  | "referrals"
  | "procedures"
  | "immunizations"
  | "history"
  | "outside_results";

export interface WorkspaceFacilityRef {
  id: string;
  name: string;
}

export interface WorkspaceDiagnosis {
  id: string;
  codeSystemKey: string | null;
  code: string | null;
  display: string;
  rank: "primary" | "secondary";
  certainty: "provisional" | "confirmed" | "refuted";
  isChronic: boolean;
  status: "active" | "resolved" | "entered_in_error";
}

export interface WorkspaceEncounter {
  id: string;
  /** The patient number of a merged record it is filed under; null for the patient's own. */
  filedUnder?: string | null;
  facility: WorkspaceFacilityRef | null;
  status: "in_progress" | "completed" | "entered_in_error";
  modality: string;
  appointmentId: string | null;
  startedAt: string;
  completedAt: string | null;
  practitionerName: string;
  visitTypeName: string | null;
  diagnoses: WorkspaceDiagnosis[];
}

export interface WorkspaceCurrentEncounter extends WorkspaceEncounter {
  /** The viewer is the responsible clinician. */
  mine: boolean;
  atSelectedFacility: boolean;
  /** A note draft has been saved (never its content). */
  hasNoteDraft: boolean;
}

export interface WorkspaceVisit {
  id: string;
  status: VisitStatus;
  queueNumber: number;
  priority: string;
  modality: "in_person" | "telemedicine";
  visitTypeName: string;
  appointmentId: string | null;
  checkedInAt: string;
}

export interface WorkspaceCriticalResult {
  id: string;
  filedUnder?: string | null;
  facility: WorkspaceFacilityRef | null;
  status: "open" | "communicated";
  raisedAt: string;
  orderId: string;
  orderNumber: string;
  testName: string;
}

export interface WorkspaceLabOrder {
  id: string;
  filedUnder?: string | null;
  facility: WorkspaceFacilityRef | null;
  orderNumber: string;
  priority: LabPriority;
  status: string;
  orderedAt: string;
  encounterId: string | null;
  tests: Array<{ id: string; testName: string; status: LabItemStatus }>;
}

export interface WorkspaceReferral {
  id: string;
  filedUnder?: string | null;
  referralNumber: string;
  status: ReferralStatus;
  urgency: "routine" | "urgent" | "emergency";
  kind: "internal" | "external";
  specialty: string | null;
  recipient: string;
  referringPractitionerName: string;
  issuedAt: string;
  overdue: boolean;
}

export interface PatientWorkspace {
  patientId: string;
  facility: WorkspaceFacilityRef | null;
  timeZone: string;
  currentEncounter: { encounters: WorkspaceCurrentEncounter[]; visit: WorkspaceVisit | null } | null;
  encounterHistory: WorkspaceEncounter[] | null;
  criticalResults: WorkspaceCriticalResult[] | null;
  labOrders: WorkspaceLabOrder[] | null;
  dentalImages: Array<{ id: string; filedUnder?: string | null; facility: WorkspaceFacilityRef | null; kind: string; takenOn: string; teeth: string[] }> | null;
  documents: Array<{
    id: string;
    filedUnder?: string | null;
    facility: WorkspaceFacilityRef | null;
    category: string;
    title: string;
    uploadedAt: string;
  }> | null;
  /** Open referrals first, then the latest; never the reason or summary (needs encounter.read). */
  referrals?: WorkspaceReferral[] | null;
  /** The latest immunizations (entries in error left out); absent from an older API. */
  immunizations?: WorkspaceImmunization[] | null;
  procedures?: WorkspaceProcedure[] | null;
  /** The latest reports from other laboratories and hospitals filed on the record (needs outside-result.read); absent from an older API. */
  outsideResults?: WorkspaceOutsideResult[] | null;
  /** The patient history summary (needs history.read); absent from an older API. */
  history?: WorkspaceHistory | null;
  /** Records merged into this patient, read with it. */
  linkedRecords?: Array<{ id: string; patientNumber: string }>;
  withheld: PatientWorkspacePanel[];
}

/** GET /patients/:id/summary as the workspace reads it: active prescriptions carry number, encounter and prescriber. */
export interface WorkspacePrescription extends PrescriptionSummaryView {
  prescriptionNumber: string;
  encounterId: string;
  prescriberName: string | null;
}

export interface WorkspaceCarePlan extends Omit<CarePlanSummaryView, "openActivities"> {
  openActivities: Array<{ id: string; kind: string; description: string; dueDate: string | null; status: string }>;
}

export interface PatientWorkspaceSummary extends Omit<PatientSummaryResponse, "activePrescriptions" | "openCarePlans"> {
  activePrescriptions: WorkspacePrescription[] | null;
  openCarePlans: WorkspaceCarePlan[] | null;
}

// ---- Laboratory reagent use per test run (migration 0064; amounts in centavos) --------------------------------------

export interface LabReagentUseSummary {
  patientRuns: number;
  /** Tests the patient runs used (more than the runs when a test uses several per run; migration 0065). */
  patientTests: number;
  qcRuns: number;
  qcTests: number;
  otherRuns: number;
  wasted: number;
  total: number;
  capacity: number | null;
  remaining: number | null;
  usedShare: number | null;
  low: boolean;
}

export type LabReagentUseKind = "patient" | "qc" | "repeat" | "calibration" | "priming" | "waste" | "other";
export type LabManualReagentUseKind = Exclude<LabReagentUseKind, "patient" | "qc">;

/** GET /laboratory/reagents/:loadId/uses */
export interface LabReagentUse {
  id: string;
  kind: LabReagentUseKind;
  tests: number;
  orderId: string | null;
  resultId: string | null;
  runNumber: number | null;
  qcRunId: string | null;
  reason: string | null;
  recordedAt: string;
  recordedByName: string | null;
}

/** GET /laboratory/reagents/yields */
export interface LabReagentYield {
  inventoryItemId: string;
  itemCode: string;
  itemName: string;
  stockUnit: string;
  testsPerUnit: number;
  updatedAt: string;
  updatedByName: string | null;
}

/** GET /laboratory/reagents/tests-per-run (settings above 1; 1 is the default) */
export interface LabReagentTestsPerRun {
  inventoryItemId: string;
  itemName: string;
  itemCode: string;
  testId: string;
  testName: string;
  testCode: string;
  testsPerRun: number;
  updatedAt: string;
  updatedByName: string | null;
}

/** GET /laboratory/reagents/usage */
export interface LabReagentUsage {
  from: string;
  to: string;
  timeZone: string;
  loads: Array<
    LabReagentLoad & {
      period: Pick<LabReagentUseSummary, "patientRuns" | "patientTests" | "qcRuns" | "qcTests" | "otherRuns" | "wasted" | "total">;
      stockMovementGroupId: string | null;
      stockCost: number | null;
      costPerPatientRun: number | null;
      unusedAtUnload: number | null;
    }
  >;
  reagents: Array<{
    inventoryItemId: string;
    itemCode: string;
    itemName: string;
    loads: number;
    patientRuns: number;
    patientTests: number;
    qcRuns: number;
    qcTests: number;
    otherRuns: number;
    wasted: number;
    total: number;
    nonPatientShare: number | null;
  }>;
}

// ---- Medical certificates and records requests (migration 0068) ----------------------------------------------------

/** GET /encounters/:id/certificates, GET /medical-certificates/:id */
export interface MedicalCertificate {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  practitionerId: string;
  practitionerName: string | null;
  certificateNumber: string;
  examinedOn: string;
  purpose: string;
  findings: string;
  recommendations: string | null;
  restFrom: string | null;
  restTo: string | null;
  restDays: number | null;
  status: "issued" | "void";
  issuedAt: string;
  issuedBy: string;
  voidedAt: string | null;
  voidedBy: string | null;
  voidReason: string | null;
}

export type RecordsRequestScope = "consultations" | "laboratory" | "prescriptions" | "dental" | "imaging" | "certificates" | "other";
export type RecordsRequestStatus = "submitted" | "in_review" | "fulfilled" | "declined" | "withdrawn";

/** GET /records-requests */
/** What the patient asks (migration 0114): copies, a correction, erasure or blocking, or an objection to a use. */
export type RecordsRequestKind = "access" | "rectification" | "erasure" | "objection";

export interface RecordsRequest {
  id: string;
  patientId: string;
  requestNumber: string;
  kind: RecordsRequestKind;
  scope: RecordsRequestScope[];
  periodFrom: string | null;
  periodTo: string | null;
  details: string | null;
  purpose: string | null;
  status: RecordsRequestStatus;
  submittedAt: string;
  reviewStartedAt: string | null;
  reviewStartedBy: string | null;
  responseNote: string | null;
  closedAt: string | null;
  closedBy: string | null;
  version: number;
  daysWaiting: number;
  /** The response date from the organization's own response time (migration 0074), and whether it has passed. */
  respondBy: string | null;
  overdue: boolean;
  /** How the requester's identity was confirmed before sharing. */
  identityCheckMethod: string | null;
  identityCheckedAt: string | null;
  patient: { patientNumber: string; displayName: string; sex: string; age: number } | null;
}

/** GET /records-requests/:id */
export interface RecordsRequestDetail extends RecordsRequest {
  shared: Array<{ documentId: string; title: string; category: string; sharedAt: string; status: string }>;
  /** Available documents of the patient's record that can be shared (while the request is open). */
  available: Array<{ id: string; title: string; category: string; fileName: string; createdAt: string }>;
  /** Copies of the record prepared for this request (record_copy documents; shared like any other). */
  copies: RecordCopy[];
  /** Where a new copy starts from: the sections matching what the patient asked for. */
  suggestedSections: RecordCopySection[];
}

export type RecordCopySection =
  "allergies" | "consultations" | "laboratory" | "prescriptions" | "care_plans" | "dental" | "certificates" | "documents" | "immunizations" | "history";

// ---- Data privacy: the breach register and privacy settings (migration 0114) ---------------------------

export type PrivacyDataCategory = "identifiers" | "contact" | "health" | "financial" | "credentials" | "other";
export type PrivacyAssessment = "pending" | "notifiable" | "not_notifiable";
export type PrivacyEntryKind = "reported" | "note" | "containment" | "assessment" | "npc_notified" | "subjects_notified" | "closed";

/** `GET /privacy/setting`: the organization's own notification window and its DPO as named. */
export interface PrivacySetting {
  breachNotificationHours: number;
  dpoName: string | null;
  dpoContact: string | null;
  /** 0 when never set. */
  version: number;
  updatedAt: string | null;
}

/** `GET /privacy/incidents` row. */
export interface PrivacyIncident {
  id: string;
  incidentNumber: string;
  title: string;
  description: string;
  discoveredAt: string;
  occurredAt: string | null;
  dataCategories: PrivacyDataCategory[];
  affectedEstimate: number | null;
  notifyBy: string;
  status: "open" | "closed";
  assessment: PrivacyAssessment;
  assessmentReason: string | null;
  assessedAt: string | null;
  npcNotifiedAt: string | null;
  npcReference: string | null;
  subjectsNotifiedAt: string | null;
  subjectsNotificationMethod: string | null;
  closedAt: string | null;
  closureNote: string | null;
  reportedBy: string;
  createdAt: string;
  version: number;
  notificationPending: boolean;
  notificationOverdue: boolean;
  /** Hours left in the window (negative once passed); null when none is pending. */
  hoursLeft: number | null;
}

export interface PrivacyIncidentDetail extends PrivacyIncident {
  entries: Array<{ id: string; kind: PrivacyEntryKind; note: string; recordedBy: string; recordedAt: string }>;
}

/** A copy of the record prepared for a records request (POST /records-requests/:id/copies). */
export interface RecordCopy {
  documentId: string;
  sections: RecordCopySection[];
  periodFrom: string | null;
  periodTo: string | null;
  createdAt: string;
}

export type MessageTopic = "general" | "appointment" | "results" | "medication" | "billing" | "other";

/** `GET /patient-messages` row: a MyHealth conversation as the clinic sees it. */
export interface PatientThread {
  id: string;
  topic: MessageTopic;
  subject: string;
  status: "open" | "closed";
  startedBy: "patient" | "staff";
  messageCount: number;
  lastMessageAt: string;
  lastMessageFrom: "patient" | "staff";
  patientId: string;
  patientNumber: string;
  patientName: string;
  facilityId: string;
  assignedTo: { id: string; displayName: string } | null;
  /** Open, and the patient wrote last. */
  awaitingClinic: boolean;
  /** When the clinic means to have answered (null without a target, or once answered), and whether that has passed. */
  responseDueAt: string | null;
  overdue: boolean;
  /** Staff-only notes on the conversation (never shown to the patient). */
  noteCount: number;
  closedAt: string | null;
  version: number;
}

/** A document of the patient's record carried with a message (migration 0097); opened behind a short-lived link. */
export interface PatientThreadAttachment {
  documentId: string;
  title: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
}

export interface PatientThreadMessage {
  id: string;
  sender: "patient" | "staff";
  senderName: string | null;
  body: string;
  /** Written by a parent or guardian acting for the patient. */
  viaGuardian: boolean;
  createdAt: string;
  attachments: PatientThreadAttachment[];
}

/** A staff-only note on a conversation. */
export interface PatientThreadNote {
  id: string;
  authorName: string | null;
  body: string;
  createdAt: string;
}

export interface PatientThreadDetail extends PatientThread {
  messages: PatientThreadMessage[];
  notes: PatientThreadNote[];
}

/** `GET /patient-messages/settings?facilityId=`: where a topic's conversations go and how soon the clinic means to answer. */
export interface PatientMessageSetting {
  id: string;
  facilityId: string;
  topic: MessageTopic;
  /** A role of the organization (its key), or one person; neither = everyone who can reply at the facility. */
  routeRoleKey: string | null;
  routeUserId: string | null;
  routeUserName: string | null;
  /** New conversations are assigned to the routed person on arrival. */
  autoAssign: boolean;
  /** Calendar hours after a patient's message by which the clinic means to answer (1–168); null = no target. */
  responseTargetHours: number | null;
  version: number;
  updatedAt: string;
}

/** `GET /waitlist?facilityId=` row: a patient waiting for a time. */
export interface WaitlistEntry {
  id: string;
  facilityId: string;
  patientId: string;
  patient: { patientNumber: string; displayName: string } | null;
  practitionerId: string | null;
  visitTypeId: string | null;
  earliestDate: string;
  latestDate: string;
  priority: "routine" | "soon";
  notes: string | null;
  /** The patient asked in MyHealth (otherwise a staff member added the entry). */
  createdByPatient: boolean;
  createdAt: string;
}

export interface BookingRules {
  minLeadMinutes: number;
  maxAdvanceDays: number;
  maxUpcoming: number;
  changeCutoffMinutes: number;
  waitlistEnabled: boolean;
  maxWaitlistEntries: number;
  /** Unattended appointments are marked as no-shows after `autoNoShowHour` (local) on their day. */
  autoNoShow: boolean;
  autoNoShowHour: number;
  /** Patients may check in for in-person appointments in MyHealth, within the window around the start. */
  onlineCheckIn: boolean;
  checkInOpensMinutes: number;
  checkInClosesMinutes: number;
  /** When a time opens for the waiting list: a content-free notice, or an offer of the exact time to accept (migration 0096). */
  waitlistMode: "notice" | "offer";
  offerHoldMinutes: number;
  offerBatch: number;
}

/** `GET /clinic/waitlist-rules` row: a waiting-list rule for one visit type or practitioner at a facility. */
export interface WaitlistRule {
  id: string;
  facilityId: string;
  scope: "visit_type" | "practitioner";
  visitTypeId: string | null;
  visitTypeName: string | null;
  practitionerId: string | null;
  practitionerName: string | null;
  enabled: boolean;
  maxEntries: number;
  maxDaysAhead: number | null;
  version: number;
  updatedAt: string;
}

export type WaitlistOfferStatus = "offered" | "accepted" | "declined" | "expired" | "withdrawn" | "taken";

/** `GET /waitlist/offers` row: a time held for a waiting patient. */
export interface WaitlistOffer {
  id: string;
  facilityId: string;
  entryId: string;
  patientId: string;
  patient: { patientNumber: string; displayName: string } | null;
  practitionerId: string;
  visitTypeId: string;
  startsAt: string;
  endsAt: string;
  offeredFor: string;
  expiresAt: string;
  status: WaitlistOfferStatus;
  appointmentId: string | null;
  acceptedByPatient: boolean;
  withdrawReason: string | null;
  createdAt: string;
  closedAt: string | null;
}

/** `GET /clinic/booking-rules` row. */
export interface FacilityBookingRules {
  facilityId: string;
  facilityName: string;
  /** The clinic set its own rules (otherwise the platform's defaults apply). */
  customized: boolean;
  rules: BookingRules;
  version: number | null;
  updatedAt: string | null;
}

// ---- Compliance configuration (migration 0074; docs/architecture/compliance-configuration.md) ----

export type ComplianceArea =
  "billing_tax" | "procurement" | "controlled_drugs" | "laboratory_licensing" | "doh_reporting" | "data_privacy" | "dental_estimates" | "patient_results";

export interface ComplianceReview {
  id: string;
  area: ComplianceArea;
  outcome: "validated" | "changes_needed";
  reviewerName: string;
  reviewerRole: string;
  reference: string;
  reviewedOn: string;
  note: string | null;
  recordedBy: string;
  recordedAt: string;
}

/** GET /compliance/reviews */
export interface ComplianceOverview {
  areas: Array<{ area: ComplianceArea; latest: ComplianceReview | null }>;
  history: ComplianceReview[];
}

export interface WithholdingCode {
  id: string;
  code: string;
  description: string;
  /** For reference (100 = 1%); amounts are entered at payment. */
  rateBasisPoints: number | null;
  status: "active" | "inactive";
  createdAt: string;
}

export interface ProcurementMethod {
  id: string;
  code: string;
  name: string;
  referenceLabel: string | null;
  status: "active" | "inactive";
  createdAt: string;
}

export interface ControlledRegisterSetting {
  facilityId: string;
  licenceReference: string | null;
  responsiblePerson: string | null;
  note: string | null;
  updatedAt: string | null;
  version: number;
}

/** GET /inventory/controlled-register */
export interface ControlledRegister {
  facility: { id: string; name: string; timezone: string };
  from: string;
  to: string;
  setting: ControlledRegisterSetting;
  sections: Array<{
    item: { id: string; code: string; name: string; stockUnit: string };
    location: { id: string; code: string; name: string };
    opening: number;
    closing: number;
    received: number;
    removed: number;
    lines: Array<{
      id: string;
      recordedAt: string;
      kind: InventoryMovementKind;
      quantity: number;
      balance: number;
      lotNumber: string | null;
      expiryDate: string | null;
      reference: string | null;
      issuedTo: string | null;
      reason: string | null;
      recordedByName: string | null;
    }>;
  }>;
}

export type LabLicenceState = "missing" | "valid" | "expiring" | "expired" | "not_yet_valid";

export interface LabLicence {
  id: string;
  facilityId: string;
  licenceNumber: string;
  classification: string | null;
  issuedBy: string | null;
  validFrom: string;
  validUntil: string;
  headName: string | null;
  headLicenceNumber: string | null;
  reminderDays: number;
  recordedAt: string;
}

/** GET /laboratory/licence */
export interface LabLicenceOverview {
  facilityId: string;
  today: string;
  state: LabLicenceState;
  current: LabLicence | null;
  history: LabLicence[];
}

export interface RetentionPolicy {
  id: string;
  category: string;
  retainYears: number;
  basisNote: string;
  status: "active" | "inactive";
  createdAt: string;
  endedAt: string | null;
}

/** GET /document-retention */
export interface RetentionOverview {
  policies: Array<RetentionPolicy & { pastPeriod: number; oldestUploadedAt: string | null }>;
  ended: RetentionPolicy[];
}

/** GET /document-retention/review */
export interface RetentionReview {
  policy: RetentionPolicy | null;
  documents: Array<{ id: string; patientId: string | null; facilityId: string | null; title: string; fileName: string; source: string; uploadedAt: string }>;
  more: boolean;
}

export type IntegrityRunStatus = "queued" | "running" | "completed" | "failed" | "cancelled";
export type IntegrityFindingOutcome = "mismatch" | "missing" | "unreadable";

/** GET /document-integrity/runs (rows), POST /document-integrity/runs */
export interface IntegrityRun {
  id: string;
  category: string | null;
  status: IntegrityRunStatus;
  checked: number;
  verified: number;
  baselined: number;
  mismatched: number;
  missing: number;
  unreadable: number;
  lastError: string | null;
  requestedBy: string;
  requestedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  cancelledBy: string | null;
}

/** GET /document-integrity/runs */
export interface IntegrityRunList {
  runs: IntegrityRun[];
  openFindings: number;
}

/** GET /document-integrity/findings */
export interface IntegrityFinding {
  id: string;
  runId: string;
  outcome: IntegrityFindingOutcome;
  recordedSha256: string | null;
  computedSha256: string | null;
  foundAt: string;
  resolvedAt: string | null;
  resolvedBy: string | null;
  resolutionNote: string | null;
  document: {
    id: string;
    patientId: string | null;
    facilityId: string | null;
    category: string;
    title: string;
    fileName: string;
    status: string;
    source: string;
    managedBy: string | null;
  };
}

export interface IntegrityFindings {
  findings: IntegrityFinding[];
  more: boolean;
}

/** GET /records-requests/setting */
export interface RecordsRequestSetting {
  responseDays: number | null;
  identityCheckRequired: boolean;
  patientNotice: string | null;
  version: number;
  updatedAt: string | null;
}

export interface DentalWrittenEstimate {
  id: string;
  planId: string;
  patientId: string;
  itemIds: string[];
  pricedOn: string;
  totalLow: number;
  totalHigh: number;
  unpricedItems: number;
  signedOn: string;
  validUntil: string | null;
  recordedAt: string;
}

// ---- Laboratory analyzer interfaces ----

export type InstrumentProtocol = "hl7v2" | "astm";

export interface LabInstrumentInterfaceSettings {
  instrumentId: string;
  instrumentCode: string;
  interface: { protocol: InstrumentProtocol; specimenIdField: string; enabled: boolean; updatedAt: string; version: number } | null;
  testCodes: Array<{ analyzerCode: string; testId: string; testCode: string; testName: string }>;
}

export type InstrumentMatchProblem = "no_specimen_id" | "unknown_specimen" | "no_test_code" | "unmapped_code" | "test_not_ordered";

export interface LabInstrumentResultRow {
  id: string;
  instrumentId: string;
  instrumentCode: string;
  receivedAt: string;
  specimenCode: string | null;
  analyzerCode: string | null;
  value: string;
  units: string | null;
  referenceRange: string | null;
  /** As sent by the analyzer; never interpreted. */
  flags: string | null;
  status: string | null;
  observedAt: string | null;
  matchProblem: InstrumentMatchProblem | null;
  patient: { patientNumber: string; displayName: string; sex: string; age: number } | null;
  patientId: string | null;
  orderItemId: string | null;
  orderNumber: string | null;
  accessionNumber: string | null;
  testName: string | null;
  testUnit: string | null;
  itemStatus: string | null;
  state: "pending" | "accepted" | "dismissed";
  resultId: string | null;
  decidedAt: string | null;
  decidedByName: string | null;
  dismissReason: string | null;
}

export type OnlineConsentType = "telemedicine" | "data_sharing_hmo" | "data_sharing_philhealth" | "research";

/** `GET /consent-texts`: the organization's own wording for a consent patients may give online. */
export interface ConsentTextVersion {
  id: string;
  consentType: OnlineConsentType;
  version: number;
  offered: boolean;
  title: string | null;
  body: string | null;
  acknowledgement: string | null;
  createdAt: string;
}

export interface ConsentTextStatus {
  consentType: OnlineConsentType;
  current: ConsentTextVersion | null;
  history: ConsentTextVersion[];
}

// ---- Immunizations (migration 0081; docs/domains/immunizations.md) ------------------------------------------------

export type OccurrencePrecision = "year" | "month" | "day" | "time";
export type ImmunizationSource = "administered_here" | "historical" | "external_import";
export type ImmunizationNotDoneReason = "refused" | "contraindicated" | "unavailable" | "other";

/** The organization's own vaccine catalogue entry (no national list or schedule is assumed). */
export interface Vaccine {
  id: string;
  name: string;
  productName: string | null;
  manufacturer: string | null;
  codeSystem: string | null;
  code: string | null;
  routes: string[];
  sites: string[];
  /** As the organization records it; informational only. */
  dosesInSeries: number | null;
  status: "active" | "inactive";
  version: number;
  updatedAt: string;
}

/** A result from an outside laboratory or hospital filed on the patient's record (never one of this laboratory's results). */
export interface OutsideResult {
  id: string;
  /** The record it is filed under (the patient, or a record merged into it). */
  patientId: string;
  facility: { id: string; name: string } | null;
  documentId: string;
  sourceName: string;
  sourceKind: "laboratory" | "hospital" | "clinic" | "other";
  /** YYYY-MM-DD, as stated on the report. */
  performedOn: string;
  tests: string;
  receivedFrom: "patient" | "provider" | "other";
  notes: string | null;
  enteredInError: { at: string; reason: string; byName: string | null } | null;
  /** Null until a clinician records that they read it; never set on an entry in error. */
  review: { at: string; byName: string | null; note: string | null } | null;
  recordedAt: string;
  recordedByName: string | null;
}

/** A result a patient sent from MyHealth, waiting for the records office (GET /outside-result-submissions). */
export interface OutsideResultSubmission {
  id: string;
  status: "submitted" | "filed" | "declined" | "withdrawn";
  /** In the patient's own words. */
  sourceName: string;
  tests: string;
  performedOn: string | null;
  notes: string | null;
  submittedAt: string;
  answeredAt: string | null;
  declineReason: string | null;
  documentId: string;
  outsideResultId: string | null;
  decidedByName: string | null;
  patient: { id: string; patientNumber: string; displayName: string };
}

/** A filing awaiting review, with the patient it is filed for (GET /outside-results/unreviewed). */
export interface UnreviewedOutsideResult extends OutsideResult {
  patient: { id: string; patientNumber: string; displayName: string };
}

export interface ImmunizationRecord {
  id: string;
  /** The record it is filed under (the patient, or a record merged into it). */
  patientId: string;
  facility: { id: string; name: string } | null;
  encounterId: string | null;
  vaccineId: string | null;
  vaccineName: string;
  vaccineProduct: string | null;
  vaccineManufacturer: string | null;
  vaccineCodeSystem: string | null;
  vaccineCode: string | null;
  doseLabel: string | null;
  doseNumber: number | null;
  dose: string | null;
  /** "2019", "2019-05", "2019-05-12" or an ISO instant, at the precision known. */
  occurrence: string;
  occurrencePrecision: OccurrencePrecision;
  occurrenceDate: string;
  status: "completed" | "not_done";
  notDoneReason: ImmunizationNotDoneReason | null;
  notDoneReasonText: string | null;
  source: ImmunizationSource;
  performerPractitionerId: string | null;
  performerName: string | null;
  lotNumber: string | null;
  expiryDate: string | null;
  route: string | null;
  site: string | null;
  doseQuantity: number | null;
  doseUnit: string | null;
  stock: { itemId: string; locationId: string; quantity: number; returned: boolean } | null;
  sourceDescription: string | null;
  documentId: string | null;
  sourceReference: string | null;
  declaredSource: string | null;
  notes: string | null;
  adverseReaction: string | null;
  adverseReactionRecordedAt: string | null;
  adverseReactionRecordedByName: string | null;
  enteredInError: { at: string; reason: string; byName: string | null } | null;
  recordedAt: string;
  recordedByName: string | null;
}

/** A vaccine lot in stock at a location of the selected facility. */
export interface VaccineStockLot {
  locationId: string;
  locationName: string;
  itemId: string;
  itemCode: string;
  itemName: string;
  stockUnit: string;
  lotId: string;
  lotNumber: string | null;
  expiryDate: string | null;
  quantity: number;
}

export interface WorkspaceOutsideResult {
  id: string;
  filedUnder?: string | null;
  facility: WorkspaceFacilityRef | null;
  sourceName: string;
  sourceKind: "laboratory" | "hospital" | "clinic" | "other";
  /** YYYY-MM-DD, as stated on the report. */
  performedOn: string;
  tests: string;
  receivedFrom: "patient" | "provider" | "other";
  /** Whether a clinician has recorded that they read it. */
  reviewed: boolean;
  recordedAt: string;
}

export interface WorkspaceImmunization {
  id: string;
  filedUnder?: string | null;
  facility: WorkspaceFacilityRef | null;
  vaccineName: string;
  dose: string | null;
  occurrence: string;
  occurrencePrecision: OccurrencePrecision;
  status: "completed" | "not_done";
  source: ImmunizationSource;
  hasReaction: boolean;
}

export interface ImportedImmunizationItem extends ImportedBase {
  kind: "immunization";
  subject: SubjectMatch;
  vaccine: string | null;
  codes: ImportedCode[];
  status: string;
  notDoneReason: string | null;
  occurrence: string | null;
  occurrenceText: string | null;
  primarySource: boolean | null;
  reportOrigin: string | null;
  lotNumber: string | null;
  expirationDate: string | null;
  site: string | null;
  route: string | null;
  doseQuantity: { value: number; unit: string | null } | null;
  performer: string | null;
  manufacturer: string | null;
  doseNumber: string | null;
  location: string | null;
}

// ---- Referrals (migration 0079; docs/domains/clinic.md "Referrals") ----

export type ReferralStatus = "sent" | "accepted" | "declined" | "completed" | "cancelled";

export interface Referral {
  id: string;
  facilityId: string;
  patientId: string;
  encounterId: string;
  referringPractitionerId: string;
  referralNumber: string;
  kind: "internal" | "external";
  specialty: string | null;
  toPractitionerId: string | null;
  externalProvider: string | null;
  externalFacility: string | null;
  externalContact: string | null;
  urgency: "routine" | "urgent" | "emergency";
  reason: string;
  clinicalSummary: string | null;
  diagnosisIds: string[];
  status: ReferralStatus;
  issuedAt: string;
  respondedAt: string | null;
  responseNote: string | null;
  appointmentId: string | null;
  completedAt: string | null;
  outcomeNote: string | null;
  replyDocumentId: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  version: number;
  referringPractitioner: { id: string; displayName: string; specialty: string | null } | null;
  toPractitioner: { id: string; displayName: string; specialty: string | null } | null;
  patient: { patientNumber: string; displayName: string; sex: string; age: number } | null;
  diagnoses: Array<{ id: string; code: string | null; display: string }>;
  /** The caller is the practitioner referred to / the referrer (the API checks again). */
  forYou: boolean;
  byYou: boolean;
  /** Still waiting for the recipient past the organization's threshold (never while the flag is off). */
  overdue: boolean;
}

/** The organization's referral follow-up setting (migration 0080); version 0 while never saved. */
export interface ReferralSettings {
  overdueAfterDays: number | null;
  version: number;
}

/** `GET /patients/:id/portal-proxies`: guardian access, as the clinic sees it. */
export interface StaffProxyGrant {
  id: string;
  guardianPatientId: string;
  guardianName: string;
  guardianNumber: string;
  dependentPatientId: string;
  dependentName: string;
  dependentNumber: string;
  relationship: "parent" | "legal_guardian" | "caregiver" | "spouse_or_partner" | "adult_child" | "other";
  basis: "parent_of_minor" | "legal_guardian" | "authorized_by_patient" | "other_authorized";
  scopes: ("view" | "act")[];
  verificationNote: string;
  grantedAt: string;
  grantedByName: string | null;
  expiresAt: string | null;
  live: boolean;
  revokedAt: string | null;
  revokedReason: string | null;
  revokedBy: "staff" | "patient" | null;
}

export interface StaffProxyOverview {
  actedForBy: StaffProxyGrant[];
  actingFor: StaffProxyGrant[];
}

// ---- Patient history (migration 0082; docs/domains/patient-history.md) ----

export type HistoryDatePrecision = "year" | "month" | "day";
export type HistoryInformant = "patient" | "relative" | "other_provider";
export type FamilyRelationship =
  | "mother"
  | "father"
  | "sister"
  | "brother"
  | "sibling"
  | "half_sibling"
  | "daughter"
  | "son"
  | "child"
  | "maternal_grandmother"
  | "maternal_grandfather"
  | "paternal_grandmother"
  | "paternal_grandfather"
  | "maternal_aunt"
  | "maternal_uncle"
  | "paternal_aunt"
  | "paternal_uncle"
  | "cousin"
  | "other";
export type FamilyHistoryState = "not_recorded" | "recorded" | "none_known" | "unknown";
export type FamilyReviewOutcome = "reviewed" | "none_known" | "unknown";
export type FamilyUnknownReason = "adopted" | "not_known" | "declined_to_answer";
export type UseStatus = "never" | "former" | "current" | "unknown";

/** Recorded by a staff user, or by the patient (or a guardian acting for them) in MyHealth (migration 0103). */
export type HistoryRecordedVia = "staff" | "patient_portal";

interface HistoryEntryMeta {
  id: string;
  /** The record it is filed under (the patient, or a record merged into it). */
  patientId: string;
  encounterId: string | null;
  recordedAt: string;
  /** Null for an entry recorded through MyHealth. */
  recordedByName: string | null;
  recordedVia: HistoryRecordedVia;
  enteredInError: { at: string; reason: string; byName: string | null } | null;
}

export interface PastProcedure extends HistoryEntryMeta {
  description: string;
  codeSystem: string | null;
  code: string | null;
  performed: string | null;
  performedPrecision: HistoryDatePrecision | null;
  performer: string | null;
  bodySite: string | null;
  notes: string | null;
  source: "reported" | "recorded_here" | "external_import";
  reportedBy: HistoryInformant | null;
  sourceDescription: string | null;
  sourceReference: string | null;
  declaredSource: string | null;
}

export interface PastCondition extends HistoryEntryMeta {
  description: string;
  codeSystem: string | null;
  code: string | null;
  onset: string | null;
  onsetPrecision: HistoryDatePrecision | null;
  status: "active" | "resolved" | "unknown";
  diagnosedBy: string | null;
  notes: string | null;
  source: "reported" | "recorded_here";
  reportedBy: HistoryInformant | null;
  sourceDescription: string | null;
}

export type ReportedMedicationStatus = "taking" | "stopped" | "unknown";

/** A medicine taken that was not prescribed here (prescribed elsewhere, over the counter, supplements), as reported. */
export interface ReportedMedication extends HistoryEntryMeta {
  medication: string;
  codeSystem: string | null;
  code: string | null;
  dose: string | null;
  reason: string | null;
  prescribedBy: string | null;
  started: string | null;
  startedPrecision: HistoryDatePrecision | null;
  /** As reported when recorded. */
  reportedStatus: ReportedMedicationStatus;
  /** As it stands: stopped once marked stopped, otherwise as reported. */
  status: ReportedMedicationStatus;
  stopped: string | null;
  stoppedPrecision: HistoryDatePrecision | null;
  /** Marked stopped after it was recorded. */
  stopRecorded: { at: string; byName: string | null; via: HistoryRecordedVia; note: string | null } | null;
  notes: string | null;
  source: "reported" | "recorded_here";
  reportedBy: HistoryInformant | null;
  sourceDescription: string | null;
}

export interface FamilyHistoryEntry extends HistoryEntryMeta {
  relationship: FamilyRelationship;
  relationshipText: string | null;
  relative: string;
  condition: string;
  codeSystem: string | null;
  code: string | null;
  onsetAge: number | null;
  deceased: boolean | null;
  causeOfDeath: string | null;
  notes: string | null;
  source: "reported" | "external_import";
  reportedBy: HistoryInformant | null;
  sourceReference: string | null;
  declaredSource: string | null;
}

export interface FamilyReview {
  id: string;
  patientId: string;
  encounterId: string | null;
  outcome: FamilyReviewOutcome;
  unknownReason: FamilyUnknownReason | null;
  notes: string | null;
  reviewedAt: string;
  reviewedByName: string | null;
}

export interface SocialHistoryFields {
  tobaccoStatus: UseStatus | null;
  tobaccoType: string | null;
  tobaccoAmount: string | null;
  tobaccoQuitYear: number | null;
  alcoholStatus: UseStatus | null;
  alcoholFrequency: string | null;
  /** Sensitive: null when withheld. */
  substanceUse: string | null;
  occupation: string | null;
  occupationalExposures: string | null;
  livingSituation: string | null;
  physicalActivity: string | null;
  diet: string | null;
  /** Sensitive: null when withheld. */
  sexualHistory: string | null;
  notes: string | null;
}

export interface SocialHistoryVersion extends HistoryEntryMeta, SocialHistoryFields {
  supersedesId: string | null;
  effectiveDate: string;
  sensitiveWithheld: boolean;
  current: boolean;
}

/** GET /patients/:id/history (history.read; audited). */
export interface PatientHistory {
  patientId: string;
  sensitiveAccess: boolean;
  procedures: PastProcedure[];
  conditions: PastCondition[];
  medications: ReportedMedication[];
  family: { state: FamilyHistoryState; latestReview: FamilyReview | null; reviews: FamilyReview[]; entries: FamilyHistoryEntry[] };
  social: { current: SocialHistoryVersion | null; versions: SocialHistoryVersion[] };
}

export interface WorkspaceHistory {
  procedures: Array<{ id: string; filedUnder: string | null; description: string; performed: string | null; source: string }>;
  proceduresTotal: number;
  conditions: Array<{ id: string; filedUnder: string | null; description: string; onset: string | null; status: string }>;
  conditionsTotal: number;
  /** Taken and not stopped (not prescribed here). */
  medications: Array<{
    id: string;
    filedUnder: string | null;
    medication: string;
    dose: string | null;
    status: ReportedMedicationStatus;
    recordedVia: HistoryRecordedVia;
  }>;
  medicationsTotal: number;
  family: {
    state: FamilyHistoryState;
    entries: Array<{ id: string; filedUnder: string | null; relative: string; condition: string; onsetAge: number | null }>;
    total: number;
  };
  social: {
    effectiveDate: string;
    tobacco: string | null;
    alcohol: string | null;
    occupation: string | null;
    sensitiveWithheld: boolean;
    substanceUse: string | null;
    sexualHistory: string | null;
  } | null;
}

export interface ImportedProcedureItem extends ImportedBase {
  kind: "procedure";
  subject: SubjectMatch;
  display: string | null;
  codes: ImportedCode[];
  status: string;
  performed: string | null;
  performedText: string | null;
  performer: string | null;
  bodySite: string | null;
  outcome: string | null;
}

export interface ImportedFamilyHistoryItem extends ImportedBase {
  kind: "family_history";
  subject: SubjectMatch;
  relationship: string;
  relationshipText: string | null;
  status: string;
  deceased: boolean | null;
  conditions: Array<{ display: string; codes: ImportedCode[]; onsetAge: number | null; onsetText: string | null; contributedToDeath: boolean }>;
}

// ---- Administration: staff users, roles, facilities, audit trail ----

export interface StaffRoleAssignment {
  id: string;
  roleId: string;
  roleKey: string;
  roleName: string;
  facilityId: string | null;
  departmentId: string | null;
}

export interface StaffUser {
  id: string;
  email: string;
  displayName: string;
  accountStatus: string;
  membershipStatus: "active" | "suspended" | string;
  mfaEnabled: boolean;
  /** Has a temporary password from an administrator, not yet replaced. */
  passwordChangeRequired: boolean;
  lastLoginAt: string | null;
  roleAssignments: StaffRoleAssignment[];
}

export interface MfaPolicy {
  required: boolean;
  version: number;
  updatedAt: string | null;
  updatedBy: { id: string; displayName: string } | null;
  members: { active: number; withMfa: number; exempt: number; withoutMfa: number };
  pending: Array<{ id: string; displayName: string; email: string }>;
  exemptions: Array<{ userId: string; displayName: string; email: string; reason: string; exemptedAt: string; exemptedBy: string | null }>;
}

/** `GET|PUT /security/patient-mfa-policy`: whether patients must use two-step verification in MyHealth (migration 0100). */
export interface PatientMfaPolicy {
  required: boolean;
  /** The local (Asia/Manila) date from which patients without it can only set it up; null = at once. */
  requiredFrom: string | null;
  version: number;
  updatedAt: string | null;
  updatedBy: { id: string; displayName: string } | null;
  /** `withoutMfa` leaves out the exempt accounts (migration 0107). */
  accounts: { active: number; withMfa: number; withoutMfa: number; exempt: number };
  exemptions: Array<{ patientId: string; reason: string; exemptedAt: string; exemptedBy: string | null }>;
}

export interface StaffRoleDefinition {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  /** Optimistic lock for editing an organization's own role (migration 0102). */
  version: number;
}

export interface Organization {
  id: string;
  code: string;
  name: string;
  status: "active" | "suspended" | "archived";
  version: number;
  updatedAt: string;
}

export interface FacilityDetail extends Facility {
  addressLine: string | null;
  barangay: string | null;
  cityMunicipality: string | null;
  province: string | null;
  region: string | null;
  postalCode: string | null;
  contactNumber: string | null;
  email: string | null;
  licenseNumber: string | null;
  version: number;
}

export interface Department {
  id: string;
  facilityId: string;
  code: string;
  name: string;
  status: string;
}

export interface AuditEventRow {
  id: string;
  occurredAt: string;
  facilityId: string | null;
  actorType: string;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  patientId: string | null;
  outcome: string;
  reason: string | null;
  changes: Record<string, { from: unknown; to: unknown }> | null;
  metadata: Record<string, unknown> | null;
  requestId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
}

// ---- Scheduling configuration ----

export interface PractitionerDetail extends Practitioner {
  licenseNumber: string | null;
  licenseValidUntil: string | null;
  version: number;
}

export interface ClinicRoom {
  id: string;
  facilityId: string;
  code: string;
  name: string;
  roomType: "consultation" | "triage" | "procedure" | "dental" | "other";
  status: "active" | "inactive";
}

export interface PractitionerScheduleRow {
  id: string;
  practitionerId: string;
  facilityId: string;
  roomId: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotMinutes: number;
  validFrom: string;
  validUntil: string | null;
  status: "active" | "retired";
  retiredAt: string | null;
}

export interface ScheduleExceptionRow {
  id: string;
  facilityId: string;
  practitionerId: string | null;
  startsAt: string;
  endsAt: string;
  reason: string;
}

// ---- communications (docs/domains/notification.md, "Communication log") -----------------------------------------

export type NotificationChannel = "sms" | "email" | "push" | "in_app";
export type NotificationCategory = "clinical" | "administrative" | "outreach" | "security";
export type NotificationStatus = "queued" | "sending" | "sent" | "delivered" | "failed" | "cancelled" | "suppressed";

/** GET /communications: one message to a patient — what kind, how, and what became of it; never its content. */
export interface CommunicationLogEntry {
  id: string;
  patientId: string;
  patient: { id: string; patientNumber: string; displayName: string } | null;
  /** The facility the message was sent from (migration 0106); null before it or outside any facility. */
  facilityId: string | null;
  facilityName: string | null;
  channel: NotificationChannel;
  category: NotificationCategory;
  templateKey: string;
  templateLabel: string;
  status: NotificationStatus;
  suppressionReason: string | null;
  destinationMasked: string | null;
  attemptCount: number;
  requestedBy: string | null;
  requestedByName: string | null;
  createdAt: string;
  scheduledFor: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  cancelledAt: string | null;
  readAt: string | null;
  /** The message this one was resent from, and the latest message sent again from this one (migration 0099). */
  resentFrom: string | null;
  resentAs: string | null;
}

/** GET /communications/summary. `scope`: the facilities the reader may see (null: every one). */
export interface CommunicationSummary {
  from: string;
  to: string;
  total: number;
  scope: string[] | null;
  byStatus: Record<NotificationStatus, number>;
  byChannel: Array<{ channel: NotificationChannel; total: number; sent: number; notSent: number }>;
  suppressedByReason: Array<{ reason: string; total: number }>;
  byTemplate: Array<{ templateKey: string; templateLabel: string; total: number; notSent: number }>;
}

/** GET /notifications?patientId= (a patient's communication history). */
export interface PatientNotification {
  id: string;
  recipientPatientId: string | null;
  channel: NotificationChannel;
  category: NotificationCategory;
  templateKey: string;
  templateLabel: string;
  status: NotificationStatus;
  suppressionReason: string | null;
  destinationMasked: string | null;
  attemptCount: number;
  lastError: string | null;
  createdBy: string | null;
  createdAt: string;
  scheduledFor: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  failedAt: string | null;
  cancelledAt: string | null;
  readAt: string | null;
  resentFrom: string | null;
}

/** `GET /me/badges`: counts for the navigation; null where the user may not see the module or no facility is selected. */
export interface StaffBadges {
  messagesAwaiting: number | null;
  messagesOverdue: number | null;
  criticalResults: number | null;
  recordsRequests: number | null;
  caseReports: number | null;
  outsideResultsUnreviewed: number | null;
  outsideResultSubmissions: number | null;
  /** New-patient registrations typed at a kiosk, waiting for reception at the selected facility. */
  kioskRegistrations: number | null;
}

// ---- procedures performed at the clinic (docs/domains/clinic.md, "Procedures") ------------------------------------

/** GET /clinic/procedure-definitions: the organization's own procedure catalogue. */
export interface ProcedureDefinition {
  id: string;
  code: string;
  name: string;
  codeSystem: string | null;
  externalCode: string | null;
  requiresBodySite: boolean;
  /** Recording a procedure of this entry needs a recorded consent (migration 0095). */
  consentRequired: boolean;
  /** May be recorded under a queue visit without a consultation (procedure.record). */
  allowedOutsideConsultation: boolean;
  /** The organization's own text that prefills the notes. */
  noteTemplate: string | null;
  /** The current (latest) version of the organization's consent wording for this entry, if any. */
  consentWording: ProcedureConsentWording | null;
  status: "active" | "inactive";
  version: number;
}

/** One version of the organization's consent wording for a catalogue entry (append-only). */
export interface ProcedureConsentWording {
  id: string;
  definitionId: string;
  version: number;
  title: string;
  body: string;
  createdAt: string;
}

/** The consent recorded against a procedure (one per procedure). */
export interface ProcedureConsent {
  id: string;
  capturedVia: "paper" | "electronic" | "verbal";
  givenBy: "patient" | "representative";
  representativeName: string | null;
  representativeRelationship: string | null;
  wording: { id: string; version: number } | null;
  obtainedBy: { id: string; name: string };
  obtainedAt: string;
  documentId: string | null;
  notes: string | null;
  recordedAt: string;
  recordedByName: string | null;
}

/** A procedure recorded in a consultation or under a queue visit (GET /encounters/:id/procedures, /visits/:id/procedures, /patients/:id/procedures). */
export interface ClinicProcedure {
  id: string;
  /** The record it is filed under (the patient, or a record merged into it). */
  patientId: string;
  facility: { id: string; name: string };
  /** The consultation, or null when performed under a queue visit without one. */
  encounterId: string | null;
  visitId: string | null;
  definitionId: string;
  code: string;
  name: string;
  codeSystem: string | null;
  externalCode: string | null;
  /** "Suture repair × 2 (left forearm)". */
  description: string;
  performedAt: string;
  performer: { id: string; name: string };
  bodySite: string | null;
  quantity: number;
  notes: string | null;
  lateEntryReason: string | null;
  /** The consent recorded against it, if any. */
  consent: ProcedureConsent | null;
  enteredInError: { at: string; reason: string; byName: string | null } | null;
  recordedAt: string;
  recordedBy: string;
  recordedByName: string | null;
}

/** Patient 360 `procedures` panel. */
export interface WorkspaceProcedure {
  id: string;
  filedUnder: string | null;
  /** The consultation, or null when performed under a queue visit without one. */
  encounterId: string | null;
  visitId: string | null;
  description: string;
  performedAt: string;
  performerName: string | null;
}

export interface CalendarEventItem {
  id: string;
  facilityId: string;
  title: string;
  kind: "meeting" | "event" | "blocked" | "training" | "reminder";
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  location: string | null;
  description: string | null;
  visibility: "facility" | "invitees";
  status: "scheduled" | "cancelled";
  organizerUserId: string;
  organizerName: string;
  cancelReason: string | null;
  version: number;
  attendees: Array<{ userId: string; displayName: string }>;
  /** The caller may change or cancel it. */
  editable: boolean;
}

/** `GET /prescriptions/issued`: prescriptions issued at the selected facility over a period. */
export interface IssuedPrescriptions {
  facilityId: string;
  from: string;
  to: string;
  counts: Record<Prescription["status"], number>;
  truncated: boolean;
  rows: Array<{
    id: string;
    prescriptionNumber: string;
    status: Prescription["status"];
    issuedAt: string;
    encounterId: string;
    patientId: string;
    patient: { patientNumber: string; displayName: string; sex: string; age: number } | null;
    prescriber: { id: string; displayName: string | null };
    items: Array<{ genericName: string; strength: string | null; dosageForm: string | null; quantity: number; quantityUnit: string }>;
    replacesPrescriptionId: string | null;
    cancellationReason: string | null;
  }>;
}

/** Audit trail retention (docs/runbooks/audit-retention.md): platform administrators only. */
export interface AuditArchive {
  id: string;
  status: "pending" | "running" | "verified" | "failed";
  rowCount: number | null;
  sizeBytes: number | null;
  sha256: string | null;
  lastError: string | null;
  requestedAt: string;
  completedAt: string | null;
  removedAt: string | null;
  removalReason: string | null;
}

export interface AuditPartition {
  partitionName: string;
  rangeFrom: string | null;
  rangeTo: string | null;
  isDefault: boolean;
  estimatedRows: number;
  archive: AuditArchive | null;
  archivable: boolean;
  removable: boolean;
}

export interface AuditRetention {
  /** AUDIT_RETENTION_MONTHS; null: nothing is ever removed. */
  retentionMonths: number | null;
  partitions: AuditPartition[];
}

/** The organization's choices for signing consent forms (GET /clinic/consent-signing/settings). */
export interface ConsentSigningSetting {
  minorAgeYears: number | null;
  portalSigningEnabled: boolean;
  requestValidDays: number;
  version: number;
}

/** A request to sign a consent form in MyHealth (GET /patients/:id/consent-signature-requests). */
export interface ConsentSignatureRequest {
  id: string;
  patientId: string;
  definitionId: string;
  procedureCode: string;
  procedureName: string;
  wordingVersion: number;
  representativeRequired: boolean;
  status: "pending" | "signed" | "cancelled";
  expired: boolean;
  requestedAt: string;
  requestedByName: string | null;
  expiresAt: string;
  signedAt: string | null;
  signedDocumentId: string | null;
  cancelReason: string | null;
}

/** The signed-in practitioner's own signature (GET /me/practitioner-signature). */
export interface MyPractitionerSignature {
  practitioner: { id: string; displayName: string } | null;
  enabled: boolean;
  signature: { id: string; drawnAt: string; strokes: number[][][] } | null;
}

/** Whether certificates and referral letters print the issuing practitioner's signature. */
export interface PractitionerSignatureSetting {
  enabled: boolean;
  version: number;
}

// ---- Recurring outreach (GET /outreach/series) ------------------------------------------------------------------------

export type OutreachSeriesStatus = "draft" | "submitted" | "active" | "paused" | "ended" | "cancelled";

export interface OutreachSeries {
  id: string;
  segmentId: string;
  segmentName: string;
  name: string;
  channels: OutreachChannel[];
  subject: string | null;
  body: string;
  includeBookingLink: boolean;
  deliveryMode: OutreachDeliveryMode;
  cadence: "weekly" | "monthly";
  /** Weekly: 0 = Sunday to 6 = Saturday. */
  weekday: number | null;
  /** Monthly: 1 to 28. */
  dayOfMonth: number | null;
  /** "HH:MM", Philippine time. */
  sendTime: string;
  startsOn: string;
  endsOn: string | null;
  status: OutreachSeriesStatus;
  nextRunAt: string | null;
  createdBy: string;
  submittedBy: string | null;
  submittedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  closedAt: string | null;
  closeReason: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachSeriesOccurrence {
  id: string;
  name: string;
  occurrenceOn: string;
  status: OutreachCampaignStatus;
  sendAt: string | null;
  completedAt: string | null;
}

// ---- kiosk registrations (docs/domains/kiosk.md) --------------------------------------------------------------------

/** `GET /kiosk/admin/registrations`: a registration waiting for reception; no personal data (that is behind the detail). */
export interface KioskRegistrationItem {
  id: string;
  reference: string;
  submittedAt: string;
  expiresAt: string;
  /** Typed at a kiosk (named), or sent from MyHealth before a first visit (migration 0150). */
  source: "kiosk" | "myhealth";
  kiosk: string | null;
  possibleDuplicates: number;
}

/** `GET /kiosk/admin/pre-registration-settings` (migration 0150). */
export interface PreRegistrationSettings {
  enabled: boolean;
  noticeText: string | null;
  noticeVersion: number;
  retentionDays: number;
  version: number;
}

/** What a new patient typed at the kiosk (the registration's own shape), as `GET /kiosk/admin/registrations/:id` returns it. */
export interface KioskRegistrationForm {
  familyName: string;
  givenName: string;
  middleName?: string;
  suffix?: string;
  sex: string;
  birthDate: string;
  civilStatus?: string;
  contacts: Array<{ system: "mobile" | "phone" | "email"; value: string; use?: string; isPrimary?: boolean }>;
  addresses: Array<{ line1?: string; barangay?: string; cityMunicipality: string; province?: string; postalCode?: string }>;
  identifiers: Array<{ type: string; value: string; issuer?: string }>;
  emergencyContact: { name: string; contactNumber: string; relationship: string };
}

export interface KioskDuplicateCandidate {
  patient: { id: string; patientNumber: string; displayName: string; sex: string; birthDate: string; age: number; primaryMobileMasked: string | null };
  /** The Patient Master's own assessment of how likely it is the same person. */
  level?: string;
  score?: number;
  reasons?: string[];
}

export interface KioskRegistrationDetail {
  id: string;
  reference: string;
  submittedAt: string;
  expiresAt: string;
  registration: KioskRegistrationForm;
  possibleDuplicates: KioskDuplicateCandidate[];
}

// ---- kiosk devices, printing and the waiting-room display (docs/domains/kiosk.md) ------------------------------------------

/** `GET /kiosk/admin/devices`: a kiosk or a waiting-room display of the facility. */
export interface KioskDevice {
  id: string;
  code: string;
  name: string;
  kind: "kiosk" | "display";
  facilityId: string;
  status: "active" | "maintenance" | "disabled";
  /** From its last report: online while it keeps reporting; an operator's status wins. */
  health: "online" | "offline" | "maintenance" | "disabled";
  heartbeatAt: string | null;
  appVersion: string | null;
  /** Staff turned ticket printing on for this kiosk; off until it has a printer and a print agent. */
  printsTickets: boolean;
  /** The print agent account that serves this kiosk; null = any print agent of the facility. */
  printAgentUserId: string | null;
  /** Where the printer is: on the print agent's own computer, or on the clinic's network at `printerHost` (migration 0143). */
  printerConnection: "agent_local" | "network";
  printerHost: string | null;
  printerPort: number | null;
  /** The ticket roll's width in millimetres. */
  paperMm: 58 | 80;
  printerStatus: "unknown" | "none" | "ok" | "paper_out" | "offline" | "error";
  /** Whether the printer is known to be working: its last report and how recent it is (kiosks only). */
  printer: "available" | "attention" | "unavailable" | "unknown" | "none";
  printerHeartbeatAt: string | null;
  /** Where this kiosk may be used: addresses or CIDR ranges; empty = anywhere (migration 0148). */
  allowedNetworks: string[];
  version: number;
}

/** `GET /kiosk/admin/print-jobs`: a kiosk ticket's print, with nothing about the patient. */
export interface KioskPrintJob {
  id: string;
  device: string;
  ticket: string;
  serviceName: string;
  status: "queued" | "printing" | "printed" | "failed" | "cancelled";
  attempts: number;
  lastError: string | null;
  createdAt: string;
  printedAt: string | null;
  reprint: boolean;
  canReprint: boolean;
}

/** `GET /clinic/queue-display-settings`; `version` is null while the facility uses the defaults. */
export interface QueueDisplaySettings {
  facilityId: string;
  headline: string | null;
  footerMessage: string | null;
  accentColor: string | null;
  groupByServicePoint: boolean;
  version: number | null;
}

/** Platform console (migration 0151): a patient count from 1 to 4 is "<5". */
export type PlatformPatientCount = number | "<5";

/** `GET /platform/tenants` row: one organization's status and operational figures, never a patient's data. */
export interface TenantSummary {
  id: string;
  code: string;
  name: string;
  status: "active" | "suspended" | "archived";
  createdAt: string;
  facilities: { active: number; total: number };
  activeStaff: number;
  patients: PlatformPatientCount;
  myHealthAccounts: PlatformPatientCount;
  lastStaffSignInAt: string | null;
}

export interface TenantList {
  items: TenantSummary[];
  totals: { organizations: number; active: number; suspended: number };
}

/** `GET /platform/tenants/:id`. */
export interface TenantDetail extends TenantSummary {
  version: number;
  isCurrentOrganization: boolean;
  facilityList: Array<{
    id: string;
    code: string;
    name: string;
    facilityType: string;
    cityMunicipality: string | null;
    province: string | null;
    status: string;
  }>;
  administrators: Array<{
    id: string;
    email: string;
    displayName: string;
    membershipStatus: string;
    accountStatus: string;
    mfaEnabled: boolean;
    passwordChangeRequired: boolean;
    lastLoginAt: string | null;
  }>;
  statusHistory: Array<{ id: string; fromStatus: string; toStatus: string; reason: string; changedAt: string; changedBy: string }>;
}

// ---- Heuristic assistant (GET /assistant/suggestions; docs/domains/assistant.md) ----------------------------------------

export type AssistantSurface =
  | "inventory"
  | "billing"
  | "appointments"
  | "queue"
  | "encounter"
  | "laboratory"
  | "laboratory-quality"
  | "security"
  | "settings"
  | "outreach"
  | "prescribing"
  | "dental"
  | "pharmacy";

/** The organization's own setting for one medicine, read by the assistant's prescribing rules (migration 0156). */
export interface MedicineSetting {
  id: string;
  name: string;
  className: string | null;
  maxDailyDose: number | null;
  doseUnit: string | null;
  checkRenal: boolean;
  checkPregnancy: boolean;
  note: string | null;
  status: "active" | "inactive";
  version: number;
  updatedAt: string;
}

export interface AssistantSuggestion {
  id: string;
  ruleId: string;
  ruleVersion: number;
  surface: AssistantSurface;
  severity: "info" | "advice" | "warning";
  title: string;
  rationale: string;
  evidence: Array<{ label: string; resourceType: string; resourceId: string; value?: string }>;
  basis: "rule" | "statistic" | "text-match";
  strength: "matched" | "weak";
  requires: string[];
  action?: { label: string; href: string };
  expiresAt?: string;
}

export interface AssistantSuggestions {
  items: AssistantSuggestion[];
  /** Hidden because this person dismissed them recently. */
  dismissed: number;
  /** How many rules on here need a permission this person lacks (never which). */
  withheld: number;
}

/** What a rule must be shown to speak: nothing, or the record a screen shows. */
export type AssistantRuleNeed = "nothing" | "encounter" | "patient" | "prescription" | "draft";

/** One screen's part of `GET /assistant/overview`. */
export interface AssistantOverviewSurface {
  surface: AssistantSurface;
  /** The surface's rules this person may read, with whether each is on at the selected facility. */
  rules: Array<{ ruleId: string; ruleVersion: number; title: string; description: string; on: boolean; needs: AssistantRuleNeed }>;
  /** Suggestions of the rules that need nothing on screen, warnings first. */
  items: AssistantSuggestion[];
  /** Suggestions beyond the request's limit. */
  more: number;
  dismissed: number;
  withheld: number;
  /** A rule could not be read; the others are still answered. */
  failed: boolean;
}

export interface AssistantOverview {
  surfaces: AssistantOverviewSurface[];
}

/** One question of a report command (`GET /assistant/voice-commands`): a catalogue question, its period and comparison. */
export interface VoiceCommandStep {
  questionId: string;
  period?: string;
  compare?: AskCompare;
}

/** An administrator's command for the organization: a phrase that opens a screen or runs a report of Ask's questions. */
export interface VoiceCommand {
  id: string;
  phrase: string;
  title: string;
  kind: "screen" | "report";
  href: string | null;
  steps: VoiceCommandStep[];
  active: boolean;
  version: number;
}

/** A question of the assistant's Ask (`GET /assistant/ask/questions`). */
export interface AskQuestion {
  id: string;
  title: string;
  /** Examples as they read: a chip opens its answer from these, never sending the words. */
  examples: Array<{ text: string; period?: string; compare?: AskCompare }>;
  period: "none" | "now" | "day" | "range";
  comparable: boolean;
  organization: boolean;
  /** The caller may see its figures. */
  allowed: boolean;
  link: { label: string; href: string };
}

export type AskCompare = "previous" | "last-year";
export type AskScope = "facility" | "organization";
export type AskNoteCode = "period-not-applicable" | "day-only" | "not-comparable";

/** `POST /assistant/ask/interpret`: which question a typed text asks (the text itself is never returned or kept). */
export type AskInterpretation =
  | { kind: "question"; questionId: string; title: string; period?: string; compare?: AskCompare; scope: AskScope; notes: AskNoteCode[] }
  /** The period, comparison and scope read go with whichever question the person chooses. */
  | { kind: "ambiguous"; candidates: Array<{ id: string; title: string }>; period?: string; compare?: AskCompare; scope: AskScope }
  | { kind: "unrecognised" };

export interface AskAnswerRow {
  label: string;
  value: string;
  previous?: string;
  change?: { text: string; direction: "up" | "down" | "flat"; assessment: "better" | "worse" | "unchanged" | "neutral" };
}

/** `POST /assistant/ask/answer`. */
export interface AskAnswer {
  question: { id: string; version: number; title: string };
  status: "answered" | "withheld" | "unavailable";
  sentence: string;
  period: { key: string; label: string; from: string; to: string; text: string } | null;
  comparison: { mode: AskCompare; label: string; from: string; to: string; text: string } | null;
  scope: { kind: AskScope; name: string };
  rows: AskAnswerRow[];
  notes: string[];
  definition: string | null;
  link: { label: string; href: string } | null;
  /** The person's own entry among their questions (to save it); null when the answer was not kept. */
  entry: { id: string } | null;
}

export interface AskHistoryItem {
  id: string;
  questionId: string;
  label: string;
  period: string | null;
  compare: AskCompare | null;
  scope: AskScope;
  timesAsked: number;
  lastAskedAt: string;
  savedAt: string | null;
}

/** `GET /assistant/ask/history`: saved and recent questions (never the words typed). */
export interface AskHistory {
  saved: AskHistoryItem[];
  recent: AskHistoryItem[];
}

export interface AssistantRuleSettingValue {
  version: number;
  enabled: boolean;
  parameters: Record<string, unknown>;
  updatedAt: string;
}

/** GET /assistant/rules: one rule with its setting for the scope asked for (the organization, or one facility). */
/** What a rule's definition documents about it (phase 4): what it reads and when it can be wrong. */
export interface AssistantRuleLimits {
  /** What the rule reads, in plain words. */
  reads: string;
  /** Situations, documented by the platform team, in which it may speak though nothing needs doing. */
  knownFalsePositives: string[];
  /** What it cannot see: its silence is never evidence that all is well. */
  blindSpots: string[];
}

export interface AssistantRule extends AssistantRuleLimits {
  ruleId: string;
  ruleVersion: number;
  domain: string;
  title: string;
  description: string;
  surfaces: AssistantSurface[];
  requires: string[];
  defaultParameters: Record<string, number>;
  parameterLabels: Record<string, { label: string; unit?: string; hint?: string; min?: number; max?: number }>;
  scope: { facilityId: string | null };
  /** This scope's own setting; null when it has none (a facility then follows the organization's). */
  setting: AssistantRuleSettingValue | null;
  organizationSetting: AssistantRuleSettingValue | null;
  /** The organization's latest review of the rule (migration 0159), if any. */
  lastReview: AssistantRuleReviewSummary | null;
}

export type AssistantReviewOutcome = "keep" | "adjust" | "retire";

/** A review of a rule as the settings and insights screens show it. */
export interface AssistantRuleReviewSummary {
  id: string;
  ruleVersion: number;
  outcome: AssistantReviewOutcome;
  note: string;
  falsePositives: string | null;
  /** YYYY-MM-DD */
  reviewedOn: string;
}

/** GET /assistant/rules/:ruleId/reviews: a rule's reviews, newest first. */
export interface AssistantRuleReview extends AssistantRuleReviewSummary {
  /** Who recorded it (display name). */
  recordedBy: string;
  recordedAt: string;
}

/** POST /assistant/rules/:ruleId/replay: how often the rule would have spoken on each past day. */
export interface AssistantReplay {
  ruleId: string;
  facilityId: string;
  readAt: string;
  days: Array<{ date: string; suggestions: number; weak: number }>;
  averagePerDay: number;
  maxPerDay: number;
  notes: string[];
}

export interface AssistantInsights {
  days: number;
  rules: AssistantRuleInsight[];
}

/** GET /assistant/insights: how one rule did over the period, for its periodic review. */
export interface AssistantRuleInsight extends AssistantRuleLimits {
  ruleId: string;
  ruleVersion: number;
  title: string;
  description: string;
  domain: string;
  /** Where it is on now: the organization's own setting, and how many facilities' own settings. */
  enabled: { organization: boolean; facilities: number };
  /** Times its suggestions were shown. */
  shown: number;
  /** Followed (the suggestion's link opened). */
  accepted: number;
  dismissed: number;
  notUseful: number;
  answered: number;
  /** At least 20 answers, 70% or more dismissed or not useful. */
  reviewSuggested: boolean;
  /** On somewhere, and never reviewed, reviewed over 92 days ago, or reviewed on an earlier version. */
  reviewDue: boolean;
  /** The latest reasons staff gave when dismissing or marking it not useful, newest first. */
  reasons: Array<{ outcome: "dismissed" | "not_useful"; reason: string; at: string }>;
  lastReview: AssistantRuleReviewSummary | null;
}
