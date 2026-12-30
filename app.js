"use strict";

const $ = selector => document.querySelector(selector);
const games = new Map();
const gameList = $("#games");
const template = $("#game-template");
const modeSelect = $("#mode");
const count = $("#count");
const search = $("#q");
const searchButton = $("#find");
const empty = $("#empty");
const catalogStatus = $("#results-status");
const details = $("#details");
const dashboardUrl = $('link[rel="canonical"]').href;
const storagePrefix = "games-dashboard.";
let category = "all";
let favorites = new Set();

function savePreference(key, value) {
  try {
    localStorage.setItem(storagePrefix + key, value);
  } catch {
    // Keep the selection usable for this visit even when storage is disabled.
  }
}

function readFavorites(value) {
  try {
    const ids = JSON.parse(value);
    if (Array.isArray(ids)) return new Set(ids.filter(id => typeof id === "string"));
  } catch {
    // Ignore malformed preferences without losing access to the library.
  }
  return new Set();
}

function setTheme(night) {
  document.documentElement.dataset.theme = night ? "night" : "day";
  $("#theme").setAttribute("aria-checked", String(night));
  $("#theme").title = night ? "Switch to daylight" : "Switch to evening";
  $('meta[name="theme-color"]').content = night ? "#0d2229" : "#f8f9f6";
}

setTheme(document.documentElement.dataset.theme === "night");
$("#theme").addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme !== "night");
  savePreference("theme", document.documentElement.dataset.theme);
});

try {
  favorites = readFavorites(localStorage.getItem(storagePrefix + "favorites"));
} catch {
  // Session-only favorites are still available.
}

window.addEventListener("storage", event => {
  if (event.key === storagePrefix + "theme") setTheme(event.newValue === "night");
  if (event.key !== storagePrefix + "favorites") return;
  favorites = readFavorites(event.newValue);
  for (const button of gameList.querySelectorAll("[data-fav]")) {
    button.setAttribute("aria-pressed", String(favorites.has(button.dataset.fav)));
  }
  if (games.size) showGames();
});

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "ico i-" + name);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#i-" + name);
  svg.append(use);
  return svg;
}

function openDialog(dialog) {
  if (dialog.open) return;
  dialog.showModal();
  document.documentElement.classList.add("modal-open");
  dialog.scrollTop = 0;
}

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("close", () => {
    if (!$("dialog[open]")) document.documentElement.classList.remove("modal-open");
  });
  if (dialog.id === "update-dialog") continue;
  dialog.addEventListener("click", event => {
    if (event.target.closest("[data-close]")) dialog.close();
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
}

function launchUrl(game) {
  const url = new URL(game.playUrl);
  // The branded redirects preserve fragments even when they drop query parameters.
  if (!url.hash) url.hash = "from=games-dashboard";
  return url.href;
}

function setCover(scene, game) {
  const artwork = document.getElementById("art-" + game.id);
  if (scene.closest("dialog")) scene.dataset.game = game.id;
  scene.style.backgroundImage = game.cover ? "url(" + JSON.stringify(game.cover) + ")" : "";
  scene.replaceChildren();
  if (artwork) {
    scene.append(artwork.content.cloneNode(true));
  } else if (!game.cover) {
    const fallback = new Image();
    fallback.alt = "";
    fallback.className = "fallback";
    fallback.src = game.icon;
    scene.append(fallback);
  }
}

// Summarize the modes on the card. The complete list stays in search and Details.
const modeLabels = {
  "Solo vs AI": "Solo", "Time trial": "Solo", "Online PvP": "Online",
  "Local PvP": "Local", "One-phone co-op": "Co-op", "Private room co-op": "Online",
  "Solo word search": "Word search"
};

function makeCard(game) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.game = game.id;
  setCover(card.querySelector(".scene"), game);
  const heading = card.querySelector("h3");
  heading.textContent = game.title;
  heading.id = "title-" + game.id;
  card.setAttribute("aria-labelledby", heading.id);
  card.querySelector(".body p").textContent = game.summary || game.description;
  const tags = card.querySelector(".tags");
  const labels = new Set(game.modes.map(mode => modeLabels[mode] || mode));
  for (const label of labels) {
    const tag = document.createElement("span");
    const symbol = label === "Online" ? "globe" : /^(Solo|Word)/.test(label) ? "solo" : "people";
    tag.append(icon(symbol), label);
    tags.append(tag);
  }
  const favorite = card.querySelector(".favorite");
  favorite.dataset.fav = game.id;
  favorite.setAttribute("aria-label", "Favorite " + game.title);
  favorite.setAttribute("aria-pressed", String(favorites.has(game.id)));
  const play = card.querySelector(".play");
  play.href = launchUrl(game);
  play.setAttribute("aria-label", "Play " + game.title);
  const info = card.querySelector(".details");
  info.dataset.info = game.id;
  info.setAttribute("aria-label", "Details for " + game.title);
  return card;
}

function fillList(list, labels) {
  list.replaceChildren();
  for (const text of labels) {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  }
}

function showDetails(game) {
  setCover(details.querySelector(".scene"), game);
  $("#details-title img").src = game.icon;
  $("#details-title span").textContent = game.title;
  details.querySelector(".description").textContent = game.description;
  fillList(details.querySelector(".modes"), game.modes);
  details.querySelector(".joining").hidden = !game.onlineJoin?.length;
  fillList(details.querySelector(".join-options"), game.onlineJoin || []);
  const play = details.querySelector(".primary");
  play.href = launchUrl(game);
  play.querySelector("span").textContent = "Play " + game.title;
  const source = details.querySelector(".source");
  source.href = game.repositoryUrl;
  source.setAttribute("aria-label", "Source for " + game.title);
  openDialog(details);
}

function matchesCategory(game) {
  switch (category) {
    case "favorites": return favorites.has(game.id);
    case "solo": return game.modes.some(mode => mode.startsWith("Solo") || mode === "Time trial");
    case "together": return game.modes.some(mode => /Local|Online|co-op/.test(mode));
    default: return true;
  }
}

function showGames() {
  if (!games.size) return;
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  let total = 0;
  for (const card of gameList.children) {
    const game = games.get(card.dataset.game);
    card.hidden = !matchesCategory(game) ||
      (modeSelect.value !== "" && !game.modes.includes(modeSelect.value)) ||
      !terms.every(term => game.searchText.includes(term));
    if (!card.hidden) total++;
  }
  count.textContent = total;
  count.hidden = false;
  catalogStatus.textContent = total + (total === 1 ? " game shown." : " games shown.");
  empty.hidden = total > 0;
  if (!total) {
    const noneSaved = category === "favorites" && ![...favorites].some(id => games.has(id));
    $(".empty-icon").replaceChildren(icon(noneSaved ? "heart" : "search"));
    $("#empty h3").textContent = noneSaved ? "Your favorites will appear here" : "No games found";
    $("#empty p").textContent = noneSaved ? "Tap the heart on a game to save it on this device." : "Try a different name or play mode.";
  }
}

function selectCategory(value) {
  category = value;
  for (const button of document.querySelectorAll("[data-category]")) {
    button.setAttribute("aria-pressed", String(button.dataset.category === category));
  }
  showGames();
}

function clearSearch() {
  search.value = "";
  modeSelect.value = "";
}

function toggleSearch(open) {
  $("#search-row").hidden = !open;
  searchButton.setAttribute("aria-expanded", String(open));
  if (open) search.focus();
  else {
    clearSearch();
    showGames();
    searchButton.focus({ preventScroll: true });
  }
}

function toggleFavorite(button) {
  const id = button.dataset.fav;
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  savePreference("favorites", JSON.stringify([...favorites]));
  button.setAttribute("aria-pressed", String(favorites.has(id)));
  showGames();
  if (category === "favorites" && !favorites.has(id)) {
    ($(".card:not([hidden]) .favorite") || $("#show-all")).focus({ preventScroll: true });
  }
}

document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.fav) toggleFavorite(button);
  if (games.has(button.dataset.info)) showDetails(games.get(button.dataset.info));
  if (button.dataset.category) selectCategory(button.dataset.category);
});
searchButton.addEventListener("click", () => toggleSearch($("#search-row").hidden));
search.addEventListener("input", showGames);
modeSelect.addEventListener("change", showGames);
$("#clear-filter").addEventListener("click", () => {
  clearSearch();
  showGames();
  search.focus();
});
$("#show-all").addEventListener("click", () => {
  clearSearch();
  selectCategory("all");
  $("[data-category=all]").focus();
});
$("#search-row").addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    toggleSearch(false);
  }
});

async function loadCatalog() {
  gameList.setAttribute("aria-busy", "true");
  $("#load-error").hidden = true;
  catalogStatus.textContent = "Loading games…";
  try {
    const response = await fetch("./catalog.json");
    if (!response.ok) throw new Error("Game library unavailable");
    const catalog = await response.json();
    const cards = document.createDocumentFragment();
    const modes = new Set();
    games.clear();
    for (const game of catalog) {
      game.searchText = [game.title, game.description, game.summary, ...game.modes].join(" ").toLowerCase();
      games.set(game.id, game);
      for (const mode of game.modes) modes.add(mode);
      cards.append(makeCard(game));
    }
    if (!games.size) throw new Error("Empty game catalog");
    modeSelect.replaceChildren(new Option("All play modes", ""));
    for (const mode of modes) modeSelect.add(new Option(mode, mode));
    gameList.replaceChildren(cards);
    $(".story-link").disabled = !games.has("glow-words");
    showGames();
  } catch {
    games.clear();
    catalogStatus.textContent = "";
    $("#load-error").hidden = false;
  } finally {
    gameList.removeAttribute("aria-busy");
  }
}

$("#retry").addEventListener("click", loadCatalog);
loadCatalog();

// Installation and sharing belong to the dashboard, never to the active game.
const installButton = $("#install");
const installStatus = $("#install-status");
const installHelp = $("#install-modal");
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const android = /Android/i.test(navigator.userAgent);
const framed = window.self !== window.top;
const standalone = window.matchMedia("(display-mode: standalone)");
const dashboardLaunch = new URLSearchParams(location.search).get("launch") === "dashboard";
let installPrompt;
let installed = false;
let listedAsInstalled = false;
let nativeInstallFailed = false;
let installing = false;

$("#install-directions").textContent = appleMobile
  ? "Open the dashboard in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered, then tap Add."
  : android
    ? "Open the dashboard in Chrome. In the ⋮ menu, choose Install app or Add to Home screen, then Install."
    : "Choose the install icon in your browser’s address bar or the install option in its menu. In Safari on Mac, choose File → Add to Dock.";

function canInstall() {
  return !framed && (Boolean(installPrompt) ||
    (window.isSecureContext && !nativeInstallFailed && typeof navigator.install === "function"));
}

function updateInstallButton() {
  const inApp = !framed && (navigator.standalone === true || (dashboardLaunch && standalone.matches));
  installButton.hidden = installed || listedAsInstalled || inApp;
  installButton.disabled = installing;
  installButton.setAttribute("aria-label", canInstall() ? "Install app" : "Install app instructions");
  if (installButton.hidden && installHelp.open) installHelp.close();
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
  updateInstallButton();
});
window.addEventListener("appinstalled", () => {
  installed = true;
  installPrompt = undefined;
  installStatus.textContent = "Games Dashboard is installed.";
  updateInstallButton();
});
standalone.addEventListener("change", updateInstallButton);
updateInstallButton();

async function checkDashboardInstallation() {
  if (typeof navigator.getInstalledRelatedApps !== "function") return;
  try {
    const manifest = $('link[rel="manifest"]').href;
    const id = new URL("./", manifest).href;
    const apps = await navigator.getInstalledRelatedApps();
    listedAsInstalled = apps.some(app => {
      if (app.platform !== "webapp") return false;
      try {
        if (app.id) return new URL(app.id, location.origin).href === id;
        return app.url && new URL(app.url, id).href === manifest;
      } catch {
        return false;
      }
    });
    updateInstallButton();
  } catch {
    // Some embedded browsers restrict this lookup. Installation help remains available.
  }
}
checkDashboardInstallation();
window.addEventListener("focus", checkDashboardInstallation);

installButton.addEventListener("click", async () => {
  if (installing) return;
  if (!canInstall()) {
    openDialog(installHelp);
    return;
  }
  installing = true;
  installStatus.textContent = "";
  updateInstallButton();
  try {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = undefined;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") installed = true;
    } else {
      await navigator.install();
      installed = true;
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      nativeInstallFailed = true;
      openDialog(installHelp);
    }
  } finally {
    installing = false;
    updateInstallButton();
  }
});

const shareLink = $("#share-link");
const shareStatus = $("#copy-status");
shareLink.value = dashboardUrl;
$("#share").hidden = false;
$("#share").addEventListener("click", () => {
  $("#native").hidden = typeof navigator.share !== "function";
  shareStatus.textContent = "";
  openDialog($("#share-modal"));
});

shareLink.addEventListener("click", () => shareLink.select());
$("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(dashboardUrl);
    shareStatus.textContent = "Dashboard link copied.";
  } catch {
    shareLink.focus();
    shareLink.select();
    shareStatus.textContent = "Copy the selected address.";
  }
});
$("#native").addEventListener("click", async () => {
  try {
    await navigator.share({ title: document.title, url: dashboardUrl });
  } catch (error) {
    if (error.name !== "AbortError") shareStatus.textContent = "Use Copy link to share instead.";
  }
});

function watchUpdates(registration) {
  if (!registration) return; // Some embedded browsers suppress service worker registration.
  const workers = navigator.serviceWorker;
  const dialog = document.querySelector("#update-dialog");
  const detail = document.querySelector("#update-detail");
  const apply = document.querySelector("#apply-update");
  const check = document.querySelector("#check-update");
  const status = document.querySelector("#update-status");
  const description = detail.textContent;
  let pageController = workers.controller;
  let offeredWorker;
  let checking = false;
  let retryTimer;

  function availableUpdate() {
    if (registration.active && registration.waiting) return registration.waiting;
    // Another window can activate an update while this page is still showing the old UI.
    return pageController && workers.controller !== pageController ? workers.controller : null;
  }

  function showUpdate(force = false) {
    const worker = availableUpdate();
    if (!worker) return false;
    check.textContent = "Update available";
    status.textContent = "";
    if (!document.hidden && !$("dialog[open]") && (force || worker !== offeredWorker)) {
      offeredWorker = worker;
      detail.textContent = description;
      openDialog(dialog);
    }
    return true;
  }

  function watchInstall() {
    const worker = registration.installing;
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed") showUpdate();
      if (worker.state === "redundant" && !availableUpdate() && status.textContent) {
        status.textContent = "The update couldn’t finish. Try checking again.";
      }
    });
  }

  async function checkForUpdates(manual = false) {
    if (document.hidden || showUpdate(manual)) return;
    if (manual) status.textContent = "Checking for updates…";
    if (checking || registration.installing) return;
    if (!navigator.onLine) {
      if (manual) status.textContent = "Connect to the internet to check for updates.";
      return;
    }
    checking = true;
    try {
      await registration.update();
      if (!showUpdate(manual) && !registration.installing && status.textContent) {
        status.textContent = "Games Dashboard is up to date.";
      }
    } catch {
      if (status.textContent) status.textContent = "Couldn’t check for updates. Try again when connected.";
    } finally {
      checking = false;
    }
  }

  workers.addEventListener("controllerchange", () => {
    if (!pageController) {
      pageController = workers.controller;
      if (!availableUpdate()) status.textContent = "";
      return;
    }
    if (apply.disabled) {
      clearTimeout(retryTimer);
      window.location.reload();
    } else {
      showUpdate();
    }
  });

  apply.addEventListener("click", () => {
    const waiting = registration.waiting;
    if (!waiting) {
      window.location.reload();
      return;
    }
    apply.disabled = true;
    detail.textContent = "Applying the update…";
    retryTimer = setTimeout(() => {
      apply.disabled = false;
      detail.textContent = "The update hasn’t finished. Try Update now again.";
    }, 15000);
    waiting.postMessage({ type: "APPLY_DASHBOARD_UPDATE" });
  });

  // Wait for a game, install or share dialog to close before offering an update.
  for (const panel of document.querySelectorAll("dialog")) {
    if (panel !== dialog) panel.addEventListener("close", () => showUpdate());
  }
  registration.addEventListener("updatefound", watchInstall);
  watchInstall();
  check.addEventListener("click", () => checkForUpdates(true));
  const checkOnReturn = () => checkForUpdates();
  document.addEventListener("visibilitychange", checkOnReturn);
  window.addEventListener("focus", checkOnReturn);
  window.addEventListener("online", checkOnReturn);
  window.setInterval(checkOnReturn, 5 * 60 * 1000);
  document.querySelector("#update-tools").hidden = false;
  checkForUpdates();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" }).then(watchUpdates).catch(error => {
    console.error("Offline browsing could not be enabled.", error);
  });
}
