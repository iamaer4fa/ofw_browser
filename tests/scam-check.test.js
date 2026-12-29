const assert = require("node:assert/strict");
const { test } = require("node:test");

require("../scam-check.js");

test("detects an authority impersonation asking for funds and personal identity data", () => {
  const message = `Attn: Sir/Madam,

My name is Mr. Kash Patel, Director of the Federal Bureau of Investigation (FBI).
Your unpaid funds are being withheld and will be released by the paying bank.
Please provide your First Name, Middle Name, Last Name, Age, Occupation,
Marital Status, Direct Telephone/Fax Number, and Residential Address.
Reply to kash.patel@1new-project.com`;

  const result = OFWScamCheck.analyze(message);

  assert.equal(result.level, "high");
  assert.ok(result.signals.some((signal) =>
    signal.title === "Authority impersonation with a funds claim and identity request"
  ));
});

test("does not use the authority composite detector for an ordinary personal email", () => {
  const result = OFWScamCheck.analyze(
    "Hi, I am writing to confirm the date for our appointment. Please reply with your preferred time."
  );

  assert.equal(result.level, "low");
  assert.equal(
    result.signals.some((signal) =>
      signal.title === "Authority impersonation with a funds claim and identity request"
    ),
    false
  );
});

test("detects an unsolicited compensation grant payout directing the recipient to Gmail", () => {
  const message = `We are pleased to inform you that you have been identified as a recipient of the Compensation Grant Relief Payout.
For further information regarding your grant relief payout, please contact the manager payout on this below email address.
DEVID ANTE
Email: davidante903@gmail.com`;

  const result = OFWScamCheck.analyze(message);

  assert.equal(result.level, "high");
  assert.ok(result.signals.some((signal) =>
    signal.title === "Unexpected grant or compensation payout claim"
  ));
  assert.ok(result.signals.some((signal) =>
    signal.title === "Payout claim uses a personal email account"
  ));
});

test("detects common brand lookalikes and suspicious URL structure", () => {
  const result = OFWScamCheck.analyze(
    "Please sign in: https://g00gle.top/account/recover"
  );

  assert.equal(result.level, "high");
  assert.ok(result.signals.some((signal) =>
    signal.title === "Link may imitate a well-known brand"
  ));
  assert.ok(result.signals.some((signal) =>
    signal.title === "Link uses a TLD often abused in scams"
  ));
});

test("does not flag a recognized official brand domain as an impersonation", () => {
  const result = OFWScamCheck.analyze("Visit https://accounts.google.com/security");

  assert.equal(result.signals.some((signal) =>
    signal.title === "Link may imitate a well-known brand"
  ), false);
});

test("flags unusually long URLs without treating ordinary links as unsafe", () => {
  const longUrl = `https://example.com/${"a".repeat(230)}`;
  const result = OFWScamCheck.analyze(`Review this link: ${longUrl}`);

  assert.equal(result.level, "medium");
  assert.ok(result.signals.some((signal) =>
    signal.title === "Link has an unusually complex address"
  ));
});

test("detects tourist-visa work and GCash recruitment payments", () => {
  const touristVisa = OFWScamCheck.analyze(
    "The company can hire you on a tourist visa and you can start work next week."
  );
  const gcash = OFWScamCheck.analyze(
    "Pay the recruitment processing fee to our GCash account."
  );

  assert.ok(touristVisa.signals.some((signal) =>
    signal.title === "Tourist or visitor visa offered for work"
  ));
  assert.ok(gcash.signals.some((signal) =>
    signal.title === "Recruitment fee requested through GCash"
  ));
});

test("flags chat-only recruiters, fixers, and missing license details", () => {
  const result = OFWScamCheck.analyze(
    "A recruitment agency uses chat-only contact with our fixer. No license number provided."
  );
  const titles = result.signals.map(({ title }) => title);

  assert.ok(titles.includes("Recruiter directs applicants to chat-only contact"));
  assert.ok(titles.includes("Unofficial fixer mentioned in a recruitment context"));
  assert.ok(titles.includes("Recruiter license number not found in the message"));
});

test("warns about third-country recruitment and work in listed risk locations", () => {
  const result = OFWScamCheck.analyze(
    "A recruiter will move OFWs from UAE to Cambodia for a job."
  );

  assert.ok(result.signals.some((signal) =>
    signal.title === "Third-country recruitment route described"
  ));
  assert.ok(result.signals.some((signal) =>
    signal.title === "Scam-hub location mentioned in a work or recruitment context"
  ));
});

test("warns about listed trafficking-route locations in a job context", () => {
  const result = OFWScamCheck.analyze(
    "The recruiter says the job transfer route passes through Tawi-Tawi and Balabac."
  );
  const routeWarnings = result.signals.filter((signal) =>
    signal.title === "Trafficking-route location mentioned in a work or recruitment context"
  );

  assert.ok(routeWarnings.some((signal) => signal.detail.includes("Tawi-Tawi")));
  assert.ok(routeWarnings.some((signal) => signal.detail.includes("Balabac")));
});

test("does not warn about a listed place when it is unrelated to work", () => {
  const result = OFWScamCheck.analyze(
    "The news report described travel conditions in Cambodia."
  );

  assert.equal(result.signals.some((signal) =>
    signal.title === "Scam-hub location mentioned in a work or recruitment context"
  ), false);
});

test("detects social-media high-salary offers connected to listed scam hubs", () => {
  const result = OFWScamCheck.analyze(
    "A Facebook recruiter offers USD 1,000–1,500 per month for a job in Cambodia."
  );

  assert.ok(result.signals.some((signal) =>
    signal.title === "High-salary social-media offer linked to a scam-hub location"
  ));
});
