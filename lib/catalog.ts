/**
 * Reference catalog of Philippine institutions and scholarship providers.
 *
 * This file intentionally contains NO dates, fees or deadlines. Those change
 * every cycle and must come from the official source. Each entry only names
 * the institution and links to its official website, which is also what the
 * updates monitor treats as an "official" domain.
 */

/** The day the official links below were last checked to resolve. */
export const CATALOG_VERIFIED_ON = "2026-11-17";

export type Institution = {
  id: string;
  name: string;
  short: string;
  /** Name of the school's own entrance exam, where it has one. */
  exam?: string;
  website: string;
  /** Hostnames whose pages count as official for this institution. */
  domains: string[];
  /** Search phrase used by the updates monitor. */
  query: string;
};

export const INSTITUTIONS: Institution[] = [
  {
    id: "up",
    name: "University of the Philippines",
    short: "UP",
    exam: "UPCAT",
    website: "https://upcat.up.edu.ph/",
    domains: ["up.edu.ph", "upcat.up.edu.ph", "upd.edu.ph"],
    query: "UPCAT UP college admissions application",
  },
  {
    id: "admu",
    name: "Ateneo de Manila University",
    short: "Ateneo",
    exam: "ACET",
    website: "https://www.ateneo.edu/college/admissions",
    domains: ["ateneo.edu"],
    query: "Ateneo college admissions ACET application",
  },
  {
    id: "dlsu",
    name: "De La Salle University",
    short: "DLSU",
    exam: "DCAT",
    website: "https://www.dlsu.edu.ph/admissions/",
    domains: ["dlsu.edu.ph"],
    query: "DLSU undergraduate admissions DCAT application",
  },
  {
    id: "ust",
    name: "University of Santo Tomas",
    short: "UST",
    exam: "USTET",
    website: "https://www.ust.edu.ph/",
    domains: ["ust.edu.ph"],
    query: "UST admissions USTET college application",
  },
  {
    id: "pup",
    name: "Polytechnic University of the Philippines",
    short: "PUP",
    exam: "PUPCET",
    website: "https://www.pup.edu.ph/",
    domains: ["pup.edu.ph"],
    query: "PUPCET PUP college entrance test application",
  },
  {
    id: "mapua",
    name: "Mapúa University",
    short: "Mapúa",
    exam: "MUCET",
    website: "https://www.mapua.edu.ph/",
    domains: ["mapua.edu.ph"],
    query: "Mapua University admissions freshmen application",
  },
  {
    id: "tup",
    name: "Technological University of the Philippines",
    short: "TUP",
    exam: "TUP admission test",
    website: "https://www.tup.edu.ph/",
    domains: ["tup.edu.ph"],
    query: "TUP Technological University of the Philippines admission",
  },
  {
    id: "plm",
    name: "Pamantasan ng Lungsod ng Maynila",
    short: "PLM",
    exam: "PLMAT",
    website: "https://www.plm.edu.ph/",
    domains: ["plm.edu.ph"],
    query: "PLMAT PLM admission test application",
  },
  {
    id: "feu",
    name: "Far Eastern University",
    short: "FEU",
    website: "https://www.feu.edu.ph/",
    domains: ["feu.edu.ph"],
    query: "FEU admissions freshmen application",
  },
  {
    id: "ue",
    name: "University of the East",
    short: "UE",
    website: "https://www.ue.edu.ph/",
    domains: ["ue.edu.ph"],
    query: "University of the East admissions freshmen",
  },
  {
    id: "adamson",
    name: "Adamson University",
    short: "AdU",
    website: "https://www.adamson.edu.ph/",
    domains: ["adamson.edu.ph"],
    query: "Adamson University admissions freshmen application",
  },
  {
    id: "msu",
    name: "Mindanao State University",
    short: "MSU",
    exam: "MSU-SASE",
    website: "https://www.msumain.edu.ph/",
    domains: ["msumain.edu.ph", "msuiit.edu.ph"],
    query: "MSU SASE application Mindanao State University",
  },
  {
    id: "usc",
    name: "University of San Carlos",
    short: "USC",
    website: "https://www.usc.edu.ph/",
    domains: ["usc.edu.ph"],
    query: "University of San Carlos admissions freshmen",
  },
  {
    id: "slu",
    name: "Saint Louis University",
    short: "SLU",
    exam: "SLU-CEE",
    website: "https://www.slu.edu.ph/",
    domains: ["slu.edu.ph"],
    query: "Saint Louis University Baguio college entrance examination",
  },
];

export type ScholarshipProvider = {
  id: string;
  name: string;
  organization: string;
  /** Deliberately general: what kind of programme this is, never amounts or dates. */
  about: string;
  website: string;
  domains: string[];
  query: string;
};

export const SCHOLARSHIPS: ScholarshipProvider[] = [
  {
    id: "dost-sei",
    name: "DOST-SEI Undergraduate Scholarships",
    organization: "Department of Science and Technology – Science Education Institute",
    about: "Government scholarships for students pursuing priority science and technology courses.",
    website: "https://www.sei.dost.gov.ph/",
    domains: ["sei.dost.gov.ph", "dost.gov.ph"],
    query: "DOST-SEI undergraduate scholarship application",
  },
  {
    id: "ched",
    name: "CHED Scholarship Programs",
    organization: "Commission on Higher Education",
    about: "Merit and financial assistance programmes administered by CHED and its regional offices.",
    website: "https://ched.gov.ph/",
    domains: ["ched.gov.ph"],
    query: "CHED scholarship program application",
  },
  {
    id: "unifast",
    name: "UniFAST – Free Higher Education and TES",
    organization: "Unified Student Financial Assistance System for Tertiary Education",
    about: "Implements free tuition in state and local universities and the Tertiary Education Subsidy.",
    website: "https://unifast.gov.ph/",
    domains: ["unifast.gov.ph"],
    query: "UniFAST Tertiary Education Subsidy application",
  },
  {
    id: "sm-foundation",
    name: "SM Foundation College Scholarship",
    organization: "SM Foundation",
    about: "Private scholarship programme for graduating senior high school students.",
    website: "https://www.sm-foundation.org/",
    domains: ["sm-foundation.org"],
    query: "SM Foundation college scholarship application",
  },
  {
    id: "gsis",
    name: "GSIS Educational Subsidy and Scholarship",
    organization: "Government Service Insurance System",
    about: "Educational assistance programmes for dependents of GSIS members.",
    website: "https://www.gsis.gov.ph/",
    domains: ["gsis.gov.ph"],
    query: "GSIS scholarship program application",
  },
  {
    id: "owwa",
    name: "OWWA Scholarship Programs",
    organization: "Overseas Workers Welfare Administration",
    about: "Scholarship and education assistance programmes for dependents of overseas Filipino workers.",
    website: "https://owwa.gov.ph/",
    domains: ["owwa.gov.ph"],
    query: "OWWA scholarship EDSP application",
  },
];

export function institutionByName(name: string): Institution | undefined {
  const needle = name.trim().toLowerCase();
  if (!needle) return undefined;
  return INSTITUTIONS.find(
    (i) => i.name.toLowerCase() === needle || i.short.toLowerCase() === needle || i.id === needle,
  );
}

/**
 * Documents Philippine colleges commonly ask for. Offered as an editable
 * starting checklist and always labelled as "common, confirm with the
 * school", because exact requirements differ per institution and year.
 */
export const COMMON_REQUIREMENTS: Record<string, string[]> = {
  college: [
    "Accomplished application form",
    "Form 137 / high school transcript",
    "Grade 11 report card",
    "PSA birth certificate",
    "Certificate of good moral character",
    "2x2 ID photos",
    "Application fee payment",
  ],
  cet: ["Exam registration", "Test permit", "Valid school ID", "2x2 ID photos", "Exam fee payment"],
  scholarship: [
    "Accomplished application form",
    "Form 137 / report card",
    "PSA birth certificate",
    "Proof of family income",
    "Certificate of good moral character",
    "Recommendation letter",
  ],
  other: [],
};
