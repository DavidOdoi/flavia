export const armyCompositionPolicy: {
  directive: string;
  issued: string;
  announced: string;
  threshold: string;
  precision: number;
  recording: "truncate";
  reviewStatus: "supplied-research" | "independently-verified";
  lastVerified: string | null;
  sources: { policy: string; program: string; faq: string; announcement: string; measurements: string; departmentIssuances: string };
} = {
  directive: "Army Directive 2026-13",
  issued: "2026-07-01",
  announced: "2026-07-07",
  threshold: "0.550",
  precision: 3,
  recording: "truncate",
  reviewStatus: "supplied-research",
  lastVerified: null,
  // Record the date separately if the cited policy is independently rechecked.
  sources: {
    policy: "https://www.army.mil/tellyourformation/",
    program: "https://www.armyresilience.army.mil/Army-Body-Composition-Program/",
    faq: "https://www.armyresilience.army.mil/Army-Body-Composition-Program/FAQ/",
    announcement: "https://www.army.mil/article/293753/army_modifies_body_composition_program_adopts_waist_to_height_ratio",
    measurements: "https://www.army.mil/article-amp/295487/the_full_measure_the_armys_new_whtr_standard",
    departmentIssuances: "https://www.esd.whs.mil/DD/DoD-Issuances/130000/",
  },
};
