(() => {
  const SHORTENERS = new Set([
    "bit.ly",
    "cutt.ly",
    "goo.gl",
    "is.gd",
    "ow.ly",
    "rb.gy",
    "rebrand.ly",
    "t.co",
    "tinyurl.com"
  ]);

  const SUSPICIOUS_TLDS = new Set([
    "click",
    "country",
    "download",
    "fit",
    "loan",
    "party",
    "review",
    "stream",
    "top",
    "win",
    "work",
    "xyz",
    "zip"
  ]);

  const BRAND_HOSTS = {
    amazon: ["amazon.com", "amazon.co.uk", "amazon.com.ph"],
    apple: ["apple.com", "icloud.com"],
    facebook: ["facebook.com", "fb.com"],
    google: ["google.com", "google.co.uk", "google.com.ph"],
    instagram: ["instagram.com"],
    linkedin: ["linkedin.com"],
    microsoft: ["microsoft.com", "live.com", "office.com", "microsoftonline.com"],
    netflix: ["netflix.com"],
    paypal: ["paypal.com", "paypal.me"],
    whatsapp: ["whatsapp.com"]
  };

  const RISK_HUBS = [
    { name: "Cambodia", aliases: ["cambodia"] },
    { name: "Myanmar", aliases: ["myanmar", "burma"] },
    { name: "Russia", aliases: ["russia"] },
    { name: "Malaysia", aliases: ["malaysia"] },
    { name: "Iraq", aliases: ["iraq"] },
    { name: "Libya", aliases: ["libya"] }
  ];

  const ROUTE_LOCATIONS = [
    { name: "Zamboanga", aliases: ["zamboanga"] },
    { name: "Tawi-Tawi", aliases: ["tawi[- ]?tawi"] },
    { name: "Jolo", aliases: ["jolo"] },
    { name: "Brooke's Point", aliases: ["brooke['’]?s point"] },
    { name: "Balabac", aliases: ["balabac"] },
    { name: "Palawan", aliases: ["palawan"] }
  ];

  const RECRUITMENT_CONTEXT = /\b(?:job|work|employment|employer|recruit(?:er|ers|ment|ing|ed)?|hiring|vacancy|position|worker|salary|wage|deployment)\b/i;
  const SOURCE_COUNTRIES = [
    "UAE", "United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait",
    "Bahrain", "Oman", "Singapore", "Hong Kong", "Taiwan", "Japan",
    "South Korea", "Philippines"
  ];
  const LANGUAGE_NAMES = {
    ar: "Arabic",
    bn: "Bengali",
    ceb: "Cebuano",
    cy: "Welsh",
    de: "German",
    el: "Greek",
    en: "English",
    es: "Spanish",
    fil: "Filipino",
    fr: "French",
    he: "Hebrew",
    hi: "Hindi",
    hil: "Hiligaynon",
    ilo: "Ilocano",
    it: "Italian",
    ja: "Japanese",
    km: "Khmer",
    ko: "Korean",
    lo: "Lao",
    mdh: "Maguindanaon",
    mi: "Māori",
    ml: "Malayalam",
    ms: "Malay",
    my: "Burmese",
    nl: "Dutch",
    pag: "Pangasinan",
    pam: "Kapampangan",
    pt: "Portuguese",
    ru: "Russian or another Cyrillic language",
    si: "Sinhala",
    ta: "Tamil",
    te: "Telugu",
    th: "Thai",
    tl: "Tagalog",
    tr: "Turkish",
    war: "Waray",
    zh: "Chinese"
  };

  const DESTINATION_LANGUAGES = {
    philippines: ["en", "fil", "tl"],
    "saudi-arabia": ["ar"],
    uae: ["ar"],
    qatar: ["ar"],
    kuwait: ["ar"],
    bahrain: ["ar"],
    oman: ["ar"],
    singapore: ["ms", "zh", "ta"],
    "hong-kong": ["zh"],
    taiwan: ["zh"],
    japan: ["ja"],
    "south-korea": ["ko"],
    "united-kingdom": ["cy"],
    italy: ["it"],
    germany: ["de"],
    "united-states-east": ["es"],
    "united-states-west": ["es"],
    canada: ["fr"],
    australia: [],
    "new-zealand": ["mi"]
  };

  const DESTINATION_TIME_ZONES = {
    philippines: "Asia/Manila",
    "saudi-arabia": "Asia/Riyadh",
    uae: "Asia/Dubai",
    qatar: "Asia/Qatar",
    kuwait: "Asia/Kuwait",
    bahrain: "Asia/Bahrain",
    oman: "Asia/Muscat",
    singapore: "Asia/Singapore",
    "hong-kong": "Asia/Hong_Kong",
    taiwan: "Asia/Taipei",
    japan: "Asia/Tokyo",
    "south-korea": "Asia/Seoul",
    "united-kingdom": "Europe/London",
    italy: "Europe/Rome",
    germany: "Europe/Berlin",
    "united-states-east": "America/New_York",
    "united-states-west": "America/Los_Angeles",
    canada: "America/Toronto",
    australia: "Australia/Sydney",
    "new-zealand": "Pacific/Auckland"
  };

  const LATIN_LANGUAGE_MARKERS = {
    de: new Set(["aber", "auch", "auf", "das", "der", "die", "ein", "eine", "ist", "mit", "nicht", "und", "für", "sie"]),
    en: new Set(["about", "and", "are", "can", "for", "from", "have", "not", "of", "that", "the", "this", "with", "you", "your"]),
    es: new Set(["como", "con", "de", "del", "el", "en", "es", "la", "las", "los", "para", "por", "que", "una", "usted"]),
    fil: new Set(["ang", "ay", "hindi", "ito", "kami", "kayo", "ko", "mga", "mo", "na", "ng", "para", "pero", "po", "sa", "siya", "sila"]),
    fr: new Set(["avec", "ce", "dans", "des", "du", "elle", "est", "les", "mais", "nous", "pas", "pour", "que", "une", "vous"]),
    it: new Set(["che", "con", "della", "del", "e", "gli", "il", "la", "le", "non", "per", "sono", "una"]),
    ms: new Set(["ada", "akan", "anda", "dan", "dengan", "ini", "itu", "kepada", "untuk", "yang"]),
    nl: new Set(["aan", "dat", "de", "een", "en", "het", "met", "niet", "op", "van", "voor", "zijn"]),
    pt: new Set(["com", "da", "de", "do", "dos", "e", "em", "está", "não", "para", "que", "uma", "você"]),
    tl: new Set(["ang", "ay", "hindi", "ito", "kami", "kayo", "ko", "mga", "mo", "na", "ng", "para", "pero", "po", "sa", "siya", "sila"]),
    tr: new Set(["adresi", "bir", "bu", "degil", "giris", "icin", "ile", "olarak", "simdi", "ve", "hesap", "kazanc", "oyna", "uzerinden", "yeni"])
  };

  const NON_LATIN_SCRIPTS = [
    { code: "ar", pattern: /\p{Script=Arabic}/gu },
    { code: "bn", pattern: /\p{Script=Bengali}/gu },
    { code: "el", pattern: /\p{Script=Greek}/gu },
    { code: "he", pattern: /\p{Script=Hebrew}/gu },
    { code: "hi", pattern: /\p{Script=Devanagari}/gu },
    { code: "ja", pattern: /[\u3040-\u30ff]/gu },
    { code: "km", pattern: /\p{Script=Khmer}/gu },
    { code: "ko", pattern: /\p{Script=Hangul}/gu },
    { code: "lo", pattern: /\p{Script=Lao}/gu },
    { code: "ml", pattern: /\p{Script=Malayalam}/gu },
    { code: "my", pattern: /\p{Script=Myanmar}/gu },
    { code: "ru", pattern: /\p{Script=Cyrillic}/gu },
    { code: "si", pattern: /\p{Script=Sinhala}/gu },
    { code: "ta", pattern: /\p{Script=Tamil}/gu },
    { code: "te", pattern: /\p{Script=Telugu}/gu },
    { code: "th", pattern: /\p{Script=Thai}/gu },
    { code: "zh", pattern: /\p{Script=Han}/gu }
  ];

  const RULES = [
    {
      level: "high",
      title: "Tourist or visitor visa offered for work",
      pattern: /\b(?:tourist|visitor|visit)\s+visa\b.{0,100}\b(?:work|job|employment|salary|employer)\b|\b(?:work|job|employment)\b.{0,100}\b(?:tourist|visitor|visit)\s+visa\b/i,
      detail: "A tourist or visitor visa generally does not authorize employment. Confirm the correct work visa and job authorization with the destination country's official immigration authority before travelling."
    },
    {
      level: "high",
      title: "Recruitment fee requested through GCash",
      pattern: /\bg\s*cash\b.{0,50}\b(?:fee|pay|send|transfer|deposit|placement|processing)\b|\b(?:fee|pay|send|transfer|deposit|placement|processing)\b.{0,50}\bg\s*cash\b/i,
      detail: "Do not send recruitment or processing fees to a personal GCash account. Verify any permitted charges and payment instructions directly with DMW using independently found contact details."
    },
    {
      level: "high",
      title: "Recruitment fixer or unofficial payment mentioned",
      pattern: /\bfixers?\b.{0,60}\b(?:fee|pay|send|transfer|gcash|processing|placement)\b|\b(?:fee|pay|send|transfer|gcash|processing|placement)\b.{0,60}\bfixers?\b/i,
      detail: "A fixer or unofficial intermediary asking for money is a serious warning sign. Verify the recruiter and process with DMW before paying or handing over documents."
    },
    {
      level: "medium",
      title: "Recruiter directs applicants to chat-only contact",
      pattern: /\b(?:recruiter|recruitment|agency|job offer|hiring)\b.{0,100}\b(?:only|exclusively)\s+(?:via|through|on)\s+(?:whatsapp|telegram|messenger|facebook|instagram|wechat|viber)\b|\b(?:whatsapp|telegram|messenger|facebook|instagram|wechat|viber)\b.{0,70}\b(?:only|exclusively)\b|\b(?:chat|online)[- ]only\s+(?:recruiter|recruitment|agency|contact)\b/i,
      detail: "A recruiter who will communicate only through chat is difficult to verify. Independently confirm the agency's identity, physical contact details, job order, and DMW license."
    },
    {
      level: "high",
      title: "Unexpected grant or compensation payout claim",
      pattern: /\b(?:compensation grant|grant relief|relief payout|payout grant|government grant|cash grant|unclaimed payout|compensation payout|entitlement (?:grant|payout)|beneficiary(?: relief)? payout)\b/i,
      detail: "Unexpected messages claiming that you have been selected for a grant, relief, compensation, or payout are a common impersonation scam. Verify the claim only through an official government or organization channel."
    },
    {
      level: "high",
      title: "Request for a secret code or password",
      pattern: /\b(?:share|send|tell|reply with|provide|enter|confirm|verify)\b.{0,45}\b(?:otp|one[- ]time (?:password|code)|verification code|bank(?:ing)? pin|password)\b|\b(?:otp|one[- ]time (?:password|code)|verification code|bank(?:ing)? pin|password)\b.{0,45}\b(?:share|send|tell|reply with|provide|enter|confirm|verify)\b/i,
      detail: "A legitimate support agent should not ask you to share an OTP, password, or banking PIN."
    },
    {
      level: "high",
      title: "Upfront or release fee request",
      pattern: /\b(?:processing|recruitment|placement|visa|release|advance|clearance)\s+fees?\b|\bpay\s+(?:first|upfront|before|to release)\b|\b(?:send|transfer|pay)\s+(?:money|a fee)\s+to\s+(?:release|secure|claim)\b/i,
      detail: "Unexpected fees for a job, visa, prize, or released funds should be verified with an official source before paying."
    },
    {
      level: "high",
      title: "Unrealistic prize or guaranteed-return claim",
      pattern: /\b(?:guaranteed|risk[- ]free)\s+(?:profit|returns?|income|investment)\b|\b(?:you(?:'ve| have) won|claim your prize|inheritance funds|double your money)\b/i,
      detail: "Guaranteed profits, unexpected prizes, and inheritance claims are common lures. Don't pay to claim them."
    },
    {
      level: "medium",
      title: "Pressure to act immediately",
      pattern: /\b(?:act now|immediately|urgent|within \d{1,2}\s*(?:minutes?|hours?|days?)|final warning|account.{0,20}(?:suspend|close|block)|last chance)\b/i,
      detail: "Urgency can be used to stop you from checking a message. Contact the organization through a channel you find independently."
    },
    {
      level: "medium",
      title: "Hard-to-reverse payment method mentioned",
      pattern: /\b(?:gift cards?|crypto(?:currency)?|bitcoin|usdt|wire transfer|personal e-?wallet)\b/i,
      detail: "Be especially cautious if someone asks for an urgent payment through an irreversible or personal payment method."
    },
    {
      level: "medium",
      title: "Job offer may need independent verification",
      pattern: /\b(?:guaranteed job|no interview required|instant hiring|pay.{0,20}(?:recruiter|agent).{0,20}first|job offer).{0,60}\b(?:fee|pay|visa|passport)\b/i,
      detail: "Verify recruiters, job orders, fees, and contracts with DMW or the relevant Philippine Embassy before paying or sharing documents."
    },
    {
      level: "medium",
      title: "Forward-to-claim chain message",
      pattern: /\b(?:forward|send|share)\s+(?:this\s+)?(?:message\s+)?to\s+\d+\s+(?:people|friends|contacts)\b|\bforward this (?:message )?to claim\b/i,
      detail: "Messages that promise a reward for forwarding can be spam or a way to spread unsafe links. Verify the offer independently."
    }
  ];

  function extractLinks(text) {
    return text.match(/(?:https?:\/\/|www\.|(?:javascript|data|file|vbscript):)[^\s<>"']+|(?<![@\w.-])(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>"']*)?/gi) ?? [];
  }

  function normalizeUrl(value) {
    const candidate = value.replace(/[),.;!?]+$/g, "");
    if (/^\s*(?:javascript|data|file|vbscript):/i.test(candidate)) return null;
    const scheme = candidate.match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
    if (scheme && scheme !== "http" && scheme !== "https") return null;
    if (!scheme && !/^(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/:?#]|$)/i.test(candidate)) return null;
    try {
      return new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
    } catch {
      return null;
    }
  }

  function normalizeBrandLabel(label) {
    return label
      .toLowerCase()
      .replace(/rn/g, "m")
      .replace(/0/g, "o")
      .replace(/1/g, "l")
      .replace(/3/g, "e")
      .replace(/5/g, "s")
      .replace(/8/g, "b");
  }

  function differsByAtMostOneCharacter(first, second) {
    if (Math.abs(first.length - second.length) > 1) return false;
    let firstIndex = 0;
    let secondIndex = 0;
    let differences = 0;
    while (firstIndex < first.length && secondIndex < second.length) {
      if (first[firstIndex] === second[secondIndex]) {
        firstIndex += 1;
        secondIndex += 1;
        continue;
      }
      differences += 1;
      if (differences > 1) return false;
      if (first.length >= second.length) firstIndex += 1;
      if (second.length >= first.length) secondIndex += 1;
    }
    return differences + Number(firstIndex < first.length || secondIndex < second.length) <= 1;
  }

  function isOfficialBrandHost(hostname, officialHosts) {
    return officialHosts.some((officialHost) =>
      hostname === officialHost || hostname.endsWith(`.${officialHost}`)
    );
  }

  function findImitatedBrand(hostname) {
    for (const [brand, officialHosts] of Object.entries(BRAND_HOSTS)) {
      if (isOfficialBrandHost(hostname, officialHosts)) continue;
      const labels = hostname.split(".").slice(0, -1);
      if (labels.some((label) => {
        const parts = normalizeBrandLabel(label).split(/[^a-z0-9]+/).filter(Boolean);
        return parts.some((part) =>
          part === brand || differsByAtMostOneCharacter(part, brand)
        );
      })) return brand;
    }
    return null;
  }

  function inspectLink(value) {
    if (/^\s*(?:javascript|data|file|vbscript):/i.test(value)) {
      return {
        hostname: value.split(":", 1)[0].toLowerCase(),
        signals: [{
          level: "high",
          title: "Link uses an executable or local-file scheme",
          detail: "Do not open unexpected script or local-file links from a message or page."
        }]
      };
    }
    const url = normalizeUrl(value);
    if (!url) return null;

    const hostname = url.hostname.toLowerCase();
    const signals = [];
    if (url.username || url.password) {
      signals.push({
        level: "high",
        title: "Link contains misleading sign-in details",
        detail: "A link with text before @ can disguise the actual destination. Don't sign in through it."
      });
    }
    if (url.protocol === "http:") {
      signals.push({
        level: "medium",
        title: "Link does not use HTTPS",
        detail: "Information sent to this address may not be protected in transit. This alone does not prove fraud."
      });
    }
    if (hostname.includes("xn--")) {
      signals.push({
        level: "medium",
        title: "Link uses an internationalized domain",
        detail: "Some look-alike links use visually similar characters. Check the domain carefully before opening it."
      });
    }
    if (SHORTENERS.has(hostname)) {
      signals.push({
        level: "medium",
        title: "Shortened link hides its destination",
        detail: "The final website is not visible here. Verify the destination with the sender through another channel."
      });
    }
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) {
      signals.push({
        level: "medium",
        title: "Link points directly to an IP address",
        detail: "Unexpected sign-in or payment pages hosted on an IP address deserve extra caution."
      });
    }
    if (url.port && !["80", "443"].includes(url.port)) {
      signals.push({
        level: "medium",
        title: "Link uses an unusual network port",
        detail: "Check with the organization before visiting an unexpected address."
      });
    }
    const imitatedBrand = findImitatedBrand(hostname);
    if (imitatedBrand) {
      signals.push({
        level: "high",
        title: "Link may imitate a well-known brand",
        detail: `The address resembles ${imitatedBrand} but is not on a recognized ${imitatedBrand} domain. Open the organization's known website directly instead of using this link.`
      });
    }
    const topLevelDomain = hostname.split(".").at(-1);
    if (SUSPICIOUS_TLDS.has(topLevelDomain)) {
      signals.push({
        level: "medium",
        title: "Link uses a TLD often abused in scams",
        detail: `The .${topLevelDomain} ending is sometimes used in deceptive links. A TLD alone does not prove a site is malicious; verify the exact domain independently.`
      });
    }
    if (url.href.length > 220 || hostname.split(".").length > 5) {
      signals.push({
        level: "medium",
        title: "Link has an unusually complex address",
        detail: "Long or deeply nested addresses can hide the real destination. Check the registered domain carefully before opening or signing in."
      });
    }
    return { hostname, signals };
  }

  function normalizeLanguageCode(value) {
    const language = String(value ?? "").trim().toLowerCase().split(/[-_]/, 1)[0];
    if (language === "tl") return "tl";
    if (language === "tag") return "tl";
    if (language === "fil") return "fil";
    return /^[a-z]{2,3}$/.test(language) ? language : null;
  }

  function getAllowedLanguages(destinationId) {
    const filipinoLanguages = ["ceb", "fil", "hil", "ilo", "mdh", "pag", "pam", "tl", "war"];
    return [...new Set(["en", ...filipinoLanguages, ...(DESTINATION_LANGUAGES[destinationId] ?? [])])];
  }

  function resolveDestinationId(savedDestination, timeZone) {
    if (Object.hasOwn(DESTINATION_LANGUAGES, savedDestination)) return savedDestination;
    return Object.entries(DESTINATION_TIME_ZONES)
      .find(([, destinationTimeZone]) => destinationTimeZone === timeZone)?.[0];
  }

  function detectTextLanguage(text) {
    const characters = String(text ?? "");
    const letterCount = characters.match(/\p{L}/gu)?.length ?? 0;
    if (letterCount < 4) return null;

    const scriptCounts = NON_LATIN_SCRIPTS.map(({ code, pattern }) => ({
      code,
      count: characters.match(pattern)?.length ?? 0
    })).sort((first, second) => second.count - first.count);
    const dominantScript = scriptCounts[0];
    if (dominantScript && dominantScript.count >= 4 && dominantScript.count / letterCount >= 0.12) {
      return dominantScript.code;
    }

    const words = characters
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .match(/\p{L}+/gu) ?? [];
    const scores = Object.entries(LATIN_LANGUAGE_MARKERS)
      .map(([code, markers]) => ({
        code,
        score: words.reduce((count, word) => count + Number(markers.has(word)), 0)
      }))
      .sort((first, second) => second.score - first.score);
    const [best, second] = scores;
    return best.score >= 3 && best.score >= (second?.score ?? 0) + 2 ? best.code : null;
  }

  function makeLanguageSignal(code, allowedLanguages) {
    const languageName = LANGUAGE_NAMES[code] ?? `another language (${code})`;
    const allowedNames = allowedLanguages
      .map((allowedCode) => LANGUAGE_NAMES[allowedCode] ?? allowedCode)
      .filter((name, index, names) => names.indexOf(name) === index);
    return {
      level: "medium",
      title: `Page appears to use ${languageName}`,
      detail: `This is outside the selected familiar languages (${allowedNames.join(", ")}). A language mismatch is not proof of fraud, but can make a deceptive page harder to check. Verify the site through a trusted source before sharing information or paying.`
    };
  }

  function matchesRule(rule, text) {
    return text.split(/[.!?\n]+/).some((sentence) => {
      const credentialAdvice = /\b(?:never|don't|do not|shouldn't|should not|avoid)\s+(?:share|send|tell|reply with|provide|enter|confirm|verify)\b/i.test(sentence);
      const paymentAdvice = /\b(?:never|don't|do not|shouldn't|should not|avoid)\s+pay\b/i.test(sentence);
      const visaAdvice = /\b(?:never|don't|do not|shouldn't|should not|avoid)\b.{0,30}\b(?:work|accept employment|use)\b/i.test(sentence);
      if (rule.title === "Request for a secret code or password" && credentialAdvice) return false;
      if (rule.title === "Hard-to-reverse payment method mentioned" && paymentAdvice) return false;
      if (rule.title === "Tourist or visitor visa offered for work" && visaAdvice) return false;
      return rule.pattern.test(sentence);
    });
  }

  function getLocationSignals(text) {
    if (!RECRUITMENT_CONTEXT.test(text)) return [];
    const signals = [];
    const addLocationSignal = (location, category) => {
      if (!location.aliases.some((alias) =>
        new RegExp(`(?:^|[^\\p{L}])(?:${alias})(?:$|[^\\p{L}])`, "iu").test(text)
      )) return;
      signals.push({
        level: "medium",
        title: category === "hub"
          ? "Scam-hub location mentioned in a work or recruitment context"
          : "Trafficking-route location mentioned in a work or recruitment context",
        detail: `${location.name} appears in the local caution list. This does not mean every job there is fraudulent. Independently verify the employer, work authorization, travel route, and offer with DMW or the nearest Philippine Embassy before travelling or surrendering documents.`
      });
    };
    RISK_HUBS.forEach((location) => addLocationSignal(location, "hub"));
    ROUTE_LOCATIONS.forEach((location) => addLocationSignal(location, "route"));
    return signals;
  }

  function hasThirdCountryRecruitmentRoute(text) {
    if (!RECRUITMENT_CONTEXT.test(text)) return false;
    const sources = SOURCE_COUNTRIES.map((country) => country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    const destinations = RISK_HUBS.flatMap(({ aliases }) => aliases).join("|");
    const route = new RegExp(
      `\\bfrom\\s+(?:the\\s+)?(?:${sources})\\b.{0,100}\\bto\\s+(?:${destinations})\\b`,
      "i"
    );
    return route.test(text);
  }

  function analyze(text, links = [], options = {}) {
    const message = String(text ?? "").slice(0, 50000);
    const allLinks = [...new Set([...extractLinks(message), ...links.map(String)])].slice(0, 50);
    const allowedLanguages = new Set(
      (options?.allowedLanguages ?? getAllowedLanguages())
        .map(normalizeLanguageCode)
        .filter(Boolean)
    );
    const declaredLanguage = normalizeLanguageCode(options?.declaredLanguage);
    const detectedLanguage = detectTextLanguage(message);
    const signals = RULES
      .filter((rule) => matchesRule(rule, message))
      .map(({ level, title, detail }) => ({ level, title, detail }));
    const normalizedMessage = message.toLowerCase();
    const claimsPayout = /\b(?:compensation grant|grant relief|relief payout|payout grant|government grant|cash grant|unclaimed payout|compensation payout|recipient of (?:a |the )?(?:grant|payout)|contact (?:the )?(?:payout )?manager)\b/i.test(normalizedMessage);
    const usesFreeEmail = /(?:@(?:gmail|yahoo|outlook|hotmail|icloud|aol|proton(?:mail)?|zoho)\.(?:com|net|org)|@(?:[a-z0-9-]+\.)+(?:yahoo|googlemail)\.com|\b(?:gmail|yahoo|outlook|hotmail|icloud|aol|protonmail|zoho)\.(?:com|net|org)\b)/i.test(normalizedMessage);
    if (claimsPayout && usesFreeEmail) {
      signals.push({
        level: "high",
        title: "Payout claim uses a personal email account",
        detail: "A supposed grant or compensation manager is asking you to contact a personal free-email address. Legitimate agencies and financial organizations should provide independently verifiable official contact details."
      });
    }
    const impersonatesAuthority = /\b(?:fbi|federal bureau of investigation|irs|internal revenue service|immigration|customs|police|interpol|dea|dhs|cia)\b/i.test(normalizedMessage);
    const claimsUnexpectedFunds = /\b(?:unpaid funds?|unclaimed funds?|inherited funds?|inheritance funds?|release (?:of )?(?:your )?funds?|verify (?:your )?(?:beneficiary|funds?)|rightfully belong(?:s)? to you|held by (?:the )?(?:paying )?bank)\b/i.test(normalizedMessage);
    const requestsPersonalData = /\b(?:first name|middle name|last name|full name|age|occupation|marital status|telephone|fax|residential address|identity|identification)\b/i.test(normalizedMessage);
    if (impersonatesAuthority && claimsUnexpectedFunds && requestsPersonalData) {
      signals.push({
        level: "high",
        title: "Authority impersonation with a funds claim and identity request",
        detail: "Government agencies do not randomly offer to release funds by email and ask recipients to send identity details, age, occupation, or addresses. Verify the claim only through an independently found official channel."
      });
    }
    if (
      RECRUITMENT_CONTEXT.test(message) &&
      /\bfixers?\b/i.test(message) &&
      !/\b(?:fee|pay|send|transfer|gcash|processing|placement)\b.{0,60}\bfixers?\b|\bfixers?\b.{0,60}\b(?:fee|pay|send|transfer|gcash|processing|placement)\b/i.test(message)
    ) {
      signals.push({
        level: "medium",
        title: "Unofficial fixer mentioned in a recruitment context",
        detail: "A fixer or unofficial intermediary makes a job offer harder to verify. Confirm the recruiter, job order, and any payment instructions with DMW before proceeding."
      });
    }
    const recruitmentMentioned = /\b(?:recruiter|recruitment|recruitment agency|manpower agency|job order|placement agency|employment agency)\b/i.test(message);
    const hasLicenseNumber = /\b(?:dmw|poea)?\s*(?:license|licence)\s*(?:no\.?|number|#|:)\s*(?!not\b|none\b|n\/a\b|pending\b)[A-Z0-9][A-Z0-9/-]*\d[A-Z0-9/-]*\b/i.test(message);
    if (recruitmentMentioned && !hasLicenseNumber) {
      signals.push({
        level: "medium",
        title: "Recruiter license number not found in the message",
        detail: "A missing license number in a message does not prove the recruiter is unlicensed. Ask for the agency's exact name and license details, then verify them through DMW's official channels."
      });
    }
    if (hasThirdCountryRecruitmentRoute(message)) {
      signals.push({
        level: "high",
        title: "Third-country recruitment route described",
        detail: "A job or recruitment route from one country to another high-risk destination can expose workers to coercion or trafficking. Verify the employer, job order, work visa, travel plan, and recruiter with DMW before travelling."
      });
    }
    const salaryRange = /\b(?:US\$|\$|USD\s*)?1,?000\s*(?:-|–|to)\s*(?:US\$|\$|USD\s*)?1,?500\b.{0,24}\b(?:per month|monthly|\/month)\b|\b(?:per month|monthly|\/month)\b.{0,24}\b(?:US\$|\$|USD\s*)?1,?000\s*(?:-|–|to)\s*(?:US\$|\$|USD\s*)?1,?500\b/i.test(message);
    if (
      salaryRange &&
      /\b(?:facebook|instagram|telegram|whatsapp|messenger|social media)\b/i.test(message) &&
      RISK_HUBS.some(({ aliases }) => aliases.some((alias) =>
        new RegExp(`(?:^|[^\\p{L}])(?:${alias})(?:$|[^\\p{L}])`, "iu").test(message)
      ))
    ) {
      signals.push({
        level: "high",
        title: "High-salary social-media offer linked to a scam-hub location",
        detail: "A high monthly salary promoted through social media and tied to a scam-hub location deserves serious caution. Independently verify the company, job, visa, and travel arrangements with DMW before replying or travelling."
      });
    }
    signals.push(...getLocationSignals(message));
    const inspectedLinks = allLinks.map(inspectLink).filter(Boolean);
    inspectedLinks.forEach(({ signals: linkSignals }) => signals.push(...linkSignals));

    const languageEvidence = [...new Set([declaredLanguage, detectedLanguage].filter(Boolean))];
    languageEvidence
      .filter((language) => !allowedLanguages.has(language))
      .forEach((language) => signals.push(makeLanguageSignal(language, [...allowedLanguages])));

    const messageLinks = extractLinks(message);
    const prose = messageLinks.reduce((remaining, link) => remaining.replace(link, " "), message).trim();
    const proseLetterCount = prose.match(/\p{L}/gu)?.length ?? 0;
    if (messageLinks.length && proseLetterCount < 24 && !declaredLanguage && !detectedLanguage) {
      signals.push({
        level: "medium",
        title: "Site language cannot be checked from this URL alone",
        detail: "A URL does not reveal the page's language. Don't open an unfamiliar link just to test it; verify the destination through a trusted source. If the page is already open, use the toolbar scan to check its language."
      });
    }

    const uniqueSignals = [...new Map(signals.map((signal) => [`${signal.title}:${signal.detail}`, signal])).values()];
    const level = uniqueSignals.some((signal) => signal.level === "high")
      ? "high"
      : uniqueSignals.length
        ? "medium"
        : "low";

    return {
      level,
      title: level === "high"
        ? "High-risk red flags found"
        : level === "medium"
          ? "Some red flags to check"
          : "No obvious red flags found",
      summary: level === "low"
        ? "This check did not find common warning signs. That does not prove the message or link is safe."
        : "Pause before replying, sharing information, clicking, or sending money. Verify the sender independently.",
      signals: uniqueSignals,
      links: inspectedLinks.map(({ hostname }) => hostname)
    };
  }

  function render(container, result) {
    container.replaceChildren();
    const summary = document.createElement("div");
    summary.className = `scan-summary scan-${result.level}`;
    const heading = document.createElement("strong");
    heading.textContent = result.title;
    const explanation = document.createElement("p");
    explanation.textContent = result.summary;
    summary.append(heading, explanation);
    container.appendChild(summary);

    if (result.signals.length) {
      const list = document.createElement("ul");
      list.className = "scan-signal-list";
      result.signals.forEach(({ level, title, detail }) => {
        const item = document.createElement("li");
        item.className = `scan-signal signal-${level}`;
        const signalTitle = document.createElement("strong");
        signalTitle.textContent = title;
        const signalDetail = document.createElement("span");
        signalDetail.textContent = detail;
        item.append(signalTitle, signalDetail);
        list.appendChild(item);
      });
      container.appendChild(list);
    }

    if (result.links.length) {
      const linkNote = document.createElement("p");
      linkNote.className = "scan-link-note";
      linkNote.textContent = `Checked link domain${result.links.length === 1 ? "" : "s"}: ${result.links.join(", ")}`;
      container.appendChild(linkNote);
    }
  }

  globalThis.OFWScamCheck = {
    analyze,
    getLocationSignals,
    getAllowedLanguages,
    render,
    resolveDestinationId
  };
})();
