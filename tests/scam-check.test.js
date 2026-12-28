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
