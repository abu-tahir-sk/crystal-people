/**
 * Builds two artefacts from one source of truth:
 *   src/data/demo.json  — the local store used when Supabase is not configured
 *   supabase/seed.sql   — the same rows, for a real Supabase project
 *
 *   node scripts/build-seed.mjs
 *
 * Scores are stored as `path` strings, one triple per month, oldest first:
 * "444-444-434-444" → Sep 4/4/4, Oct 4/4/4, Nov 4/3/4, Dec 4/4/4.
 * A null month is a cycle that has not been reviewed yet.
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const MANAGER = {
  id: "mgr-01",
  name: "Sabbir Ahmed",
  email: "manager@crystal.group",
  title: "Head of People Operations",
  role: "manager",
};

const EMPLOYEES = [
  {
    id: "emp-01",
    name: "Nusrat Jahan",
    email: "nusrat.jahan@crystal.group",
    title: "Senior Merchandiser",
    department: "Merchandising",
    joinedAt: "2019-03-04",
    path: "444-444-445-445",
    facts: ["spring 2027 knitwear buy", "H&M indent file", "fabric booking sheet"],
  },
  {
    id: "emp-02",
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@crystal.group",
    title: "Production Planner",
    department: "Production",
    joinedAt: "2020-07-19",
    path: "333-343-434-434",
    facts: ["line 4 changeover plan", "weekly capacity sheet", "Ramadan shift roster"],
  },
  {
    id: "emp-03",
    name: "Farhana Islam",
    email: "farhana.islam@crystal.group",
    title: "Quality Lead",
    department: "Quality",
    joinedAt: "2018-01-22",
    path: "455-445-445-null",
    facts: ["AQL inspection pack", "buyer audit file", "defect trend report"],
  },
  {
    id: "emp-04",
    name: "Rafiq Hasan",
    email: "rafiq.hasan@crystal.group",
    title: "Line Supervisor",
    department: "Production",
    joinedAt: "2021-11-08",
    path: "322-333-333-344",
    facts: ["line 2 output plan", "operator roster", "downtime log"],
  },
  {
    id: "emp-05",
    name: "Sadia Rahman",
    email: "sadia.rahman@crystal.group",
    title: "Fabric Sourcing Executive",
    department: "Merchandising",
    joinedAt: "2020-02-17",
    path: "433-432-322-232",
    facts: ["denim sourcing shortlist", "mill price comparison", "trim approval sheet"],
    override: {
      latest:
        "Excellent month, honestly one of your best. Really happy with everything you delivered and the way you handled the mills. Great job all round.",
    },
  },
  {
    id: "emp-06",
    name: "Imran Chowdhury",
    email: "imran.chowdhury@crystal.group",
    title: "Costing Analyst",
    department: "Finance",
    joinedAt: "2019-09-02",
    path: "343-343-444-null",
    facts: ["costing sheet for the new buyer", "margin review", "freight adjustment"],
  },
  {
    id: "emp-07",
    name: "Ayesha Siddiqua",
    email: "ayesha.siddiqua@crystal.group",
    title: "HR Business Partner",
    department: "People",
    joinedAt: "2017-05-15",
    path: "445-445-455-455",
    facts: ["annual appraisal calendar", "two grievance cases", "onboarding pack"],
  },
  {
    id: "emp-08",
    name: "Mahin Kabir",
    email: "mahin.kabir@crystal.group",
    title: "CAD Designer",
    department: "Design Studio",
    joinedAt: "2022-04-11",
    path: "431-431-421-null",
    facts: ["resort collection CADs", "tech pack revisions", "print repeats"],
  },
  {
    id: "emp-09",
    name: "Shirin Akter",
    email: "shirin.akter@crystal.group",
    title: "Compliance Officer",
    department: "Compliance",
    joinedAt: "2018-08-27",
    path: "444-454-544-554",
    facts: ["BSCI audit file", "fire-safety walkthrough", "corrective action log"],
    override: {
      latest:
        "Missed two deadlines again and the corrective action log was three weeks late. The audit file still had the old fire certificate in it. Needs to be much tighter.",
    },
  },
  {
    id: "emp-10",
    name: "Arif Mahmud",
    email: "arif.mahmud@crystal.group",
    title: "Logistics Coordinator",
    department: "Supply Chain",
    joinedAt: "2021-06-30",
    path: "333-323-332-null",
    facts: ["Dhaka–Chattogram dispatch schedule", "customs paperwork", "inbound container plan"],
  },
  {
    id: "emp-11",
    name: "Tasnim Hossain",
    email: "tasnim.hossain@crystal.group",
    title: "Assistant Merchandiser",
    department: "Merchandising",
    joinedAt: "2023-01-09",
    path: "222-233-333-334",
    facts: ["sample tracker", "lab-dip submissions", "order status sheet"],
  },
  {
    id: "emp-12",
    name: "Kamrul Bhuiyan",
    email: "kamrul.bhuiyan@crystal.group",
    title: "Maintenance Engineer",
    department: "Engineering",
    joinedAt: "2016-10-03",
    path: "444-434-323-null",
    facts: ["boiler service schedule", "spare-parts inventory", "generator overhaul"],
  },
  {
    id: "emp-13",
    name: "Rubaiya Noor",
    email: "rubaiya.noor@crystal.group",
    title: "Social Media Executive",
    department: "Brand",
    joinedAt: "2022-09-12",
    path: "343-353-343-null",
    facts: ["campaign calendar", "factory-story series", "October content plan"],
  },
  {
    id: "emp-14",
    name: "Shakil Islam",
    email: "shakil.islam@crystal.group",
    title: "Warehouse Supervisor",
    department: "Supply Chain",
    joinedAt: "2020-12-01",
    path: "333-333-343-343",
    facts: ["finished-goods count", "loading bay rota", "stock reconciliation"],
  },
  {
    id: "emp-15",
    name: "Meherun Nesa",
    email: "meherun.nesa@crystal.group",
    title: "Payroll Officer",
    department: "Finance",
    joinedAt: "2019-07-08",
    path: "445-444-445-null",
    facts: ["November payroll run", "overtime reconciliation", "staff advance ledger"],
  },
  {
    id: "emp-16",
    name: "Zubair Rahman",
    email: "zubair.rahman@crystal.group",
    title: "Pattern Master",
    department: "Design Studio",
    joinedAt: "2015-03-16",
    path: "545-535-544-534",
    facts: ["jacket block revision", "grading set", "fit sample corrections"],
  },
  {
    id: "emp-17",
    name: "Priya Das",
    email: "priya.das@crystal.group",
    title: "Sample Room Coordinator",
    department: "Design Studio",
    joinedAt: "2021-02-23",
    path: "333-334-344-null",
    facts: ["sample room schedule", "proto sample queue", "trim store audit"],
  },
  {
    id: "emp-18",
    name: "Hasibul Karim",
    email: "hasibul.karim@crystal.group",
    title: "IT Support Analyst",
    department: "Technology",
    joinedAt: "2022-08-01",
    path: "344-354-344-454",
    facts: ["helpdesk queue", "network migration", "printer rollout"],
  },
  {
    id: "emp-19",
    name: "Anika Tabassum",
    email: "anika.tabassum@crystal.group",
    title: "Junior Merchandiser",
    department: "Merchandising",
    joinedAt: "2024-02-05",
    path: "223-233-334-null",
    facts: ["order tracker", "price negotiation notes", "courier log"],
  },
  {
    id: "emp-20",
    name: "Rezaul Karim",
    email: "rezaul.karim@crystal.group",
    title: "EHS Officer",
    department: "Compliance",
    joinedAt: "2020-01-13",
    path: "344-343-343-null",
    facts: ["chemical storage audit", "evacuation drill", "PPE issue register"],
  },
];

/* ── month helpers ────────────────────────────────────────────────────────── */

const now = new Date();
const thisYear = now.getUTCFullYear();
const thisMonth = now.getUTCMonth(); // 0-based

const months = [];
for (let i = 3; i >= 0; i -= 1) {
  const d = new Date(Date.UTC(thisYear, thisMonth - i, 1));
  months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
}
const [m1, m2, m3, m4] = months;

/* ── deterministic randomness ─────────────────────────────────────────────── */

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str) {
  return parseInt(createHash("md5").update(str).digest("hex").slice(0, 8), 16);
}

function uuid(str) {
  const h = createHash("md5").update(str).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/* ── comment composition ──────────────────────────────────────────────────── */

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const OPENERS = {
  high: ["A strong month.", "This was one of your better months.", "You carried more than usual this month."],
  mid: ["A steady month overall.", "Broadly on track this month.", "A solid, if uneven, month."],
  low: ["A difficult month.", "This month fell short of the standard we agreed.", "Honestly, a month to put behind us."],
};

const FOCUS = {
  output: [
    "the checking step before anything leaves your desk",
    "catching errors before they reach the buyer",
    "the accuracy of the numbers in your reports",
  ],
  attendance: [
    "start times and early notice when something changes",
    "keeping unplanned leave to a minimum",
    "being on the floor for the morning briefing",
  ],
  teamwork: [
    "settling cross-department questions before they reach me",
    "handing work over in a way others can pick up",
    "asking peers for help earlier rather than later",
  ],
};

function sentenceFor(dim, fact, dept, strength) {
  const f = fact;
  if (strength) {
    if (dim === "output")
      return [
        `The ${f} came in on time and held up in review.`,
        `${cap(f)} landed without a single rework request.`,
        `You turned the ${f} around ahead of the buyer's window.`,
        `The ${f} was accurate first time, which saved the team two days.`,
      ];
    if (dim === "attendance")
      return [
        `You were present every day this month, including the early starts.`,
        `No unplanned leave during the ${f} push, which kept cover simple.`,
        `You picked up two extra shifts around the ${f} without being asked.`,
        `You covered the early shift twice during the ${f} week.`,
      ];
    return [
      `The handover on the ${f} was the smoothest it has been this year.`,
      `Two people leaned on you during the ${f} and you absorbed it.`,
      `You settled two cross-team questions on the ${f} without escalating.`,
      `Peers asked for you by name on the ${f}.`,
    ];
  }
  if (dim === "output")
    return [
      `${cap(f)} needed two rounds of rework and slipped four days.`,
      `${cap(f)} went out with errors that should have been caught at your desk.`,
      `${cap(f)} went out late three weeks running.`,
      `The numbers in the ${f} had to be rebuilt by someone else.`,
    ];
  if (dim === "attendance")
    return [
      `We lost three days to unplanned absence, and cover fell on the same two people.`,
      `Late starts on four mornings pushed the line briefing back each time.`,
      `Two absences came with no notice at all, which left ${dept} short.`,
    ];
  return [
    `Handoffs to ${dept} still come through you instead of being settled directly.`,
    `Two escalations around ${f} could have been resolved at your level.`,
    `Peers are still working around you rather than with you on the ${f}.`,
  ];
}

function composeComment(employee, scores, period, monthIndex) {
  const pick = (arr, r) => arr[Math.floor(r * arr.length) % arr.length];
  const random = rng(hash(employee.id + period));
  const [o, a, t] = scores;
  const avg = (o + a + t) / 3;
  const ordered = [
    ["output", o],
    ["attendance", a],
    ["teamwork", t],
  ].sort((x, y) => y[1] - x[1]);
  const strongest = ordered[0];
  const weakest = ordered[2];
  const fact = employee.facts[monthIndex % employee.facts.length];

  const opener = pick(OPENERS[avg >= 3.8 ? "high" : avg >= 2.8 ? "mid" : "low"], random());

  let strength;
  if (strongest[1] >= 4) {
    strength = pick(sentenceFor(strongest[0], fact, employee.department, true), random());
  } else if (avg >= 3) {
    strength = pick(
      [
        `You kept the ${fact} on schedule and flagged the risk early.`,
        `${cap(fact)} was handled without drama, which is what the role needs.`,
        `You were dependable on ${fact} throughout the month.`,
      ],
      random(),
    );
  } else {
    strength = "";
  }

  let gap = "";
  if (weakest[1] <= 2) {
    gap = pick(sentenceFor(weakest[0], fact, employee.department, false), random());
  } else if (weakest[1] === 3 && avg < 3.6) {
    gap = pick(
      [
        `The weakest area was ${weakest[0] === "output" ? "consistency on delivery" : weakest[0] === "attendance" ? "punctuality" : "handing work across"}, which stayed at the basic standard.`,
        `Nothing went badly wrong, but nothing moved forward either.`,
      ],
      random(),
    );
  }

  const focus = pick(FOCUS[weakest[0]], random());
  let close;
  if (avg >= 4) {
    close = pick(
      [
        "Keep this level through the peak season.",
        "This is the standard to hold, not the exception.",
        "I would like you to write down how you did it so others can copy it.",
      ],
      random(),
    );
  } else if (avg >= 3) {
    close = pick([`One target for next month: ${focus}.`, `Next month I want you to focus on ${focus}.`], random());
  } else {
    close = pick(
      [
        `We need a short written plan for ${focus}, agreed before the next cycle.`,
        `I want to see ${focus} addressed week by week, not at month end.`,
      ],
      random(),
    );
  }

  return [opener, strength, gap, close].filter(Boolean).join(" ");
}

/* ── build rows ───────────────────────────────────────────────────────────── */

const periodList = [m1, m2, m3, m4];
const reviews = [];

EMPLOYEES.forEach((employee) => {
  const path = employee.path.split("-");
  path.forEach((triple, index) => {
    if (triple === "null") return;
    const scores = triple.split("").map(Number);
    const period = periodList[index];
    if (!period) return;

    const isLatest = index === 3;
    const comment =
      isLatest && employee.override?.latest
        ? employee.override.latest
        : composeComment(employee, scores, period, index);

    // History is signed off on the last working day; the live cycle is spread
    // across the first ten days of the month, like a real review window.
    const [y, m] = period.split("-").map(Number);
    const day = isLatest ? 2 + (hash(employee.id) % 9) : new Date(Date.UTC(y, m, 0)).getUTCDate();
    const createdAt = new Date(Date.UTC(y, m - 1, day, 11, 30, 0)).toISOString();

    reviews.push({
      id: uuid(`review:${employee.id}:${period}`),
      employeeId: employee.id,
      period,
      output: scores[0],
      attendance: scores[1],
      teamwork: scores[2],
      comment,
      createdBy: MANAGER.id,
      createdAt,
    });
  });
});

const demo = {
  generatedAt: new Date().toISOString(),
  manager: MANAGER,
  employees: EMPLOYEES.map(({ path, facts, override, ...rest }) => rest),
  reviews,
};

/* ── write outputs ────────────────────────────────────────────────────────── */

mkdirSync(join(root, "src/data"), { recursive: true });
writeFileSync(join(root, "src/data/demo.json"), `${JSON.stringify(demo, null, 2)}\n`);

const sqlString = (value) => `'${String(value).replace(/'/g, "''")}'`;

const employeeRows = demo.employees
  .map(
    (e) =>
      `  (${sqlString(e.id)}, ${sqlString(e.name)}, ${sqlString(e.email)}, ${sqlString(e.title)}, ${sqlString(
        e.department,
      )}, ${sqlString(e.joinedAt)}, ${sqlString(MANAGER.id)})`,
  )
  .join(",\n");

const reviewRows = reviews
  .map(
    (r) =>
      `  (${sqlString(r.id)}, ${sqlString(r.employeeId)}, ${sqlString(r.period)}, ${r.output}, ${r.attendance}, ${
        r.teamwork
      }, ${sqlString(r.comment)}, ${sqlString(r.createdBy)}, ${sqlString(r.createdAt)})`,
  )
  .join(",\n");

const sql = `-- Generated by scripts/build-seed.mjs — do not edit by hand.
-- Cycle months: ${periodList.join(", ")}

insert into public.employees (id, name, email, title, department, joined_at, manager_id) values
${employeeRows}
on conflict (id) do nothing;

insert into public.reviews (id, employee_id, period, output_quality, attendance, teamwork, comment, created_by, created_at) values
${reviewRows}
on conflict (employee_id, period) do nothing;
`;

mkdirSync(join(root, "supabase"), { recursive: true });
writeFileSync(join(root, "supabase/seed.sql"), sql);

console.log(`employees: ${demo.employees.length}`);
console.log(`reviews:   ${reviews.length} (${periodList.join(", ")})`);
