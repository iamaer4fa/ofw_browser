(() => {
  const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
  const extensionApi = globalThis.browser ?? globalThis.chrome;

  function validateImageFile(file) {
    if (!file || typeof file.type !== "string" || !file.type.startsWith("image/")) {
      throw new Error("Choose an image file such as PNG, JPEG, or WebP.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Choose an image up to 12 MB for local OCR.");
    }
  }

  function extensionUrl(path) {
    if (!extensionApi?.runtime?.getURL) {
      throw new Error("The local OCR files are not available in this browser context.");
    }
    return extensionApi.runtime.getURL(path);
  }

  function validateWasmCsp(policy) {
    if (typeof policy === "string" &&
        !/(?:^|;)\s*script-src\b[^;]*'wasm-unsafe-eval'/.test(policy)) {
      throw new Error(
        "Local OCR requires WebAssembly in the extension's content security policy. Reload the extension from its updated folder and try again."
      );
    }
  }

  async function verifyWasmAllowed() {
    if (typeof globalThis.WebAssembly?.compile !== "function") {
      throw new Error("This browser does not support WebAssembly required by local OCR.");
    }
    try {
      await globalThis.WebAssembly.compile(new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00
      ]));
    } catch (error) {
      throw new Error(
        "The browser blocked WebAssembly required by local OCR. Reload the extension from its updated folder and retry from an extension page.",
        { cause: error }
      );
    }
  }

  async function extractText(file, onProgress = () => {}) {
    validateImageFile(file);
    if (!globalThis.Tesseract?.createWorker) {
      throw new Error("The bundled local OCR engine did not load.");
    }

    const manifest = extensionApi?.runtime?.getManifest?.();
    const policy = typeof manifest?.content_security_policy === "string"
      ? manifest.content_security_policy
      : manifest?.content_security_policy?.extension_pages;
    validateWasmCsp(policy);
    await verifyWasmAllowed();

    const worker = await globalThis.Tesseract.createWorker("eng", 1, {
      workerPath: extensionUrl("vendor/tesseract/worker.min.js"),
      corePath: extensionUrl("vendor/tesseract/core"),
      langPath: extensionUrl("vendor/tesseract/lang"),
      cacheMethod: "none",
      gzip: false,
      workerBlobURL: false,
      logger: ({ status, progress }) => onProgress({ status, progress })
    });
    try {
      const { data } = await worker.recognize(file, {}, { text: true });
      return String(data.text ?? "").slice(0, 50000);
    } finally {
      await worker.terminate();
    }
  }

  globalThis.OFWOCR = {
    extractText,
    validateWasmCsp,
    validateImageFile,
    verifyWasmAllowed
  };
})();
