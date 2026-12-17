/**
 * After Dark / ENQSI-inspired release decision.
 * This module DOES NOT perform age verification. It is a fail-closed decision
 * point for a future authenticated server that can supply independently
 * verified evidence. Never ship content based on browser-controlled claims.
 */
export const RELEASE = Object.freeze({
  hostApproved: false,
  ageProviderApproved: false,
  rightsWorkflowApproved: false,
  moderationWorkflowApproved: false,
  worldLegalCoverageApproved: false,
  monetisationApproved: false,
});
const isoCountry = value => typeof value === "string" && /^[A-Z]{2}$/.test(value);
const validEvidence = (e) => !!e && typeof e === "object" &&
  e.serverVerified === true &&
  e.expiresAt instanceof Date &&
  Number.isFinite(e.expiresAt.getTime()) &&
  e.expiresAt.getTime() > Date.now();
const validUkHeaaReview = (e) => validEvidence(e) &&
  e.country === "GB" &&
  e.approved === true &&
  e.vendorDueDiligenceVerified === true &&
  e.performanceMetricsVerified === true &&
  e.challengeAgeAndLivenessReviewCompleted === true &&
  e.repeatChecksReviewCompleted === true &&
  e.antiCircumventionReviewCompleted === true &&
  e.appealsProcessVerified === true &&
  e.privacyAndDeletionNoticeVerified === true &&
  e.csamRiskAssessmentVerified === true &&
  e.knownCsamHashMatchingControlVerified === true &&
  e.uploaderBanAndEnforcementControlVerified === true &&
  e.automatedDetectionApplicabilityReviewed === true &&
  e.recommendationSafetyControlVerified === true &&
  e.illegalContentRiskAssessmentCurrent === true &&
  e.newPornographyPriorityOffencesReviewed === true &&
  e.swiftRemovalAndSearchModerationControlsVerified === true &&
  e.easyReportingAndResourcedModerationVerified === true &&
  e.spring2027GuidanceRecheckPlanned === true &&
  e.early2027CommencementRechecked === true;
const validAuCodeReview = (e) => validEvidence(e) &&
  e.country === "AU" &&
  e.approved === true &&
  e.serviceClassificationReviewed === true &&
  e.headTermsRiskProfileDocumented === true &&
  e.class1cAndClass2RiskAssessmentCompleted === true &&
  e.regulatorInformationResponseProcessVerified === true &&
  e.fakeNudeNoticePowersReviewed === true &&
  e.twoAppropriateAgeAssuranceMethodsVerified === true &&
  e.pornographicMaterialAccessControlVerified === true &&
  e.digitalDutyRiskAssessmentRecordedAndRetained === true &&
  e.complaintAndDisputeProcessScopeReviewed === true &&
  e.currentCodesTo2027TransitionReviewed === true &&
  e.digitalDutyOfCare2027CommencementRechecked === true &&
  e.childPrivacyCodeScopeReviewed === true &&
  e.childPrivacyCodeRegisteredInstrumentReviewed === true &&
  e.childPrivacyLikelyAccessAssessmentRecorded === true &&
  e.childPrivacyNoPreVerificationAccessVerified === true &&
  e.childPrivacyStrictNecessityDefaultVerified === true &&
  e.childPrivacyBestInterestsAssessmentVerified === true &&
  e.childPrivacyConsentAndAgeRulesReviewed === true &&
  e.childPrivacyDirectMarketingAndProfilingReviewed === true &&
  e.childPrivacyTransparencyAndComplaintsVerified === true &&
  e.childPrivacyGeolocationAndMonitoringNoticeReviewed === true &&
  e.childPrivacyPiaAndTrainingVerified === true &&
  e.childPrivacySensitiveDataDestructionReviewed === true &&
  e.childPrivacy2027CommencementRechecked === true;
export function decideMediaAccess(request, release = RELEASE) {
  const deny = reason => ({allow:false, reason});
  if (!request || !isoCountry(request.country)) return deny("country-unverified");
  if (!release || release.hostApproved !== true) return deny("host-not-approved");
  if (release.ageProviderApproved !== true) return deny("age-provider-not-approved");
  if (release.rightsWorkflowApproved !== true || release.moderationWorkflowApproved !== true) return deny("workflow-not-approved");
  if (release.worldLegalCoverageApproved !== true) return deny("jurisdiction-not-approved");
  if (!validEvidence(request.ageAssertion) || request.ageAssertion.over18 !== true || request.ageAssertion.country !== request.country) return deny("age-not-verified");
  // eSafety's published direction dated 6 November 2026 enforced existing
  // risk-profile and risk-assessment duties for a relevant electronic service.
  // The Online Safety Amendment (Digital Duty of Care) Act 2026 was assented
  // on 2 December 2026. Its fake-nude service notice powers commenced on
  // 3 December 2026; the general digital duty commences on 2 December 2027.
  // From that commencement, where a child could foreseeably encounter
  // pornographic material, section 27D requires a choice of at least two
  // appropriate age-assurance measures plus access controls, where technically
  // feasible and reasonably practicable. Risk assessments and any prescribed
  // complaint/dispute process must also be reviewed and retained. The existing
  // codes remain the current baseline until the scheduled 2027 transition.
  // OAIC registered the Privacy (Children's Online Privacy) Code 2026 on
  // 10 December 2026. It commences after the 12-month implementation period.
  // OAIC guidance published on 10 December 2026 adds that an adult-only
  // service should keep a recorded likely-access assessment and, to stay
  // generally outside Code scope, use robust assurance that exposes no part
  // of the service before verification. Any future AU release must carry
  // current server evidence for those controls, strict-necessity defaults,
  // best interests, age/consent, direct marketing, transparency/complaints,
  // geolocation/monitoring notices, PIAs/training, prompt destruction of
  // age-check data, and commencement review.
  if (request.country === "AU" && !validAuCodeReview(request.auCodeReview)) return deny("au-code-review-incomplete");
  // Ofcom's HEAA guidance update of 16 November 2026 emphasises ongoing
  // effectiveness, provider due diligence, anti-circumvention, appeal and
  // privacy controls. Ofcom's 16 November illegal-content rules also extend
  // known-CSAM detection duties to more services, including pornography sites,
  // subject to parliamentary commencement expected from early 2027. A future
  // GB release must carry current server evidence for every control and scope
  // decision. Ofcom's 17 December 2026 update confirms that the three
  // pornography offences commenced on 6 November are priority offences:
  // explicit realistic strangulation/suffocation, specified incest depictions,
  // and sexual activity where a person appears or pretends to be under 16.
  // Any hypothetical GB service must keep its illegal-content risk assessment
  // current, support swift removal/search moderation, maintain easy reporting
  // and resourced moderation, and recheck Ofcom's planned spring 2027 guidance.
  // No browser-supplied assertion can satisfy this gate.
  if (request.country === "GB" && !validUkHeaaReview(request.ukHeaaReview)) return deny("uk-heaa-review-incomplete");
  if (!request.media || request.media.licensed !== true || request.media.allPerformersVerifiedAdultsAtProduction !== true || request.media.consentVerified !== true || request.media.humanModerated !== true || request.media.appearsUnderageOrAgeUncertain !== false || request.media.revoked !== false) return deny("media-not-cleared");
  // Australian fake-nude notice powers can reach services predominantly designed
  // or used to generate material that falsely depicts a real person nude or in
  // sexual activity. Deny such material globally unless the record expressly says
  // it is not in that category; browser assertions cannot satisfy this control.
  if (request.media.isFakeNudeMaterial !== false ||
      request.media.generatedOrAlteredToFalselyDepictRealPersonNude !== false) {
    return deny("fake-nude-material-prohibited-or-unreviewed");
  }
  // England and Wales criminalised possession/publication of specified realistic
  // pornographic depictions from 6 November 2026. Until a verified classifier
  // and qualified legal review exist, these categories are denied everywhere.
  if (request.media.prohibitedCategoryReviewVerified !== true ||
      request.media.depictsStrangulationOrSuffocation !== false ||
      request.media.depictsProhibitedFamilialSexualActivity !== false ||
      request.media.depictsSexualActivityWithOrRoleplayingUnder16 !== false) {
    return deny("media-prohibited-or-unreviewed-category");
  }
  if (request.jurisdictionReview?.country !== request.country || request.jurisdictionReview?.approved !== true || !validEvidence(request.jurisdictionReview)) return deny("jurisdiction-not-cleared");
  return {allow:true,reason:"cleared-by-explicit-release-proofs"};
}
export function decideMonetisation(request, release = RELEASE) {
  if (!release || release.monetisationApproved !== true) return {allow:false, reason:"commercial-release-not-approved"};
  const access = decideMediaAccess(request, release);
  if (!access.allow) return {allow:false, reason:"commercial-evidence-incomplete"};
  if (request?.partner?.isFakeNudeGeneratorOrService !== false ||
      request.partner.predominantlyUsedForFakeNudeMaterial !== false) {
    return {allow:false, reason:"fake-nude-service-prohibited-or-unreviewed"};
  }
  if (request.partner.signedAgreement !== true || request.partner.revoked !== false || request.partner.explicitCommercialUseRights !== true || request.partner.privacyReviewApproved !== true) return {allow:false, reason:"commercial-evidence-incomplete"};
  return {allow:true,reason:"approved"};
}

