const CURRENCIES = [
  { code: "PHP", label: "Philippine Peso", symbol: "₱" },
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "SAR", label: "Saudi Riyal", symbol: "﷼" },
  { code: "AED", label: "UAE Dirham", symbol: "د.إ" },
  { code: "QAR", label: "Qatari Riyal", symbol: "ر.ق" },
  { code: "KWD", label: "Kuwaiti Dinar", symbol: "د.ك" },
  { code: "BHD", label: "Bahraini Dinar", symbol: "د.ب" },
  { code: "OMR", label: "Omani Rial", symbol: "ر.ع." },
  { code: "SGD", label: "Singapore Dollar", symbol: "S$" },
  { code: "HKD", label: "Hong Kong Dollar", symbol: "HK$" },
  { code: "TWD", label: "New Taiwan Dollar", symbol: "NT$" },
  { code: "JPY", label: "Japanese Yen", symbol: "¥" },
  { code: "KRW", label: "South Korean Won", symbol: "₩" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$" },
  { code: "AUD", label: "Australian Dollar", symbol: "A$" },
  { code: "NZD", label: "New Zealand Dollar", symbol: "NZ$" }
];

const CACHE_KEY = "ofw_fx_cache";
const DESTINATION_KEY = "ofw_destination_country";
const LEGACY_BUDGET_KEY = "ofw_monthly_budget";
const BUDGET_PROFILES_KEY = "ofw_budget_profiles";
const BUDGET_SESSION_KEY = "ofw_budget_unlocked_session";
const BUDGET_RECORD_PREFIX = "ofw_budget_encrypted_";
const THEME_KEY = "ofw_theme_preference";
const FONT_SIZE_KEY = "ofw_font_size";
const POPULAR_CURRENCIES = new Set(["USD", "SAR", "AED", "EUR", "GBP"]);
const extensionApi = globalThis.browser ?? globalThis.chrome;
const CACHE_TTL_MS = 30 * 60 * 1000;
const DESTINATIONS = [
  { id: "philippines", country: "Philippines", city: "Manila", timeZone: "Asia/Manila", currency: "PHP" },
  { id: "saudi-arabia", country: "Saudi Arabia", city: "Riyadh", timeZone: "Asia/Riyadh", currency: "SAR", laborAgency: "Saudi Ministry of Human Resources and Social Development", laborUrl: "https://www.hrsd.gov.sa/en" },
  { id: "uae", country: "United Arab Emirates", city: "Dubai", timeZone: "Asia/Dubai", currency: "AED", laborAgency: "UAE Ministry of Human Resources and Emiratisation", laborUrl: "https://www.mohre.gov.ae/en/" },
  { id: "qatar", country: "Qatar", city: "Doha", timeZone: "Asia/Qatar", currency: "QAR", laborAgency: "Qatar Ministry of Labour", laborUrl: "https://www.mol.gov.qa/" },
  { id: "kuwait", country: "Kuwait", city: "Kuwait City", timeZone: "Asia/Kuwait", currency: "KWD", laborAgency: "Kuwait Public Authority for Manpower", laborUrl: "https://www.manpower.gov.kw/" },
  { id: "bahrain", country: "Bahrain", city: "Manama", timeZone: "Asia/Bahrain", currency: "BHD", laborAgency: "Bahrain Ministry of Labour", laborUrl: "https://www.mol.gov.bh/" },
  { id: "oman", country: "Oman", city: "Muscat", timeZone: "Asia/Muscat", currency: "OMR", laborAgency: "Oman Ministry of Labour", laborUrl: "https://www.mol.gov.om/" },
  { id: "singapore", country: "Singapore", city: "Singapore", timeZone: "Asia/Singapore", currency: "SGD", laborAgency: "Singapore Ministry of Manpower", laborUrl: "https://www.mom.gov.sg/" },
  { id: "hong-kong", country: "Hong Kong", city: "Hong Kong", timeZone: "Asia/Hong_Kong", currency: "HKD", laborAgency: "Hong Kong Labour Department", laborUrl: "https://www.labour.gov.hk/eng/" },
  { id: "taiwan", country: "Taiwan", city: "Taipei", timeZone: "Asia/Taipei", currency: "TWD", laborAgency: "Taiwan Ministry of Labor", laborUrl: "https://english.mol.gov.tw/" },
  { id: "japan", country: "Japan", city: "Tokyo", timeZone: "Asia/Tokyo", currency: "JPY", laborAgency: "Japan Ministry of Health, Labour and Welfare", laborUrl: "https://www.mhlw.go.jp/" },
  { id: "south-korea", country: "South Korea", city: "Seoul", timeZone: "Asia/Seoul", currency: "KRW", laborAgency: "South Korea Ministry of Employment and Labor", laborUrl: "https://www.moel.go.kr/english/" },
  { id: "united-kingdom", country: "United Kingdom", city: "London", timeZone: "Europe/London", currency: "GBP", laborAgency: "UK employment guidance", laborUrl: "https://www.gov.uk/browse/working" },
  { id: "italy", country: "Italy", city: "Rome", timeZone: "Europe/Rome", currency: "EUR", laborAgency: "Italy Ministry of Labour and Social Policies", laborUrl: "https://www.lavoro.gov.it/" },
  { id: "germany", country: "Germany", city: "Berlin", timeZone: "Europe/Berlin", currency: "EUR", laborAgency: "Germany Federal Ministry of Labour and Social Affairs", laborUrl: "https://www.bmas.de/EN/Home/home.html" },
  { id: "united-states-east", country: "United States", city: "New York", timeZone: "America/New_York", currency: "USD", laborAgency: "US Department of Labor", laborUrl: "https://www.dol.gov/" },
  { id: "united-states-west", country: "United States", city: "Los Angeles", timeZone: "America/Los_Angeles", currency: "USD", laborAgency: "US Department of Labor", laborUrl: "https://www.dol.gov/" },
  { id: "canada", country: "Canada", city: "Toronto", timeZone: "America/Toronto", currency: "CAD", laborAgency: "Canada workplace and employment services", laborUrl: "https://www.canada.ca/en/services/jobs/workplace.html" },
  { id: "australia", country: "Australia", city: "Sydney", timeZone: "Australia/Sydney", currency: "AUD", laborAgency: "Australian Fair Work Ombudsman", laborUrl: "https://www.fairwork.gov.au/" },
  { id: "new-zealand", country: "New Zealand", city: "Auckland", timeZone: "Pacific/Auckland", currency: "NZD", laborAgency: "New Zealand Employment services", laborUrl: "https://www.employment.govt.nz/" }
];

let currentRates = null;
let budgetState = { target: null, expenses: [] };
let budgetProfileStore = { version: 1, profiles: [], legacyOwnerId: null };
let activeBudgetProfile = null;
let budgetEncryptionKey = null;
let budgetRegistrationMode = false;
let fxFilterAnnouncementTimeout;

function applyThemePreference(preference) {
  const theme = ["light", "dark"].includes(preference) ? preference : "system";
  if (theme === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = theme;
  }
}

function initializeDisplaySettingsDismissal() {
  const settings = document.querySelector(".display-settings");
  const summary = settings.querySelector("summary");

  document.addEventListener("click", (event) => {
    if (settings.open && !settings.contains(event.target)) {
      settings.open = false;
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && settings.open) {
      settings.open = false;
      summary.focus();
    }
  });
}

async function initializeDisplayPreferences() {
  const themeSelect = document.getElementById("theme-select");
  const fontSizeSelect = document.getElementById("font-size-select");
  const status = document.getElementById("display-status");

  try {
    const saved = await extensionApi.storage.local.get([THEME_KEY, FONT_SIZE_KEY]);
    themeSelect.value = ["system", "light", "dark"].includes(saved[THEME_KEY])
      ? saved[THEME_KEY]
      : "system";
    fontSizeSelect.value = ["default", "large", "extra-large"].includes(saved[FONT_SIZE_KEY])
      ? saved[FONT_SIZE_KEY]
      : "default";
  } catch (error) {
    console.error("Could not load display preferences:", error);
    status.textContent = "Could not load saved display preferences; using device defaults.";
  }

  applyThemePreference(themeSelect.value);
  document.documentElement.dataset.fontSize = fontSizeSelect.value;

  themeSelect.addEventListener("change", async () => {
    applyThemePreference(themeSelect.value);
    try {
      await extensionApi.storage.local.set({ [THEME_KEY]: themeSelect.value });
      status.textContent = "Theme preference saved on this device.";
    } catch (error) {
      console.error("Could not save theme preference:", error);
      status.textContent = "Theme changed for this tab but could not be saved.";
    }
  });

  fontSizeSelect.addEventListener("change", async () => {
    document.documentElement.dataset.fontSize = fontSizeSelect.value;
    try {
      await extensionApi.storage.local.set({ [FONT_SIZE_KEY]: fontSizeSelect.value });
      status.textContent = "Text size preference saved on this device.";
    } catch (error) {
      console.error("Could not save text size preference:", error);
      status.textContent = "Text size changed for this tab but could not be saved.";
    }
  });
}

function getTimeOptions(timeZone) {
  return {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true
  };
}

function getDateOptions(timeZone) {
  return {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  };
}

function getTimeZoneOffsetMinutes(timeZone, date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const localTimeAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute)
  );
  return Math.round((localTimeAsUtc - date.getTime()) / 60_000);
}

function getSelectedTimeZone() {
  const destination = getSelectedDestination();
  return destination?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function getSelectedDestination() {
  const select = document.getElementById("timezone-select");
  const selectedId = select.value;
  if (selectedId === "auto") {
    const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return DESTINATIONS.find(({ timeZone }) => timeZone === deviceTimeZone) ?? null;
  }
  return DESTINATIONS.find(({ id }) => id === selectedId) ?? null;
}

function setCurrencyForDestination(destination) {
  if (!destination?.currency) return;
  const currencySelect = document.getElementById("remit-currency");
  if ([...currencySelect.options].some(({ value }) => value === destination.currency)) {
    currencySelect.value = destination.currency;
    updateRemittanceEstimate();
    updateQuoteCurrencyLabels();
  }
}

function renderDestinationServices(destination, autoSelected) {
  const title = document.getElementById("destination-services-title");
  const note = document.getElementById("destination-services-note");
  const grid = document.getElementById("destination-services-grid");
  grid.replaceChildren();

  if (destination) {
    title.textContent = `Support for OFWs in ${destination.country}`;
    note.textContent = destination.laborAgency
      ? `Official ${destination.country} work information and Philippine support links. Check requirements with the relevant agency.`
      : "Official Philippine OFW support links. Choose your overseas work destination above for local labor information.";

    if (destination.laborAgency && destination.laborUrl) {
      const localLaborLink = document.createElement("a");
      localLaborLink.className = "destination-service-link";
      localLaborLink.href = destination.laborUrl;
      localLaborLink.target = "_blank";
      localLaborLink.rel = "noopener noreferrer";
      const laborTitle = document.createElement("strong");
      laborTitle.textContent = destination.laborAgency;
      const laborDescription = document.createElement("span");
      laborDescription.textContent = `Worker rights & labor services · ${destination.city}`;
      localLaborLink.append(laborTitle, laborDescription);
      grid.appendChild(localLaborLink);
    }
  } else if (autoSelected) {
    title.textContent = "Support for OFWs abroad";
    note.textContent = "We couldn't identify a supported country from your device time zone. Choose your work destination above, or use these Philippine support links.";
  } else {
    title.textContent = "Support for your destination";
    note.textContent = "Country-specific links are not available for this destination yet. Use these Philippine support links to find assistance.";
  }

  [
    {
      title: "PH Embassy & Consulate Directory",
      description: "Find Philippine consular help near you",
      url: "https://dfa.gov.ph/about/directory"
    },
    {
      title: "Department of Migrant Workers",
      description: "OFW services and advisories",
      url: "https://dmw.gov.ph/"
    },
    {
      title: "OWWA",
      description: "Member welfare and support",
      url: "https://owwa.gov.ph/"
    }
  ].forEach(({ title: linkTitle, description, url }) => {
    const link = document.createElement("a");
    link.className = "destination-service-link";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const heading = document.createElement("strong");
    heading.textContent = linkTitle;
    const detail = document.createElement("span");
    detail.textContent = description;
    link.append(heading, detail);
    grid.appendChild(link);
  });
}

function formatTimeDifference(minutes) {
  if (minutes === 0) return "Same time as Manila";
  const direction = minutes > 0 ? "ahead" : "behind";
  const absoluteMinutes = Math.abs(minutes);
  const hours = Math.floor(absoluteMinutes / 60);
  const remainingMinutes = absoluteMinutes % 60;
  const parts = [];
  if (hours) parts.push(`${hours}h`);
  if (remainingMinutes) parts.push(`${remainingMinutes}m`);
  return `Manila is ${parts.join(" ")} ${direction}`;
}

function updateClocks() {
  const now = new Date();
  const localTz = getSelectedTimeZone();
  const destination = getSelectedDestination();
  const sameTimeZone = localTz === "Asia/Manila";
  const autoSelected = document.getElementById("timezone-select").value === "auto";
  const selected = document.getElementById("timezone-select").selectedOptions[0];
  const localTzLabel = autoSelected
    ? destination
      ? `Likely · ${destination.country}`
      : `Device time · ${localTz.replace(/_/g, " ")}`
    : selected?.textContent ?? localTz.replace(/_/g, " ");

  document.getElementById("work-clock").hidden = sameTimeZone;
  document.getElementById("same-zone-badge").hidden = !sameTimeZone;
  document.querySelector(".clock-grid").classList.toggle("is-same-zone", sameTimeZone);

  const phTime = document.getElementById("ph-time");
  phTime.dateTime = now.toLocaleTimeString("en-GB", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  phTime.textContent = now.toLocaleTimeString("en-PH", getTimeOptions("Asia/Manila"));
  document.getElementById("ph-date").textContent = now.toLocaleDateString("en-PH", getDateOptions("Asia/Manila"));

  const localTime = document.getElementById("local-time");
  localTime.dateTime = now.toLocaleTimeString("en-GB", {
    timeZone: localTz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  localTime.textContent = now.toLocaleTimeString("en-US", getTimeOptions(localTz));
  document.getElementById("local-date").textContent = now.toLocaleDateString("en-US", getDateOptions(localTz));
  document.getElementById("local-tz-label").textContent = localTzLabel;

  const phHour = Number(new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    hour12: false
  }).format(now));
  const phStatus = document.getElementById("ph-status");
  if (phHour >= 7 && phHour < 22) {
    phStatus.textContent = "Good time to call home";
    phStatus.classList.remove("sleeping");
  } else {
    phStatus.textContent = "Quiet hours in the Philippines";
    phStatus.classList.add("sleeping");
  }

  const offsetDifference = getTimeZoneOffsetMinutes("Asia/Manila", now) -
    getTimeZoneOffsetMinutes(localTz, now);
  document.getElementById("time-diff").textContent = formatTimeDifference(offsetDifference);
}

function hasUsableRates(rates) {
  return rates && CURRENCIES.some(({ code }) => Number.isFinite(rates[code]) && rates[code] > 0);
}

function renderRates(phpRates, timestamp, isOfflineFallback = false) {
  const grid = document.getElementById("fx-grid");
  const status = document.getElementById("fx-status");
  grid.replaceChildren();
  currentRates = phpRates;

  CURRENCIES
    .filter(({ code }) => code !== "PHP")
    .sort((first, second) => Number(POPULAR_CURRENCIES.has(second.code)) - Number(POPULAR_CURRENCIES.has(first.code)))
    .forEach(({ code, label }) => {
      const rateInCurrencyPerPhp = phpRates[code];
      if (!Number.isFinite(rateInCurrencyPerPhp) || rateInCurrencyPerPhp <= 0) return;

      const phpValue = 1 / rateInCurrencyPerPhp;
      const row = document.createElement("tr");
      row.dataset.search = `${code} ${label}`.toLocaleLowerCase();
      const currencyCell = document.createElement("th");
      currencyCell.scope = "row";
      const currencyDetails = document.createElement("div");
      currencyDetails.className = "fx-currency";
      const pair = document.createElement("span");
      pair.className = "fx-pair";
      pair.textContent = `${code} → PHP`;
      const description = document.createElement("span");
      description.className = "fx-currency-name";
      description.textContent = label;
      currencyDetails.append(pair, description);
      if (POPULAR_CURRENCIES.has(code)) {
        const popular = document.createElement("span");
        popular.className = "fx-popular";
        popular.textContent = "Popular";
        currencyDetails.appendChild(popular);
      }
      currencyCell.appendChild(currencyDetails);
      const rateCell = document.createElement("td");
      const rate = document.createElement("strong");
      rate.className = "fx-rate";
      rate.textContent = `₱${phpValue.toFixed(2)}`;
      const exactRate = document.createElement("span");
      exactRate.className = "visually-hidden";
      exactRate.textContent = `1 ${label} is approximately ${phpValue.toFixed(4)} Philippine pesos`;
      rateCell.append(rate, exactRate);
      row.append(currencyCell, rateCell);
      grid.appendChild(row);
    });

  filterRates(false);
  const updated = new Date(timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  status.textContent = isOfflineFallback ? `Saved rates · ${updated}` : `Updated ${updated}`;
  updateRemittanceEstimate();
}

function filterRates(announce = true) {
  const query = document.getElementById("fx-filter").value.trim().toLocaleLowerCase();
  const rows = [...document.getElementById("fx-grid").rows];
  const visibleCount = rows.filter((row) => {
    const matches = row.dataset.search.includes(query);
    row.hidden = !matches;
    return matches;
  }).length;
  const status = document.getElementById("fx-filter-status");

  clearTimeout(fxFilterAnnouncementTimeout);
  if (!announce || !query) {
    status.textContent = "";
    return;
  }

  fxFilterAnnouncementTimeout = setTimeout(() => {
    status.textContent = visibleCount
      ? `${visibleCount} ${visibleCount === 1 ? "currency" : "currencies"} found.`
      : `No currencies match ${query}.`;
  }, 250);
}

async function fetchRates(force = false) {
  const status = document.getElementById("fx-status");
  const refreshButton = document.getElementById("fx-refresh");
  refreshButton.disabled = true;
  status.textContent = "Refreshing...";
  try {
    const cached = await extensionApi.storage.local.get(CACHE_KEY);
    const savedRates = cached[CACHE_KEY];
    if (
      !force &&
      savedRates &&
      hasUsableRates(savedRates.rates) &&
      Date.now() - savedRates.timestamp < CACHE_TTL_MS
    ) {
      renderRates(savedRates.rates, savedRates.timestamp);
      return;
    }

    const response = await fetch("https://open.er-api.com/v6/latest/PHP");
    if (!response.ok) throw new Error(`Exchange-rate service responded with ${response.status}`);
    const data = await response.json();
    if (data.result !== "success" || !hasUsableRates(data.rates)) {
      throw new Error("Exchange-rate service returned invalid data");
    }

    const payload = { rates: data.rates, timestamp: Date.now() };
    await extensionApi.storage.local.set({ [CACHE_KEY]: payload });
    renderRates(payload.rates, payload.timestamp);
  } catch (error) {
    console.error("Could not refresh exchange rates:", error);
    try {
      const cached = await extensionApi.storage.local.get(CACHE_KEY);
      const savedRates = cached[CACHE_KEY];
      if (savedRates && hasUsableRates(savedRates.rates)) {
        renderRates(savedRates.rates, savedRates.timestamp, true);
        status.textContent = "Could not refresh · showing saved rates";
      } else {
        status.textContent = "Rates unavailable · check your connection";
        currentRates = null;
        updateRemittanceEstimate();
      }
    } catch (storageError) {
      console.error("Could not read saved exchange rates:", storageError);
      status.textContent = "Could not load exchange rates";
      currentRates = null;
      updateRemittanceEstimate();
    }
  } finally {
    refreshButton.disabled = false;
  }
}

function updateRemittanceEstimate() {
  updateQuoteComparisonEstimates();
  const amountInput = document.getElementById("remit-amount");
  const currencySelect = document.getElementById("remit-currency");
  const result = document.getElementById("remit-result");
  const rawAmount = amountInput.value.trim();

  if (!rawAmount) {
    result.textContent = "Enter an amount to see an estimate";
    return;
  }

  const amount = Number(rawAmount);
  const rate = currentRates?.[currencySelect.value];
  if (!Number.isFinite(amount) || amount < 0) {
    result.textContent = "Enter a valid amount";
    return;
  }
  if (!Number.isFinite(rate) || rate <= 0) {
    result.textContent = "Estimate unavailable until rates load";
    return;
  }

  const pesoEstimate = amount / rate;
  if (!Number.isFinite(pesoEstimate)) {
    result.textContent = "Amount is too large to estimate";
    return;
  }
  const currency = CURRENCIES.find(({ code }) => code === currencySelect.value);
  const amountText = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(amount);
  const pesoText = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP"
  }).format(pesoEstimate);
  result.textContent = `${amountText} ${currency.code} ≈ ${pesoText}`;
}

function updateQuoteComparisonEstimates() {
  const rawSendAmount = document.getElementById("remit-amount").value.trim();
  const sendAmount = Number(rawSendAmount);
  const currency = document.getElementById("remit-currency").value;
  const rate = currentRates?.[currency];
  const hasValidSendAmount = Boolean(rawSendAmount) &&
    Number.isFinite(sendAmount) &&
    sendAmount >= 0;
  const hasUsableRate = Number.isFinite(rate) && rate > 0;
  const pesoEquivalent = hasValidSendAmount && hasUsableRate ? sendAmount / rate : null;
  const hasPesoEquivalent = Number.isFinite(pesoEquivalent);

  document.querySelectorAll("[data-quote-row]").forEach((row) => {
    const equivalentOutput = row.querySelector("[data-quote-equivalent]");
    const differenceOutput = row.querySelector("[data-quote-difference]");
    const rawReceived = row.querySelector("[data-quote-received]").value.trim();

    if (!rawSendAmount) {
      equivalentOutput.textContent = "Add send amount";
      differenceOutput.textContent = "Add send amount";
      return;
    }
    if (!hasValidSendAmount) {
      equivalentOutput.textContent = "Enter valid send amount";
      differenceOutput.textContent = "Enter valid send amount";
      return;
    }
    if (!hasUsableRate) {
      equivalentOutput.textContent = "Rates unavailable";
      differenceOutput.textContent = "Rates unavailable";
      return;
    }
    if (!hasPesoEquivalent) {
      equivalentOutput.textContent = "Unavailable";
      differenceOutput.textContent = "Unavailable";
      return;
    }

    equivalentOutput.textContent = formatPesos(pesoEquivalent);
    if (!rawReceived) {
      differenceOutput.textContent = "Enter recipient PHP";
      return;
    }

    const received = Number(rawReceived);
    if (!Number.isFinite(received) || received < 0) {
      differenceOutput.textContent = "Enter valid PHP amount";
      return;
    }

    const difference = Math.round((received - pesoEquivalent) * 100) / 100;
    if (!Number.isFinite(difference)) {
      differenceOutput.textContent = "Unavailable";
    } else if (difference === 0) {
      differenceOutput.textContent = `${formatPesos(0)} (at estimate)`;
    } else {
      const direction = difference > 0 ? "above" : "below";
      const sign = difference > 0 ? "+" : "−";
      differenceOutput.textContent = `${sign}${formatPesos(Math.abs(difference))} ${direction} estimate`;
    }
  });
}

function populateSelect(select, options, selectedValue) {
  select.replaceChildren();
  options.forEach(({ value, label, code }) => {
    const option = document.createElement("option");
    option.value = value ?? code;
    option.textContent = label ?? code;
    select.appendChild(option);
  });
  if (selectedValue) select.value = selectedValue;
}

async function initializeTimezone() {
  const timezoneSelect = document.getElementById("timezone-select");
  const timezoneStatus = document.getElementById("timezone-status");
  const options = [
    { value: "auto", label: "Auto-detect from device time zone" },
    ...DESTINATIONS.map(({ id, country, city }) => ({
      value: id,
      label: `${country} · ${city}`
    })),
    { value: "other", label: "Other / not listed" }
  ];
  populateSelect(timezoneSelect, options, "auto");
  try {
    const saved = await extensionApi.storage.local.get(DESTINATION_KEY);
    const savedDestination = saved[DESTINATION_KEY] ?? "auto";
    timezoneSelect.value = options.some(({ value }) => value === savedDestination) ? savedDestination : "auto";
  } catch (error) {
    console.error("Could not load saved work destination:", error);
    timezoneStatus.textContent = "Using automatic time-zone detection; your saved destination could not be loaded.";
  }
  setCurrencyForDestination(getSelectedDestination());
  renderDestinationServices(getSelectedDestination(), timezoneSelect.value === "auto");
  updateClocks();
}

function updateQuoteCurrencyLabels() {
  const currencyCode = document.getElementById("remit-currency").value;
  document.querySelectorAll(".quote-currency-code").forEach((label) => {
    label.textContent = currencyCode;
  });
  document.querySelectorAll("[data-quote-row]").forEach((row, index) => {
    const offerNumber = index + 1;
    const rateInput = row.querySelector("[data-quote-rate]");
    const rateLabel = rateInput.previousElementSibling;
    const feeInput = row.querySelector("[data-quote-fee]");
    rateLabel.textContent = `Offer ${offerNumber} exchange rate, PHP per one ${currencyCode}`;
    rateInput.placeholder = "e.g. 57.2";
    rateInput.dataset.examplePlaceholder = rateInput.placeholder;
    feeInput.placeholder = `e.g. ${currencyCode} 3.99`;
    feeInput.dataset.examplePlaceholder = feeInput.placeholder;
    const deliveryInput = row.querySelector("[data-quote-delivery]");
    deliveryInput.dataset.examplePlaceholder = deliveryInput.placeholder;
  });
}

function resetQuoteComparison() {
  document.querySelectorAll("[data-quote-row]").forEach((row) => {
    row.removeAttribute("data-best");
    row.querySelectorAll("[aria-invalid='true']").forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
    row.querySelectorAll("[data-quote-rate], [data-quote-fee], [data-quote-delivery]").forEach((input) => {
      input.placeholder = input.dataset.examplePlaceholder;
    });
  });
  updateQuoteCurrencyLabels();
  document.getElementById("quote-result").textContent = "Quote details changed. Compare again to refresh the result.";
  updateQuoteComparisonEstimates();
}

function compareRemittanceQuotes(event) {
  event.preventDefault();
  const result = document.getElementById("quote-result");
  const sendAmountInput = document.getElementById("remit-amount");
  const sendAmount = Number(sendAmountInput.value);
  const currency = document.getElementById("remit-currency").value;
  const rows = [...document.querySelectorAll("[data-quote-row]")];
  const offers = [];
  let firstInvalidInput = null;

  rows.forEach((row) => {
    row.removeAttribute("data-best");
    row.querySelectorAll("[aria-invalid='true']").forEach((input) => {
      input.removeAttribute("aria-invalid");
    });
  });
  sendAmountInput.removeAttribute("aria-invalid");

  if (!sendAmountInput.value.trim() || !Number.isFinite(sendAmount) || sendAmount <= 0) {
    sendAmountInput.setAttribute("aria-invalid", "true");
    result.textContent = "Enter a send amount greater than zero before comparing offers.";
    sendAmountInput.focus();
    return;
  }

  rows.forEach((row, index) => {
    const providerInput = row.querySelector("[data-quote-provider]");
    const receivedInput = row.querySelector("[data-quote-received]");
    const rateInput = row.querySelector("[data-quote-rate]");
    const hasAnyDetails = [...row.querySelectorAll("input, select")]
      .some((input) => input.value.trim() !== "");
    if (!hasAnyDetails) return;

    let rowIsValid = true;
    if (!providerInput.value.trim()) {
      providerInput.setAttribute("aria-invalid", "true");
      firstInvalidInput ??= providerInput;
      rowIsValid = false;
    }
    const received = Number(receivedInput.value);
    if (!receivedInput.value.trim() || !Number.isFinite(received) || received < 0) {
      receivedInput.setAttribute("aria-invalid", "true");
      firstInvalidInput ??= receivedInput;
      rowIsValid = false;
    }
    if (rateInput.value.trim() && (!Number.isFinite(Number(rateInput.value)) || Number(rateInput.value) <= 0)) {
      rateInput.setAttribute("aria-invalid", "true");
      firstInvalidInput ??= rateInput;
      rowIsValid = false;
    }
    if (rowIsValid) {
      offers.push({
        row,
        name: providerInput.value.trim(),
        received,
        index
      });
    }
  });

  if (firstInvalidInput) {
    result.textContent = "Complete the provider name and final PHP amount for each offer you started, and check any exchange rate entered.";
    firstInvalidInput.focus();
    return;
  }
  if (offers.length < 2) {
    result.textContent = "Enter at least two provider names and their final PHP amounts for the same send amount.";
    return;
  }

  offers.forEach(({ row }) => {
    row.querySelectorAll("[data-quote-rate], [data-quote-fee], [data-quote-delivery]").forEach((input) => {
      if (!input.value.trim()) input.placeholder = "Not provided";
    });
  });
  const highestAmount = Math.max(...offers.map(({ received }) => received));
  const highestOffers = offers.filter(({ received }) => received === highestAmount);
  highestOffers.forEach(({ row }) => row.setAttribute("data-best", "true"));
  const offerNames = highestOffers.map(({ name }) => name).join(" and ");
  const topResult = highestOffers.length === 1 ? "has" : "tie for";
  result.textContent = `${offerNames} ${topResult} the highest entered quote at ${formatPesos(highestAmount)} for ${sendAmount} ${currency}. Also weigh the fee, delivery estimate, payout method, and provider legitimacy.`;
}

function formatPesos(amount) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(amount);
}

function getCurrentMonthKey(timestamp = Date.now()) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function normalizeBudgetState(value) {
  const target = Number(value?.target);
  return {
    target: Number.isFinite(target) && target > 0 ? target : null,
    expenses: Array.isArray(value?.expenses)
      ? value.expenses.filter((expense) =>
        expense &&
        typeof expense.id === "string" &&
        typeof expense.category === "string" &&
        Number.isFinite(expense.amount) &&
        expense.amount > 0 &&
        Number.isFinite(expense.timestamp) &&
        typeof expense.note === "string"
      )
      : []
  };
}

function normalizeLocalUsername(value) {
  return value.normalize("NFKC").trim().toLowerCase();
}

function readBudgetProfileStore(value) {
  if (value === undefined) return { version: 1, profiles: [], legacyOwnerId: null };
  if (!value || typeof value !== "object" || value.version !== 1 || !Array.isArray(value.profiles)) {
    throw new Error("Local budget profiles are damaged or have an unsupported format.");
  }
  const profiles = value.profiles;
  const seenIds = new Set();
  const seenUsernames = new Set();
  for (const profile of profiles) {
    if (
      !profile ||
      typeof profile.id !== "string" ||
      typeof profile.username !== "string" ||
      typeof profile.usernameKey !== "string" ||
      profile.usernameKey !== normalizeLocalUsername(profile.username) ||
      typeof profile.salt !== "string" ||
      seenIds.has(profile.id) ||
      seenUsernames.has(profile.usernameKey)
    ) {
      throw new Error("Local budget profiles are damaged or have an unsupported format.");
    }
    seenIds.add(profile.id);
    seenUsernames.add(profile.usernameKey);
  }
  if (value.legacyOwnerId !== null && (typeof value.legacyOwnerId !== "string" || !seenIds.has(value.legacyOwnerId))) {
    throw new Error("The previous budget migration could not be verified.");
  }
  return { version: 1, profiles, legacyOwnerId: value.legacyOwnerId };
}

function getBudgetRecordKey(profileId) {
  return `${BUDGET_RECORD_PREFIX}${profileId}`;
}

function setBudgetAccessStatus(message) {
  document.getElementById("budget-profile-access-status").textContent = message;
}

function setBudgetRegistrationMode(enabled) {
  budgetRegistrationMode = enabled;
  document.getElementById("budget-profile-title").textContent = enabled
    ? "Create a local budget profile"
    : "Unlock your local budget";
  document.getElementById("budget-passphrase-hint").hidden = !enabled;
  document.getElementById("budget-login-button").hidden = enabled;
  document.getElementById("budget-create-button").hidden = !enabled;
  document.getElementById("budget-register-button").hidden = enabled;
  document.getElementById("budget-cancel-registration").hidden = !enabled;
  const passphrase = document.getElementById("budget-profile-passphrase");
  passphrase.autocomplete = enabled ? "new-password" : "current-password";
  passphrase.minLength = enabled ? 12 : 0;
  setBudgetAccessStatus(enabled
    ? "Choose a unique passphrase of at least 12 characters. It cannot be reset."
    : "");
}

function showLockedBudget(message) {
  document.getElementById("budget-content").hidden = true;
  document.getElementById("budget-profile-access").hidden = false;
  setBudgetAccessStatus(message);
}

function activateBudgetProfile(profile, state, encryptionKey) {
  activeBudgetProfile = profile;
  budgetEncryptionKey = encryptionKey;
  budgetState = normalizeBudgetState(state);
  document.getElementById("budget-profile-access").hidden = true;
  document.getElementById("budget-content").hidden = false;
  document.getElementById("budget-active-profile").textContent = `Unlocked profile: ${profile.username}`;
  document.getElementById("budget-limit").value = budgetState.target ?? "";
  document.getElementById("budget-profile-form").reset();
  document.getElementById("budget-profile-passphrase").type = "password";
  const passwordToggle = document.getElementById("budget-password-toggle");
  passwordToggle.textContent = "Show";
  passwordToggle.setAttribute("aria-pressed", "false");
  setBudgetRegistrationMode(false);
  document.getElementById("budget-status").textContent = "Budget saved encrypted on this device.";
  renderBudget();
}

function clearUnlockedBudget() {
  activeBudgetProfile = null;
  budgetEncryptionKey = null;
  budgetState = { target: null, expenses: [] };
  document.getElementById("budget-content").hidden = true;
  document.getElementById("budget-active-profile").textContent = "";
  document.getElementById("budget-limit").value = "";
  document.getElementById("expense-form").reset();
  renderBudget();
  document.getElementById("budget-profile-username").value = "";
  document.getElementById("budget-profile-passphrase").value = "";
  document.getElementById("budget-profile-passphrase").type = "password";
  const passwordToggle = document.getElementById("budget-password-toggle");
  passwordToggle.textContent = "Show";
  passwordToggle.setAttribute("aria-pressed", "false");
  setBudgetRegistrationMode(false);
  document.getElementById("budget-profile-access").hidden = false;
}

async function cleanMigratedPlaintext(profile) {
  if (budgetProfileStore.legacyOwnerId !== profile.id) return;
  const existing = await extensionApi.storage.local.get(LEGACY_BUDGET_KEY);
  if (Object.prototype.hasOwnProperty.call(existing, LEGACY_BUDGET_KEY)) {
    await extensionApi.storage.local.remove(LEGACY_BUDGET_KEY);
  }
  const updatedStore = { ...budgetProfileStore, legacyOwnerId: null };
  await extensionApi.storage.local.set({ [BUDGET_PROFILES_KEY]: updatedStore });
  budgetProfileStore = updatedStore;
}

async function saveBudgetState(nextState) {
  if (!activeBudgetProfile || !budgetEncryptionKey) {
    throw new Error("Unlock a local budget profile before saving.");
  }
  const savedProfiles = await extensionApi.storage.local.get(BUDGET_PROFILES_KEY);
  const currentStore = readBudgetProfileStore(savedProfiles[BUDGET_PROFILES_KEY]);
  if (!currentStore.profiles.some(({ id }) => id === activeBudgetProfile.id)) {
    throw new Error("This local budget profile no longer exists.");
  }
  const normalizedState = normalizeBudgetState(nextState);
  const encrypted = await OFWBudgetCrypto.encryptBudget(
    normalizedState,
    budgetEncryptionKey,
    activeBudgetProfile.id
  );
  await extensionApi.storage.local.set({
    [getBudgetRecordKey(activeBudgetProfile.id)]: encrypted
  });
  budgetProfileStore = currentStore;
  budgetState = normalizedState;
  renderBudget();
}

function renderBudget() {
  const monthKey = getCurrentMonthKey();
  const expenses = budgetState.expenses.filter(({ timestamp }) => getCurrentMonthKey(timestamp) === monthKey);
  const spent = expenses.reduce((total, { amount }) => total + amount, 0);
  const remaining = budgetState.target === null ? null : budgetState.target - spent;
  const spentElement = document.getElementById("budget-spent");
  const remainingElement = document.getElementById("budget-remaining");
  const meter = document.querySelector(".budget-meter");
  const meterFill = document.getElementById("budget-meter-fill");
  const list = document.getElementById("expense-list");
  spentElement.textContent = formatPesos(spent);
  remainingElement.textContent = remaining === null ? "Set a target" : formatPesos(remaining);
  const progress = budgetState.target ? Math.min(100, Math.round((spent / budgetState.target) * 100)) : 0;
  meter.setAttribute("aria-valuenow", String(progress));
  meterFill.style.width = `${progress}%`;
  meter.classList.toggle("over-budget", remaining !== null && remaining < 0);
  list.replaceChildren();

  if (!expenses.length) {
    const empty = document.createElement("li");
    empty.className = "expense-empty";
    empty.textContent = "No expenses added for this month yet.";
    list.appendChild(empty);
    return;
  }

  expenses.sort((first, second) => second.timestamp - first.timestamp).forEach((expense) => {
    const item = document.createElement("li");
    item.className = "expense-item";
    const details = document.createElement("span");
    details.className = "expense-details";
    const title = document.createElement("strong");
    title.textContent = expense.note ? `${expense.category} · ${expense.note}` : expense.category;
    const date = document.createElement("span");
    date.textContent = new Date(expense.timestamp).toLocaleDateString();
    details.append(title, date);
    const amount = document.createElement("strong");
    amount.className = "expense-amount";
    amount.textContent = formatPesos(expense.amount);
    const remove = document.createElement("button");
    remove.className = "expense-remove";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${expense.category} expense`);
    remove.addEventListener("click", async () => {
      try {
        await saveBudgetState({
          ...budgetState,
          expenses: budgetState.expenses.filter(({ id }) => id !== expense.id)
        });
        document.getElementById("budget-status").textContent = "Expense removed.";
      } catch (error) {
        console.error("Could not remove budget expense:", error);
        document.getElementById("budget-status").textContent = "Could not save this change. Please try again.";
      }
    });
    item.append(details, amount, remove);
    list.appendChild(item);
  });
}

async function initializeBudget() {
  try {
    const saved = await extensionApi.storage.local.get([BUDGET_PROFILES_KEY, LEGACY_BUDGET_KEY]);
    budgetProfileStore = readBudgetProfileStore(saved[BUDGET_PROFILES_KEY]);
    if (!budgetProfileStore.profiles.length) {
      await extensionApi.storage.session.remove(BUDGET_SESSION_KEY);
      const hasLegacyBudget = Object.prototype.hasOwnProperty.call(saved, LEGACY_BUDGET_KEY);
      showLockedBudget(hasLegacyBudget
        ? "Your earlier budget is still stored without encryption. Create a local profile to encrypt and migrate it."
        : "Create a local profile to start an encrypted budget. You can use the rest of the dashboard without signing in.");
      return;
    }

    const { [BUDGET_SESSION_KEY]: session } = await extensionApi.storage.session.get(BUDGET_SESSION_KEY);
    if (session && typeof session.profileId === "string" && typeof session.sessionKey === "string") {
      const profile = budgetProfileStore.profiles.find(({ id }) => id === session.profileId);
      if (profile) {
        const encryptionKey = await OFWBudgetCrypto.importSessionKey(session.sessionKey);
        const recordKey = getBudgetRecordKey(profile.id);
        const storedRecord = await extensionApi.storage.local.get(recordKey);
        const decrypted = await OFWBudgetCrypto.decryptBudget(storedRecord[recordKey], encryptionKey, profile.id);
        await cleanMigratedPlaintext(profile);
        activateBudgetProfile(profile, decrypted, encryptionKey);
        return;
      }
      await extensionApi.storage.session.remove(BUDGET_SESSION_KEY);
    }
    if (Object.prototype.hasOwnProperty.call(saved, LEGACY_BUDGET_KEY)) {
      const migrationOwner = budgetProfileStore.profiles.find(({ id }) => id === budgetProfileStore.legacyOwnerId);
      showLockedBudget(migrationOwner
        ? `An older unencrypted budget copy still needs cleanup. Sign in as ${migrationOwner.username} to retry.`
        : "An older unencrypted budget needs attention before another profile can be created.");
      return;
    }
    showLockedBudget("Sign in with your local username and passphrase to decrypt your budget.");
  } catch (error) {
    console.error("Could not load budget data:", error);
    try {
      await extensionApi.storage.session.remove(BUDGET_SESSION_KEY);
    } catch (sessionError) {
      console.error("Could not clear a stale local budget unlock:", sessionError);
    }
    const migrationOwner = budgetProfileStore.profiles.find(({ id }) => id === budgetProfileStore.legacyOwnerId);
    showLockedBudget(migrationOwner
      ? `Could not clean the older unencrypted budget copy. Sign in as ${migrationOwner.username} to retry.`
      : "Could not unlock or load the local budget. Check the passphrase and browser storage, then try again.");
  }
}

async function createBudgetProfile(username, passphrase) {
  const saved = await extensionApi.storage.local.get([BUDGET_PROFILES_KEY, LEGACY_BUDGET_KEY]);
  const store = readBudgetProfileStore(saved[BUDGET_PROFILES_KEY]);
  const usernameKey = normalizeLocalUsername(username);
  if (!usernameKey) throw new Error("Enter a local username.");
  if (store.profiles.some((profile) => profile.usernameKey === usernameKey)) {
    throw new Error("That username already exists in this browser profile. Sign in or choose another.");
  }

  const hasLegacyBudget = Object.prototype.hasOwnProperty.call(saved, LEGACY_BUDGET_KEY);
  if (hasLegacyBudget && store.profiles.length) {
    throw new Error("An earlier unencrypted budget still needs attention. Sign in to its existing profile before creating another.");
  }

  const profile = {
    id: globalThis.crypto.randomUUID(),
    username: username.trim(),
    usernameKey,
    salt: OFWBudgetCrypto.toBase64(globalThis.crypto.getRandomValues(new Uint8Array(16)))
  };
  const derived = await OFWBudgetCrypto.deriveKey(passphrase, profile.salt);
  const initialBudget = hasLegacyBudget
    ? normalizeBudgetState(saved[LEGACY_BUDGET_KEY])
    : { target: null, expenses: [] };
  const encryptedBudget = await OFWBudgetCrypto.encryptBudget(initialBudget, derived.key, profile.id);
  const nextStore = {
    version: 1,
    profiles: [...store.profiles, profile],
    legacyOwnerId: hasLegacyBudget ? profile.id : store.legacyOwnerId
  };
  const recordKey = getBudgetRecordKey(profile.id);
  await extensionApi.storage.local.set({
    [BUDGET_PROFILES_KEY]: nextStore,
    [recordKey]: encryptedBudget
  });
  budgetProfileStore = nextStore;

  if (hasLegacyBudget) {
    try {
      await cleanMigratedPlaintext(profile);
    } catch (error) {
      console.error("Could not remove the previous unencrypted budget:", error);
      setBudgetRegistrationMode(false);
      throw new Error("Profile created, but an older unencrypted budget copy could not be removed. Sign in again to retry before using the tracker.");
    }
  }
  try {
    await extensionApi.storage.session.set({
      [BUDGET_SESSION_KEY]: { profileId: profile.id, sessionKey: derived.sessionKey }
    });
  } catch (error) {
    console.error("Could not keep the new local budget profile unlocked:", error);
    setBudgetRegistrationMode(false);
    throw new Error("Profile created, but this browser could not keep it unlocked. Sign in to continue.");
  }
  activateBudgetProfile(profile, initialBudget, derived.key);
}

async function unlockBudgetProfile(username, passphrase) {
  const saved = await extensionApi.storage.local.get(BUDGET_PROFILES_KEY);
  const store = readBudgetProfileStore(saved[BUDGET_PROFILES_KEY]);
  const usernameKey = normalizeLocalUsername(username);
  const profile = store.profiles.find(({ usernameKey: savedUsername }) => savedUsername === usernameKey);
  if (!profile) throw new Error("Could not unlock the budget. Check the username and passphrase.");

  const derived = await OFWBudgetCrypto.deriveKey(passphrase, profile.salt);
  const recordKey = getBudgetRecordKey(profile.id);
  const savedRecord = await extensionApi.storage.local.get(recordKey);
  const decrypted = await OFWBudgetCrypto.decryptBudget(savedRecord[recordKey], derived.key, profile.id);
  budgetProfileStore = store;
  await cleanMigratedPlaintext(profile);
  try {
    await extensionApi.storage.session.set({
      [BUDGET_SESSION_KEY]: { profileId: profile.id, sessionKey: derived.sessionKey }
    });
  } catch (error) {
    console.error("Could not keep the local budget profile unlocked:", error);
    throw new Error("The passphrase is correct, but this browser could not keep the budget unlocked. Check extension storage and try again.");
  }
  activateBudgetProfile(profile, decrypted, derived.key);
}

async function lockBudgetProfile() {
  try {
    await extensionApi.storage.session.remove(BUDGET_SESSION_KEY);
    clearUnlockedBudget();
    showLockedBudget("Budget locked. Sign in again to decrypt it.");
  } catch (error) {
    console.error("Could not lock the local budget:", error);
    document.getElementById("budget-status").textContent = "Could not confirm the budget was locked. It remains open in this tab.";
  }
}

async function deleteBudgetProfile() {
  const profile = activeBudgetProfile;
  if (!profile || !window.confirm(`Delete the local profile “${profile.username}” and its budget? This cannot be undone.`)) {
    return;
  }
  try {
    await extensionApi.storage.session.remove(BUDGET_SESSION_KEY);
  } catch (error) {
    console.error("Could not clear the temporary budget unlock before deletion:", error);
    document.getElementById("budget-status").textContent = "Could not clear the temporary unlock; deletion was not started and the budget remains open.";
    return;
  }
  clearUnlockedBudget();
  let encryptedBudgetDeleted = false;
  try {
    await extensionApi.storage.local.remove(getBudgetRecordKey(profile.id));
    encryptedBudgetDeleted = true;
    const latest = await extensionApi.storage.local.get(BUDGET_PROFILES_KEY);
    const store = readBudgetProfileStore(latest[BUDGET_PROFILES_KEY]);
    const updatedStore = {
      ...store,
      profiles: store.profiles.filter(({ id }) => id !== profile.id),
      legacyOwnerId: store.legacyOwnerId === profile.id ? null : store.legacyOwnerId
    };
    await extensionApi.storage.local.set({ [BUDGET_PROFILES_KEY]: updatedStore });
    budgetProfileStore = updatedStore;
    showLockedBudget("Local profile and encrypted budget deleted.");
  } catch (error) {
    console.error("Could not fully delete the local budget profile:", error);
    showLockedBudget(encryptedBudgetDeleted
      ? "The encrypted budget was deleted, but profile metadata could not be cleared. Clear extension data in browser settings to remove the remaining local profile information."
      : "Could not delete the encrypted budget. The profile remains locked; check browser storage and try again.");
  }
}

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.getElementById("search-input").value.trim();
  if (!query) return;

  const isUrl = /^https?:\/\//i.test(query) ||
    (/^[\w-]+\.[\w.-]+/.test(query) && !query.includes(" "));
  const destination = isUrl
    ? /^https?:\/\//i.test(query) ? query : `https://${query}`
    : `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  window.location.assign(destination);
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("search-input").focus();
  }
});

document.getElementById("search-shortcut").textContent =
  /Mac|iPhone|iPad|iPod/i.test(navigator.platform) ? "⌘K" : "Ctrl+K";

document.getElementById("fx-filter").addEventListener("input", () => filterRates());

document.getElementById("fx-refresh").addEventListener("click", () => {
  void fetchRates(true);
});

document.getElementById("timezone-select").addEventListener("change", async (event) => {
  const timezoneStatus = document.getElementById("timezone-status");
  const selectedDestination = event.currentTarget.value;
  try {
    await extensionApi.storage.local.set({ [DESTINATION_KEY]: selectedDestination });
    timezoneStatus.textContent = selectedDestination === "auto"
      ? "Country detection is based on your device time zone; no location data is sent."
      : "Work destination saved on this device.";
  } catch (error) {
    console.error("Could not save work destination:", error);
    timezoneStatus.textContent = "Could not save this setting; it will reset when you close this tab.";
  }
  renderDestinationServices(getSelectedDestination(), selectedDestination === "auto");
  setCurrencyForDestination(getSelectedDestination());
  updateClocks();
});

document.getElementById("remit-amount").addEventListener("input", updateRemittanceEstimate);
document.getElementById("remit-amount").addEventListener("input", resetQuoteComparison);
document.getElementById("remit-currency").addEventListener("change", () => {
  updateRemittanceEstimate();
  updateQuoteCurrencyLabels();
  resetQuoteComparison();
});
document.getElementById("quote-comparison").addEventListener("submit", compareRemittanceQuotes);
document.getElementById("quote-comparison").addEventListener("input", (event) => {
  if (event.target.matches("input, select")) {
    event.target.removeAttribute("aria-invalid");
    resetQuoteComparison();
  }
});
document.getElementById("quote-comparison").addEventListener("change", resetQuoteComparison);

const scamDisclaimerAgreement = document.getElementById("scam-disclaimer-agreement");
const scamCheckButton = document.getElementById("scam-check-button");

scamDisclaimerAgreement.addEventListener("change", () => {
  scamCheckButton.disabled = !scamDisclaimerAgreement.checked;
});

document.getElementById("scam-check-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!scamDisclaimerAgreement.checked) {
    document.getElementById("scam-status").textContent = "Read and agree to the disclaimer before checking.";
    return;
  }
  const input = document.getElementById("scam-input").value.trim();
  const status = document.getElementById("scam-status");
  const results = document.getElementById("scam-results");
  if (!input) {
    status.textContent = "Paste a message or link to check.";
    results.replaceChildren();
    return;
  }
  const selectedDestination = document.getElementById("timezone-select").value;
  const destinationId = selectedDestination && selectedDestination !== "auto"
    ? selectedDestination
    : OFWScamCheck.resolveDestinationId(null, Intl.DateTimeFormat().resolvedOptions().timeZone);
  const allowedLanguages = OFWScamCheck.getAllowedLanguages(destinationId);
  OFWScamCheck.render(results, OFWScamCheck.analyze(input, [], { allowedLanguages }));
  status.textContent = "Checked locally. Nothing was uploaded or saved.";
});

const contractAgreement = document.getElementById("contract-disclaimer-agreement");
const contractText = document.getElementById("contract-text");
const contractTextButton = document.getElementById("contract-text-button");
const contractImageInput = document.getElementById("contract-image");
const contractImageButton = document.getElementById("contract-image-button");
const contractStatus = document.getElementById("contract-status");
const contractResults = document.getElementById("contract-results");
const contractMinimumSalary = document.getElementById("contract-minimum-salary");

function updateContractButtons() {
  contractTextButton.disabled = !contractAgreement.checked;
  contractImageButton.disabled = !contractAgreement.checked || !contractImageInput.files?.length;
}

contractAgreement.addEventListener("change", updateContractButtons);
contractImageInput.addEventListener("change", updateContractButtons);

function renderContractReview(text) {
  const result = OFWContractCheck.analyze(text, {
    minimumSalary: contractMinimumSalary.value
  });
  OFWScamCheck.render(contractResults, result);
  contractStatus.textContent = "Reviewed locally. Personal details were masked before matching; nothing was uploaded or saved.";
}

document.getElementById("contract-check-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contractAgreement.checked) {
    contractStatus.textContent = "Read and accept the contract-check note before reviewing.";
    return;
  }
  const text = contractText.value.trim();
  if (!text) {
    contractStatus.textContent = "Paste contract or offer text, or select an image for OCR.";
    contractResults.replaceChildren();
    return;
  }
  renderContractReview(text);
});

document.getElementById("contract-image-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contractAgreement.checked) {
    contractStatus.textContent = "Read and accept the contract-check note before reviewing.";
    return;
  }
  const image = contractImageInput.files?.[0];
  if (!image) {
    contractStatus.textContent = "Choose a contract or recruiter screenshot first.";
    return;
  }

  contractImageButton.disabled = true;
  contractResults.replaceChildren();
  try {
    OFWOCR.validateImageFile(image);
    contractStatus.textContent = "Starting bundled English OCR locally. The image is not uploaded or saved.";
    const text = await OFWOCR.extractText(image, ({ status, progress }) => {
      const percent = Number.isFinite(progress) ? ` ${Math.round(progress * 100)}%` : "";
      contractStatus.textContent = `Local OCR: ${status ?? "processing image"}${percent}. The image is not uploaded or saved.`;
    });
    if (!text.trim()) {
      contractStatus.textContent = "No readable English text was found. Try a clearer, higher-resolution image.";
      return;
    }
    renderContractReview(text);
  } catch (error) {
    console.error("Could not run local contract OCR:", error);
    contractStatus.textContent = error instanceof Error
      ? `${error.message} No image was uploaded or saved.`
      : "Local OCR failed. No image was uploaded or saved.";
  } finally {
    contractImageInput.value = "";
    updateContractButtons();
  }
});

document.getElementById("budget-register-button").addEventListener("click", () => {
  setBudgetRegistrationMode(true);
  document.getElementById("budget-profile-passphrase").focus();
});

document.getElementById("budget-cancel-registration").addEventListener("click", () => {
  setBudgetRegistrationMode(false);
  setBudgetAccessStatus("Sign in to an existing local budget profile.");
});

document.getElementById("budget-password-toggle").addEventListener("click", (event) => {
  const input = document.getElementById("budget-profile-passphrase");
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  event.currentTarget.textContent = show ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-pressed", String(show));
});

document.getElementById("budget-profile-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const buttons = [...form.querySelectorAll("button")];
  const username = document.getElementById("budget-profile-username").value;
  const passphrase = document.getElementById("budget-profile-passphrase").value;
  buttons.forEach((button) => {
    button.disabled = true;
  });
  setBudgetAccessStatus(budgetRegistrationMode ? "Creating encrypted local profile…" : "Unlocking budget…");
  try {
    if (budgetRegistrationMode) {
      await createBudgetProfile(username, passphrase);
    } else {
      await unlockBudgetProfile(username, passphrase);
    }
  } catch (error) {
    console.error("Could not access the local budget profile:", error);
    setBudgetAccessStatus(error instanceof Error
      ? error.message
      : "Could not access the local budget profile. Check browser storage and try again.");
  } finally {
    buttons.forEach((button) => {
      button.disabled = false;
    });
  }
});

document.getElementById("budget-lock").addEventListener("click", () => {
  void lockBudgetProfile();
});

document.getElementById("budget-delete-profile").addEventListener("click", () => {
  void deleteBudgetProfile();
});

document.getElementById("budget-settings-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const rawTarget = document.getElementById("budget-limit").value.trim();
  const target = rawTarget ? Number(rawTarget) : null;
  const status = document.getElementById("budget-status");
  if (target !== null && (!Number.isFinite(target) || target < 0)) {
    status.textContent = "Enter a valid non-negative spending target.";
    return;
  }
  try {
    await saveBudgetState({ ...budgetState, target: target > 0 ? target : null });
    status.textContent = target > 0 ? "Monthly spending target saved on this device." : "Monthly target cleared.";
  } catch (error) {
    console.error("Could not save monthly budget target:", error);
    status.textContent = "Could not save the target. Check browser storage settings.";
  }
});

document.getElementById("expense-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const amount = Number(document.getElementById("expense-amount").value);
  const status = document.getElementById("budget-status");
  if (!Number.isFinite(amount) || amount <= 0) {
    status.textContent = "Enter an expense amount greater than zero.";
    return;
  }
  const expense = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    amount,
    category: document.getElementById("expense-category").value,
    note: document.getElementById("expense-note").value.trim(),
    timestamp: Date.now()
  };
  try {
    await saveBudgetState({ ...budgetState, expenses: [...budgetState.expenses, expense] });
    document.getElementById("expense-form").reset();
    status.textContent = "Expense saved on this device.";
  } catch (error) {
    console.error("Could not save budget expense:", error);
    status.textContent = "Could not save the expense. Check browser storage settings.";
  }
});

document.getElementById("clear-expenses").addEventListener("click", async () => {
  const monthKey = getCurrentMonthKey();
  if (!window.confirm("Remove all expenses for this month?")) return;
  try {
    await saveBudgetState({
      ...budgetState,
      expenses: budgetState.expenses.filter(({ timestamp }) => getCurrentMonthKey(timestamp) !== monthKey)
    });
    document.getElementById("budget-status").textContent = "This month's expenses were cleared.";
  } catch (error) {
    console.error("Could not clear monthly expenses:", error);
    document.getElementById("budget-status").textContent = "Could not clear expenses. Check browser storage settings.";
  }
});

const backToTopButton = document.getElementById("back-to-top");
const scrollSentinel = document.getElementById("scroll-sentinel");
let hasScrolledPastTop = false;
let usedStickyControl = false;
let isReturningToTop = false;

function updateBackToTopVisibility() {
  backToTopButton.hidden = !(hasScrolledPastTop || usedStickyControl || isReturningToTop);
}

function resetBackToTopAtPageTop() {
  if (window.scrollY > 1) return;
  hasScrolledPastTop = false;
  usedStickyControl = false;
  isReturningToTop = false;
  updateBackToTopVisibility();
}

document.querySelector(".sticky-shell").addEventListener("click", (event) => {
  if (!(event.target instanceof Element) || !event.target.closest("a, button, summary")) return;
  usedStickyControl = true;
  updateBackToTopVisibility();
});

if ("IntersectionObserver" in window) {
  const topObserver = new IntersectionObserver(([entry]) => {
    hasScrolledPastTop = !entry.isIntersecting;
    resetBackToTopAtPageTop();
    updateBackToTopVisibility();
  }, { rootMargin: "120px 0px 0px 0px" });
  topObserver.observe(scrollSentinel);
} else {
  window.addEventListener("scroll", () => {
    hasScrolledPastTop = window.scrollY > 120;
    resetBackToTopAtPageTop();
    updateBackToTopVisibility();
  }, { passive: true });
}

backToTopButton.addEventListener("click", () => {
  if (window.scrollY <= 1) {
    resetBackToTopAtPageTop();
    return;
  }
  usedStickyControl = false;
  isReturningToTop = true;
  updateBackToTopVisibility();

  const finishScrollToTop = () => {
    if (window.scrollY > 1) return;
    window.removeEventListener("scroll", finishScrollToTop);
    resetBackToTopAtPageTop();
  };
  window.addEventListener("scroll", finishScrollToTop, { passive: true });
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  });
  finishScrollToTop();
});

populateSelect(
  document.getElementById("remit-currency"),
  CURRENCIES.map(({ code, label, symbol }) => ({
    code,
    label: `${code} · ${symbol} ${label}`
  })),
  "USD"
);
initializeDisplaySettingsDismissal();
updateQuoteCurrencyLabels();
initializeTimezone();
void initializeDisplayPreferences();
void initializeBudget();
updateClocks();
setInterval(updateClocks, 1000);
void fetchRates();
