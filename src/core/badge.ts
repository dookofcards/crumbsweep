import { domainForUrl } from "./domain.ts";
import { getDomainStats, getStats } from "./cleaner.ts";
import { listStatusFor, type ListType } from "./lists.ts";
import { getPauseState } from "../shared/pause.ts";
import { getSettings } from "../shared/settings.ts";

const ACCENT = "#d97706";
const PAUSED_GREY = "#6b7280";

function format(count: number): string {
  if (count <= 0) return "";
  if (count > 999) return `${Math.floor(count / 1000)}k+`;
  return String(count);
}

/** Toolbar icon files per list. Unlisted sites keep the manifest default. */
export function iconPathFor(status: ListType | null): Record<string, string> {
  const prefix = status === null ? "icons/icon" : `icons/icon-${status === "white" ? "white" : "grey"}-`;
  return Object.fromEntries(
    [16, 32, 48, 128].map((size) => [String(size), `${prefix}${size}.png`]),
  );
}

/**
 * Colours the toolbar icon by how the active tab's site is listed:
 * whitelist = green, greylist = yellow, unlisted = the default cookie.
 */
async function updateIcon(): Promise<void> {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    const domain = domainForUrl(tab?.url);
    const status = domain === null ? null : await listStatusFor(domain);
    await chrome.action.setIcon({ path: iconPathFor(status) });
  } catch {
    // an icon problem must never break the badge or sweeping
  }
}

/** Recomputes the toolbar badge from settings, pause state, and stats. */
export async function updateBadge(): Promise<void> {
  await updateIcon();
  const pause = await getPauseState();
  if (pause.paused) {
    await chrome.action.setBadgeBackgroundColor({ color: PAUSED_GREY });
    await chrome.action.setBadgeText({ text: "II" });
    return;
  }
  const settings = await getSettings();
  let text = "";
  if (settings.badgeMode === "today") {
    text = format((await getStats()).today);
  } else if (settings.badgeMode === "site") {
    const [tab] = await chrome.tabs.query({
      active: true,
      lastFocusedWindow: true,
    });
    const domain = domainForUrl(tab?.url);
    if (domain !== null) {
      text = format((await getDomainStats())[domain] ?? 0);
    }
  }
  await chrome.action.setBadgeBackgroundColor({ color: ACCENT });
  await chrome.action.setBadgeText({ text });
}
