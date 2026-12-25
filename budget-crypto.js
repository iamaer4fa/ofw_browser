(() => {
  const ITERATIONS = 600_000;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  function ensureCryptoSupport() {
    if (!globalThis.crypto?.subtle) {
      throw new Error("This browser does not support local budget encryption.");
    }
  }

  function toBase64(bytes) {
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }

  function fromBase64(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  async function importAesKey(rawKey) {
    return globalThis.crypto.subtle.importKey(
      "raw",
      rawKey,
      { name: "AES-GCM" },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function deriveKey(passphrase, salt) {
    ensureCryptoSupport();
    const saltBytes = typeof salt === "string" ? fromBase64(salt) : salt;
    const passwordBytes = encoder.encode(passphrase);
    let material;
    try {
      material = await globalThis.crypto.subtle.importKey(
        "raw",
        passwordBytes,
        "PBKDF2",
        false,
        ["deriveBits"]
      );
    } finally {
      passwordBytes.fill(0);
    }
    const rawKey = new Uint8Array(await globalThis.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations: ITERATIONS,
        hash: "SHA-256"
      },
      material,
      256
    ));
    const sessionKey = toBase64(rawKey);
    try {
      return { key: await importAesKey(rawKey), sessionKey };
    } finally {
      rawKey.fill(0);
    }
  }

  async function importSessionKey(sessionKey) {
    ensureCryptoSupport();
    const rawKey = fromBase64(sessionKey);
    if (rawKey.length !== 32) throw new Error("The local unlock key is invalid.");
    try {
      return await importAesKey(rawKey);
    } finally {
      rawKey.fill(0);
    }
  }

  function getAdditionalData(profileId) {
    return encoder.encode(`ofw-budget-v1:${profileId}`);
  }

  async function encryptBudget(value, key, profileId) {
    ensureCryptoSupport();
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const plaintext = encoder.encode(JSON.stringify(value));
    try {
      const ciphertext = await globalThis.crypto.subtle.encrypt(
        {
          name: "AES-GCM",
          iv,
          additionalData: getAdditionalData(profileId),
          tagLength: 128
        },
        key,
        plaintext
      );
      return {
        version: 1,
        iv: toBase64(iv),
        ciphertext: toBase64(new Uint8Array(ciphertext))
      };
    } finally {
      plaintext.fill(0);
    }
  }

  async function decryptBudget(record, key, profileId) {
    ensureCryptoSupport();
    if (!record || record.version !== 1 || typeof record.iv !== "string" || typeof record.ciphertext !== "string") {
      throw new Error("The encrypted budget record is invalid.");
    }
    try {
      const plaintext = new Uint8Array(await globalThis.crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: fromBase64(record.iv),
          additionalData: getAdditionalData(profileId),
          tagLength: 128
        },
        key,
        fromBase64(record.ciphertext)
      ));
      try {
        return JSON.parse(decoder.decode(plaintext));
      } finally {
        plaintext.fill(0);
      }
    } catch {
      throw new Error("Could not decrypt this budget. Check the passphrase or stored data.");
    }
  }

  globalThis.OFWBudgetCrypto = {
    deriveKey,
    decryptBudget,
    encryptBudget,
    importSessionKey,
    toBase64
  };
})();
