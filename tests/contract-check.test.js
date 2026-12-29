const assert = require("node:assert/strict");
const { test } = require("node:test");

require("../scam-check.js");
require("../contract-check.js");
require("../local-ocr.js");

test("flags contract clauses for passport retention, no weekly rest, fees, and costs", () => {
  const result = OFWContractCheck.analyze(`The employer may retain the worker's passport.
The worker will have no rest day each week.
The employee must pay the placement fee.
The worker is responsible for airfare and accommodation.`);

  const titles = result.signals.map(({ title }) => title);
  assert.equal(result.level, "high");
  assert.ok(titles.includes("Passport retention or surrender clause"));
  assert.ok(titles.includes("No weekly rest day or fewer than one day off per week"));
  assert.ok(titles.includes("Worker may be charged placement or recruitment fees"));
  assert.ok(titles.includes("Worker may have to pay food, housing, or travel costs"));
});

test("compares salary only against a user-provided monthly reference", () => {
  const text = "Basic monthly salary: USD 350 per month. One rest day per week.";
  const belowMinimum = OFWContractCheck.analyze(text, { minimumSalary: "400" });
  const withoutReference = OFWContractCheck.analyze(text);

  assert.ok(belowMinimum.signals.some((signal) =>
    signal.title === "Monthly salary is below the comparison amount you entered"
  ));
  assert.ok(withoutReference.signals.some((signal) =>
    signal.title === "Verify the salary against the current DMW standard"
  ));
});

test("does not flag explicit protective clauses as contract violations", () => {
  const result = OFWContractCheck.analyze(`The employer shall not retain the worker's passport.
No placement fees are required from the worker.
The worker receives one rest day each week.
The employer covers accommodation and airfare.
Airfare is paid by employer.`);

  assert.equal(result.signals.some((signal) =>
    signal.title === "Passport retention or surrender clause" ||
    signal.title === "Worker may be charged placement or recruitment fees" ||
    signal.title === "No weekly rest day or fewer than one day off per week" ||
    signal.title === "Worker may have to pay food, housing, or travel costs"
  ), false);
});

test("masks common personal details before contract analysis", () => {
  const text = "Name: Jane Doe\nAddress: 12 Example Street, Unit 4\nEmail: jane@example.com\nPhone: +1 555 123 4567";
  const masked = OFWContractCheck.maskSensitiveInfo(text);

  assert.equal(masked.includes("Jane Doe"), false);
  assert.equal(masked.includes("Example Street"), false);
  assert.equal(masked.includes("Unit 4"), false);
  assert.equal(masked.includes("jane@example.com"), false);
  assert.ok(masked.includes("example.com"));
  assert.equal(masked.includes("555 123 4567"), false);
});

test("keeps a masked email provider domain for local recruitment scam matching", () => {
  const text = "Compensation grant payout. Email: davidante903@gmail.com";
  const masked = OFWContractCheck.maskSensitiveInfo(text);
  const result = OFWScamCheck.analyze(masked);

  assert.equal(masked.includes("davidante903@gmail.com"), false);
  assert.ok(result.signals.some((signal) =>
    signal.title === "Payout claim uses a personal email account"
  ));
});

test("does not mistake salary ranges for phone numbers while masking contacts", () => {
  const masked = OFWContractCheck.maskSensitiveInfo(
    "Monthly salary USD 1,000–1,500 per month; call +1 555 123 4567."
  );

  assert.ok(masked.includes("1,000–1,500 per month"));
  assert.equal(masked.includes("555 123 4567"), false);
});

test("local OCR accepts images and rejects non-images and oversized files", () => {
  assert.doesNotThrow(() => OFWOCR.validateImageFile({ type: "image/png", size: 1024 }));
  assert.throws(() => OFWOCR.validateImageFile({ type: "text/plain", size: 1024 }), /image file/);
  assert.throws(() => OFWOCR.validateImageFile({ type: "image/png", size: 13 * 1024 * 1024 }), /12 MB/);
});

test("local OCR requires the WebAssembly CSP permission", () => {
  assert.doesNotThrow(() =>
    OFWOCR.validateWasmCsp("script-src 'self' 'wasm-unsafe-eval'; object-src 'self';")
  );
  assert.throws(
    () => OFWOCR.validateWasmCsp("script-src 'self'; object-src 'self';"),
    /Reload the extension from its updated folder/
  );
});

test("local OCR verifies WebAssembly can compile before starting the worker", async () => {
  await assert.doesNotReject(() => OFWOCR.verifyWasmAllowed());
});
