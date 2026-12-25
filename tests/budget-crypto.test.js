const assert = require("node:assert/strict");
const { test } = require("node:test");
const { webcrypto } = require("node:crypto");

globalThis.crypto = webcrypto;
globalThis.btoa ??= (value) => Buffer.from(value, "binary").toString("base64");
globalThis.atob ??= (value) => Buffer.from(value, "base64").toString("binary");

require("../budget-crypto.js");

test("encrypted budgets round-trip and reject wrong, altered, or cross-profile data", async () => {
  const salt = OFWBudgetCrypto.toBase64(webcrypto.getRandomValues(new Uint8Array(16)));
  const profileId = "test-profile";
  const budget = {
    target: 1200,
    expenses: [{ id: "one", category: "Housing", amount: 450, note: "rent", timestamp: 1 }]
  };
  const { key, sessionKey } = await OFWBudgetCrypto.deriveKey("a unique long test passphrase", salt);
  const encrypted = await OFWBudgetCrypto.encryptBudget(budget, key, profileId);

  assert.deepEqual(await OFWBudgetCrypto.decryptBudget(encrypted, key, profileId), budget);
  assert.equal(JSON.stringify(encrypted).includes("rent"), false);
  assert.deepEqual(
    await OFWBudgetCrypto.decryptBudget(encrypted, await OFWBudgetCrypto.importSessionKey(sessionKey), profileId),
    budget
  );

  const wrongKey = await OFWBudgetCrypto.deriveKey("a different long test passphrase", salt);
  await assert.rejects(OFWBudgetCrypto.decryptBudget(encrypted, wrongKey.key, profileId));
  await assert.rejects(OFWBudgetCrypto.decryptBudget(encrypted, key, "another-profile"));

  const tampered = {
    ...encrypted,
    ciphertext: `${encrypted.ciphertext[0] === "A" ? "B" : "A"}${encrypted.ciphertext.slice(1)}`
  };
  await assert.rejects(OFWBudgetCrypto.decryptBudget(tampered, key, profileId));
});
