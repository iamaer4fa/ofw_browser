const scanButton = document.getElementById("scan-page");
const pageStatus = document.getElementById("page-status");
const pageResults = document.getElementById("page-results");
const disclaimerAgreement = document.getElementById("disclaimer-agreement");
const ocrImageInput = document.getElementById("ocr-image");
const ocrImageButton = document.getElementById("ocr-image-button");
const ocrStatus = document.getElementById("ocr-status");
const ocrResults = document.getElementById("ocr-results");
const extensionApi = globalThis.browser ?? globalThis.chrome;
const DESTINATION_KEY = "ofw_destination_country";
const THEME_KEY = "ofw_theme_preference";
const FONT_SIZE_KEY = "ofw_font_size";

async function initializeDisplayPreferences() {
  try {
    const saved = await extensionApi.storage.local.get([THEME_KEY, FONT_SIZE_KEY]);
    const theme = saved[THEME_KEY];
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    }
    const fontSize = saved[FONT_SIZE_KEY];
    if (fontSize === "large" || fontSize === "extra-large") {
      document.documentElement.dataset.fontSize = fontSize;
    }
  } catch (error) {
    console.error("Could not load display preferences:", error);
    pageStatus.textContent = "Could not load saved display preferences. You can change them in OFW Home.";
  }
}

disclaimerAgreement.addEventListener("change", () => {
  scanButton.disabled = !disclaimerAgreement.checked;
  ocrImageButton.disabled = !disclaimerAgreement.checked || !ocrImageInput.files?.length;
});

ocrImageInput.addEventListener("change", () => {
  ocrImageButton.disabled = !disclaimerAgreement.checked || !ocrImageInput.files?.length;
});

scanButton.addEventListener("click", async () => {
  if (!disclaimerAgreement.checked) {
    pageStatus.textContent = "Read and agree to the disclaimer before scanning.";
    return;
  }
  scanButton.disabled = true;
  pageResults.replaceChildren();
  pageStatus.textContent = "Checking this page on your device…";

  try {
    let savedDestination;
    let usedTimeZoneFallback = false;
    try {
      const saved = await extensionApi.storage.local.get(DESTINATION_KEY);
      savedDestination = saved[DESTINATION_KEY];
    } catch (error) {
      console.error("Could not load the saved work destination:", error);
      usedTimeZoneFallback = true;
    }
    const destinationId = OFWScamCheck.resolveDestinationId(
      savedDestination,
      Intl.DateTimeFormat().resolvedOptions().timeZone
    );
    const allowedLanguages = OFWScamCheck.getAllowedLanguages(destinationId);
    const [tab] = await extensionApi.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error("The active page is not available to scan.");
    const [page] = await extensionApi.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => ({
        text: document.body?.innerText?.slice(0, 50000) ?? "",
        declaredLanguage: document.documentElement.lang ?? "",
        links: Array.from(document.querySelectorAll("a[href]"))
          .slice(0, 40)
          .map((link) => link.href)
      })
    });
    if (!page?.result) throw new Error("This page did not provide readable text.");
    const result = OFWScamCheck.analyze(page.result.text, page.result.links, {
      declaredLanguage: page.result.declaredLanguage,
      allowedLanguages
    });
    OFWScamCheck.render(pageResults, result);
    pageStatus.textContent = `${usedTimeZoneFallback ? "Saved destination unavailable; used your device time zone. " : ""}Page check complete. Language checks are approximate; nothing was uploaded or saved.`;
  } catch (error) {
    console.error("Could not scan the current page:", error);
    pageStatus.textContent = error instanceof Error
      ? `${error.message} Some browser pages cannot be scanned.`
      : "Could not scan this page. Some browser pages cannot be scanned.";
  } finally {
    scanButton.disabled = !disclaimerAgreement.checked;
  }
});

ocrImageButton.addEventListener("click", async () => {
  if (!disclaimerAgreement.checked) {
    ocrStatus.textContent = "Read and agree to the disclaimer before checking an image.";
    return;
  }
  const image = ocrImageInput.files?.[0];
  if (!image) {
    ocrStatus.textContent = "Choose a screenshot or image first.";
    return;
  }
  ocrImageButton.disabled = true;
  ocrResults.replaceChildren();
  try {
    OFWOCR.validateImageFile(image);
    ocrStatus.textContent = "Starting bundled English OCR locally. The image is not uploaded or saved.";
    const text = await OFWOCR.extractText(image, ({ status, progress }) => {
      const percent = Number.isFinite(progress) ? ` ${Math.round(progress * 100)}%` : "";
      ocrStatus.textContent = `Local OCR: ${status ?? "processing image"}${percent}. The image is not uploaded or saved.`;
    });
    if (!text.trim()) {
      ocrStatus.textContent = "No readable English text was found. Try a clearer, higher-resolution image.";
      return;
    }
    const maskedText = OFWContractCheck.maskSensitiveInfo(text);
    OFWScamCheck.render(ocrResults, OFWScamCheck.analyze(maskedText));
    ocrStatus.textContent = "Image text checked locally after masking common personal details. Nothing was uploaded or saved.";
  } catch (error) {
    console.error("Could not run local screenshot OCR:", error);
    ocrStatus.textContent = error instanceof Error
      ? `${error.message} No image was uploaded or saved.`
      : "Local OCR failed. No image was uploaded or saved.";
  } finally {
    ocrImageInput.value = "";
    ocrImageButton.disabled = !disclaimerAgreement.checked || !ocrImageInput.files?.length;
  }
});

void initializeDisplayPreferences();
