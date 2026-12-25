const RESOURCE_THEME_KEY = "ofw_theme_preference";
const RESOURCE_FONT_SIZE_KEY = "ofw_font_size";
const resourceExtensionApi = globalThis.browser ?? globalThis.chrome;

async function applySavedResourcePreferences() {
  const status = document.getElementById("resource-preferences-status");

  if (!resourceExtensionApi?.storage?.local) {
    status.textContent = "Saved display preferences are available in the extension; device defaults are in use here.";
    return;
  }

  try {
    const saved = await resourceExtensionApi.storage.local.get([
      RESOURCE_THEME_KEY,
      RESOURCE_FONT_SIZE_KEY
    ]);
    const theme = ["light", "dark"].includes(saved[RESOURCE_THEME_KEY])
      ? saved[RESOURCE_THEME_KEY]
      : "system";
    const fontSize = ["large", "extra-large"].includes(saved[RESOURCE_FONT_SIZE_KEY])
      ? saved[RESOURCE_FONT_SIZE_KEY]
      : "default";

    if (theme === "system") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = theme;
    }
    document.documentElement.dataset.fontSize = fontSize;
  } catch (error) {
    console.error("Could not load saved display preferences:", error);
    status.textContent = "Saved display preferences could not be loaded; device defaults are in use.";
  }
}

function initializeResourceBackToTop() {
  const button = document.getElementById("resource-back-to-top");
  if (!button) return;

  const updateVisibility = () => {
    button.hidden = window.scrollY <= 120;
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  button.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });
  updateVisibility();
}

void applySavedResourcePreferences();
initializeResourceBackToTop();
