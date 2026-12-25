const NEWS_FEEDS = [
  {
    name: "Inquirer",
    url: "https://newsinfo.inquirer.net/feed",
    hosts: new Set(["newsinfo.inquirer.net", "www.inquirer.net", "inquirer.net"])
  },
  {
    name: "Rappler",
    url: "https://www.rappler.com/feed/",
    hosts: new Set(["www.rappler.com", "rappler.com"])
  },
  {
    name: "Philstar",
    url: "https://www.philstar.com/rss/headlines",
    hosts: new Set(["www.philstar.com", "philstar.com"])
  }
];

const NEWS_TOPICS = [
  { id: "latest", limit: 6 },
  { id: "ofw", limit: 5, terms: /\bofw\b|overseas filipin|migrant|remittance|seafarer|foreign worker|deployment abroad|labor migration/i },
  { id: "economy", limit: 5, terms: /economy|economic|business|peso|inflation|cost of living|prices?|wages?|salary|bank(?:s|ing)?|remittance|trade|investment/i },
  { id: "safety", limit: 5, terms: /weather|typhoon|storm|earthquake|flood|disaster|eruption|fire|rescue|public safety|emergency/i },
  { id: "community", limit: 5, terms: /health|hospital|education|school|university|community|culture|transport|housing|agriculture/i }
];

const newsStatus = document.getElementById("news-status");
const refreshButton = document.getElementById("news-refresh");
const feedStatusList = document.getElementById("news-feed-status");
const updatedAt = document.getElementById("news-updated-at");

function getXmlText(element, tagName) {
  return element.getElementsByTagName(tagName)[0]?.textContent?.trim() ?? "";
}

function decodeHtmlEntities(text) {
  const named = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: "\""
  };
  return text.replace(/&(#x[\da-f]+|#\d+|amp|apos|gt|lt|nbsp|quot);/gi, (entity, value) => {
    if (value.startsWith("#x")) {
      const codePoint = Number.parseInt(value.slice(2), 16);
      return isSafeCodePoint(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }
    if (value.startsWith("#")) {
      const codePoint = Number.parseInt(value.slice(1), 10);
      return isSafeCodePoint(codePoint) ? String.fromCodePoint(codePoint) : entity;
    }
    return named[value.toLowerCase()] ?? entity;
  });
}

function isSafeCodePoint(codePoint) {
  return Number.isInteger(codePoint) &&
    codePoint > 0 &&
    codePoint <= 0x10ffff &&
    !(codePoint >= 0xd800 && codePoint <= 0xdfff);
}

function cleanFeedText(value) {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function truncateExcerpt(value, maxLength = 260) {
  if (value.length <= maxLength) return value;
  const shortened = value.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 150 ? lastSpace : maxLength - 1).trimEnd()}…`;
}

function getSafeArticleUrl(value, allowedHosts) {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      !allowedHosts.has(url.hostname.toLowerCase()) ||
      url.port ||
      url.username ||
      url.password
    ) {
      return null;
    }
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

function parseFeed(xmlText, feed) {
  const parsed = new DOMParser().parseFromString(xmlText, "application/xml");
  if (parsed.querySelector("parsererror")) {
    throw new Error(`${feed.name} returned invalid RSS.`);
  }

  return Array.from(parsed.getElementsByTagName("item"))
    .slice(0, 40)
    .map((item) => {
      const title = cleanFeedText(getXmlText(item, "title"));
      const url = getSafeArticleUrl(getXmlText(item, "link"), feed.hosts);
      const description = cleanFeedText(getXmlText(item, "description"));
      const published = getXmlText(item, "pubDate");
      const categories = Array.from(item.getElementsByTagName("category"))
        .map((category) => cleanFeedText(category.textContent ?? ""))
        .join(" ");

      if (!title || !url) return null;
      const publishedDate = published ? new Date(published) : null;
      return {
        title,
        url,
        excerpt: description ? truncateExcerpt(description) : "",
        publishedDate: publishedDate && !Number.isNaN(publishedDate.getTime()) ? publishedDate : null,
        source: feed.name,
        topicText: `${title} ${description} ${categories}`
      };
    })
    .filter(Boolean);
}

async function fetchFeed(feed) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(feed.url, {
      cache: "no-store",
      credentials: "omit",
      signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(`${feed.name} feed returned HTTP ${response.status}.`);
    }
    return parseFeed(await response.text(), feed);
  } finally {
    clearTimeout(timeout);
  }
}

function renderStory(story) {
  const item = document.createElement("li");
  item.className = "news-story";

  const link = document.createElement("a");
  link.className = "news-story-title";
  link.href = story.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = story.title;

  const metadata = document.createElement("p");
  metadata.className = "news-story-meta";
  const dateText = story.publishedDate
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(story.publishedDate)
    : "Date not provided";
  metadata.textContent = `${story.source} · ${dateText}`;

  item.append(link, metadata);
  if (story.excerpt && story.excerpt.toLowerCase() !== story.title.toLowerCase()) {
    const excerpt = document.createElement("p");
    excerpt.className = "news-story-excerpt";
    excerpt.textContent = story.excerpt;
    item.append(excerpt);
  } else {
    const unavailable = document.createElement("p");
    unavailable.className = "news-story-excerpt news-story-excerpt--missing";
    unavailable.textContent = "The publisher feed did not provide a separate summary.";
    item.append(unavailable);
  }
  return item;
}

function renderTopic(topic, stories) {
  const list = document.getElementById(`news-${topic.id}`);
  const empty = document.getElementById(`news-${topic.id}-empty`);
  const matching = topic.terms
    ? stories.filter((story) => topic.terms.test(story.topicText))
    : stories;
  const items = matching.slice(0, topic.limit);

  list.replaceChildren(...items.map(renderStory));
  empty.hidden = items.length > 0;
}

function renderFeedStatuses(results) {
  feedStatusList.replaceChildren();
  for (const result of results) {
    const item = document.createElement("li");
    const count = result.stories.length;
    item.textContent = result.error
      ? `${result.feed.name}: unavailable`
      : `${result.feed.name}: ${count} ${count === 1 ? "story" : "stories"} loaded`;
    feedStatusList.append(item);
  }
}

async function refreshNews() {
  refreshButton.disabled = true;
  newsStatus.textContent = "Loading publisher feeds...";
  try {
    const results = await Promise.all(NEWS_FEEDS.map(async (feed) => {
      try {
        return { feed, stories: await fetchFeed(feed), error: null };
      } catch (error) {
        console.error(`Could not load ${feed.name} news feed:`, error);
        return { feed, stories: [], error };
      }
    }));
    const available = results.filter((result) => !result.error);
    const stories = available
      .flatMap((result) => result.stories)
      .sort((left, right) => (right.publishedDate?.getTime() ?? 0) - (left.publishedDate?.getTime() ?? 0));

    for (const topic of NEWS_TOPICS) {
      renderTopic(topic, stories);
    }
    renderFeedStatuses(results);

    if (available.length === 0) {
      newsStatus.textContent = "News feeds could not be reached. Check your connection and try again.";
    } else if (available.length < NEWS_FEEDS.length) {
      newsStatus.textContent = "News updated from available publishers; some feeds could not be reached.";
    } else {
      newsStatus.textContent = "News updated from the selected publishers.";
    }

    const now = new Date();
    updatedAt.dateTime = now.toISOString();
    updatedAt.textContent = new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(now);
  } catch (error) {
    console.error("Could not display news stories:", error);
    newsStatus.textContent = "News could not be displayed. Please try refreshing.";
  } finally {
    refreshButton.disabled = false;
  }
}

refreshButton.addEventListener("click", () => {
  void refreshNews();
});

void refreshNews();
