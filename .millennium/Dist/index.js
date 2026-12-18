const MILLENNIUM_IS_CLIENT_MODULE = true;
const pluginName = "download-tools";
function InitializePlugins() {
    var _a, _b;
    /**
     * This function is called n times depending on n plugin count,
     * Create the plugin list if it wasn't already created
     */
    (_a = (window.PLUGIN_LIST || (window.PLUGIN_LIST = {})))[pluginName] || (_a[pluginName] = {});
    (_b = (window.MILLENNIUM_PLUGIN_SETTINGS_STORE || (window.MILLENNIUM_PLUGIN_SETTINGS_STORE = {})))[pluginName] || (_b[pluginName] = {});
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS || (window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS = {});
    /**
     * Accepted IPC message types from Millennium backend.
     */
    let IPCType;
    (function (IPCType) {
        IPCType[IPCType["CallServerMethod"] = 0] = "CallServerMethod";
    })(IPCType || (IPCType = {}));
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    let IPCMessageId = `Millennium.Internal.IPC.[${pluginName}]`;
    let isClientModule = MILLENNIUM_IS_CLIENT_MODULE;
    const ComponentTypeMap = {
        DropDown: ['string', 'number', 'boolean'],
        NumberTextInput: ['number'],
        StringTextInput: ['string'],
        FloatTextInput: ['number'],
        CheckBox: ['boolean'],
        NumberSlider: ['number'],
        FloatSlider: ['number'],
    };
    MillenniumStore.ignoreProxyFlag = false;
    function DelegateToBackend(pluginName, name, value) {
        return MILLENNIUM_BACKEND_IPC.postMessage(IPCType.CallServerMethod, {
            pluginName,
            methodName: '__builtins__.__update_settings_value__',
            argumentList: { name, value },
        });
    }
    async function ClientInitializeIPC() {
        /** Wait for the MainWindowBrowser to not be undefined */
        while (typeof MainWindowBrowserManager === 'undefined') {
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
        MainWindowBrowserManager?.m_browser?.on('message', (messageId, data) => {
            if (messageId !== IPCMessageId) {
                return;
            }
            const { name, value } = JSON.parse(data);
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[name] = value;
            DelegateToBackend(pluginName, name, value);
            MillenniumStore.ignoreProxyFlag = false;
        });
    }
    if (isClientModule) {
        ClientInitializeIPC();
    }
    const StartSettingPropagation = (name, value) => {
        if (MillenniumStore.ignoreProxyFlag) {
            return;
        }
        if (isClientModule) {
            DelegateToBackend(pluginName, name, value);
            /** If the browser doesn't exist yet, no use sending anything to it. */
            if (typeof MainWindowBrowserManager !== 'undefined') {
                MainWindowBrowserManager?.m_browser?.PostMessage(IPCMessageId, JSON.stringify({ name, value }));
            }
        }
        else {
            /** Send the message to the SharedJSContext */
            SteamClient.BrowserView.PostMessageToParent(IPCMessageId, JSON.stringify({ name, value }));
        }
    };
    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    const DefinePluginSetting = (obj) => {
        return new Proxy(obj, {
            set(target, property, value) {
                if (!(property in target)) {
                    throw new TypeError(`Property ${String(property)} does not exist on plugin settings`);
                }
                const settingType = ComponentTypeMap[target[property].type];
                const range = target[property]?.range;
                /** Clamp the value between the given range */
                if (settingType.includes('number') && typeof value === 'number') {
                    if (range) {
                        value = clamp(value, range[0], range[1]);
                    }
                    value || (value = 0); // Fallback to 0 if the value is undefined or null
                }
                /** Check if the value is of the proper type */
                if (!settingType.includes(typeof value)) {
                    throw new TypeError(`Expected ${settingType.join(' or ')}, got ${typeof value}`);
                }
                target[property].value = value;
                StartSettingPropagation(String(property), value);
                return true;
            },
            get(target, property) {
                if (property === '__raw_get_internals__') {
                    return target;
                }
                if (property in target) {
                    return target[property].value;
                }
                return undefined;
            },
        });
    };
    MillenniumStore.DefinePluginSetting = DefinePluginSetting;
    MillenniumStore.settingsStore = DefinePluginSetting({});
}
InitializePlugins()
const __call_server_method__ = (methodName, kwargs) => Millennium.callServerMethod(pluginName, methodName, kwargs)
function __wrapped_callable__(route) {
    if (route.startsWith('webkit:')) {
        return MILLENNIUM_API.callable((methodName, kwargs) => MILLENNIUM_API.__INTERNAL_CALL_WEBKIT_METHOD__(pluginName, methodName, kwargs), route.replace(/^webkit:/, ''));
    }
    return MILLENNIUM_API.callable(__call_server_method__, route);
}
let PluginEntryPointMain = function() { var millennium_main = (function (exports, client) {
var __da = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // frontend/index.tsx
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });
  var MILLENNIUM_API = window.MILLENNIUM_API;
  var { definePlugin, IconsModule } = MILLENNIUM_API;
  var { useState } = window.SP_REACT;
  var ReactDOM = window.SP_REACTDOM;
  var CLIENT = "0";
  var QUEUE_DELAY_MS = 300;
  var RETRY_MS = 4e3;
  var MAX_TRIES = 3;
  var FORGET_AFTER_MS = 7 * 24 * 3600 * 1e3;
  var SEED_WINDOW_MS = 2e4;
  var AUTO_KEY = "download-all:auto-queue";
  var TRASH_KEY = "download-all:trash-buttons";
  var HELD_KEY = "download-all:held-apps";
  var SEEDED_KEY = "download-all:held-seeded";
  var TOTALS_KEY = "download-all:queue-totals";
  var DISK_KEY = "download-all:disk-warning";
  var SORT_KEY = "download-all:queue-sort";
  var STYLE_ID = "download-all-style";
  var DISK_REFRESH_MS = 3e4;
  var flag = (key) => () => {
    try {
      return localStorage.getItem(key) !== "off";
    } catch {
      return true;
    }
  };
  var setFlag = (key) => (on) => {
    try {
      localStorage.setItem(key, on ? "on" : "off");
    } catch {
    }
  };
  var autoEnabled = flag(AUTO_KEY);
  var trashEnabled = flag(TRASH_KEY);
  var totalsEnabled = flag(TOTALS_KEY);
  var diskEnabled = flag(DISK_KEY);
  var sortEnabled = flag(SORT_KEY);
  var OPTIONS = [
    { key: AUTO_KEY, label: "Auto-queue Scheduled and Unscheduled", description: "Queue Scheduled and Unscheduled games behind whatever is downloading. Games you moved there yourself are left alone." },
    { key: TRASH_KEY, label: "Cancel and delete buttons", description: "Show a trash button on downloads that cancels them and deletes what was installed. Steam asks you to confirm the delete." },
    { key: TOTALS_KEY, label: "Queue totals", description: "Show how much is left to download, and roughly how long it will take, at the top of the Downloads page." },
    { key: DISK_KEY, label: "Disk-space warning", description: "Warn next to the queue totals when the queue is bigger than the free space in your default Steam library folder." },
    { key: SORT_KEY, label: "Queue sorting", description: "Show a button that reorders Up Next with the smallest downloads first." }
  ];
  var SettingsContent = () => {
    const [, redraw] = useState(0);
    const { Field, Toggle, DialogControlsSection, DialogControlsSectionHeader } = MILLENNIUM_API;
    return /* @__PURE__ */ window.SP_REACT.createElement(DialogControlsSection, null, /* @__PURE__ */ window.SP_REACT.createElement(DialogControlsSectionHeader, null, "Downloads"), OPTIONS.map((o) => /* @__PURE__ */ window.SP_REACT.createElement(Field, { key: o.key, label: o.label, description: o.description, bottomSeparator: "standard" }, /* @__PURE__ */ window.SP_REACT.createElement(
      Toggle,
      {
        value: flag(o.key)(),
        onChange: (on) => {
          setFlag(o.key)(on);
          redraw((n) => n + 1);
        }
      }
    ))));
  };
  var items = [];
  var inQueue = (i) => !i.completed && (i.queue_index ?? -1) >= 0;
  var waiting = (i) => !i.completed && (i.queue_index ?? -1) < 0;
  var log = window.__downloadAllLog__ = [];
  var note = (m) => {
    log.push((/* @__PURE__ */ new Date()).toISOString().slice(11, 19) + " " + m);
    if (log.length > 50) log.shift();
  };
  function loadHeld() {
    try {
      return new Map(Object.entries(JSON.parse(localStorage.getItem(HELD_KEY) ?? "{}")).map(([k, v]) => [Number(k), v]));
    } catch {
      return /* @__PURE__ */ new Map();
    }
  }
  var held = loadHeld();
  var startedAt = Date.now();
  var heldDirty = false;
  var seeded = (() => {
    try {
      return localStorage.getItem(SEEDED_KEY) === "1";
    } catch {
      return true;
    }
  })();
  function saveHeld() {
    if (!heldDirty) return;
    heldDirty = false;
    try {
      localStorage.setItem(HELD_KEY, JSON.stringify(Object.fromEntries(held)));
    } catch {
    }
  }
  function track() {
    const now = Date.now();
    if (!seeded) {
      const pending = items.filter(waiting);
      if (pending.length || now - startedAt > SEED_WINDOW_MS) {
        pending.forEach((i) => held.set(i.appid, now));
        seeded = true;
        heldDirty = true;
        try {
          localStorage.setItem(SEEDED_KEY, "1");
        } catch {
        }
      }
    }
    for (const i of items) {
      if (i.completed) {
        if (held.delete(i.appid)) heldDirty = true;
      } else if (inQueue(i)) {
        if (!held.has(i.appid)) heldDirty = true;
        held.set(i.appid, now);
      } else if (held.has(i.appid) && now - held.get(i.appid) > 3600 * 1e3) {
        held.set(i.appid, now);
        heldDirty = true;
      }
    }
    held.forEach((t, id) => {
      if (now - t > FORGET_AFTER_MS) {
        held.delete(id);
        heldDirty = true;
      }
    });
    saveHeld();
  }
  var busy = false;
  var attempts = /* @__PURE__ */ new Map();
  async function queueItems(list) {
    if (busy || !list.length) return;
    busy = true;
    try {
      const dl = window.SteamClient?.Downloads;
      let start = !items.some(inQueue);
      note((start ? "start+queue " : "queue ") + list.map((i) => i.appid).join(","));
      for (const i of list) {
        if (start) dl?.ResumeAppUpdate?.(i.appid, CLIENT);
        else dl?.QueueAppUpdate?.(i.appid, CLIENT);
        start = false;
        await new Promise((r) => setTimeout(r, QUEUE_DELAY_MS));
      }
    } catch (e) {
      note("error " + e);
    } finally {
      busy = false;
    }
  }
  function autoQueue() {
    if (!autoEnabled()) return;
    if (!items.some(inQueue)) {
      attempts.clear();
      return;
    }
    const now = Date.now();
    const fresh = items.filter(waiting).filter((i) => {
      if (held.has(i.appid)) return false;
      const a = attempts.get(i.appid) ?? { n: 0, t: 0 };
      if (a.n >= MAX_TRIES || now - a.t < RETRY_MS) return false;
      attempts.set(i.appid, { n: a.n + 1, t: now });
      return true;
    });
    if (fresh.length) {
      note("auto " + fresh.length);
      queueItems(fresh);
    }
  }
  var overview = null;
  var knownSizes = /* @__PURE__ */ new Map();
  function sizeOf(i) {
    const u = i.update_type_info?.find((t) => t.has_update) ?? i.update_type_info?.[0];
    let p = u?.progress ?? [];
    let ovEta = null;
    if (overview && Number(overview.update_appid) === i.appid && (overview.progress?.[2]?.bytes_total || overview.progress?.[3]?.bytes_total)) {
      p = overview.progress;
      ovEta = overview.overall_estimated_time_remaining_sec;
    }
    // progress[2] is the download size Steam shows; progress[3] is the (larger) on-disk size.
    const dl = p[2]?.bytes_total ? p[2] : p[3]?.bytes_total ? p[3] : p[6];
    let total = dl?.bytes_total || 0;
    let done = total ? Math.min(total, dl?.bytes_in_progress ?? 0) : 0;
    const eta = ovEta ?? u?.overall_estimated_time_remaining_sec ?? -1;
    // Steam zeroes the numbers while a download starts or pauses; keep the last good ones
    if (total) knownSizes.set(i.appid, { total, done });
    else if (knownSizes.has(i.appid)) ({ total, done } = knownSizes.get(i.appid));
    return { total, done, eta };
  }
  function formatBytes(n) {
    const gb = n / 1024 ** 3;
    if (gb >= 100) return Math.round(gb) + " GB";
    if (gb >= 1) return gb.toFixed(1) + " GB";
    return Math.max(1, Math.round(n / 1024 ** 2)) + " MB";
  }
  function formatDuration(sec) {
    const m = Math.max(1, Math.round(sec / 60));
    if (m < 60) return m + " min";
    const h = Math.floor(m / 60);
    return m % 60 ? h + "h " + m % 60 + "m" : h + "h";
  }
  function queueTotals() {
    const queued = items.filter(inQueue);
    let left = 0;
    let unknown = 0;
    for (const i of queued) {
      const s = sizeOf(i);
      if (s.total) left += s.total - s.done;
      else unknown++;
    }
    const head = queued.find((i) => i.active);
    const hs = head ? sizeOf(head) : null;
    const speed = hs && hs.eta > 0 ? (hs.total - hs.done) / hs.eta : 0;
    return { count: queued.length, left, unknown, eta: speed > 0 ? left / speed : 0 };
  }
  var freeSpace = null;
  var freeAskedAt = 0;
  function refreshDisk() {
    const now = Date.now();
    if (now - freeAskedAt < DISK_REFRESH_MS) return;
    freeAskedAt = now;
    Promise.resolve(window.SteamClient?.InstallFolder?.GetInstallFolders?.()).then((folders) => {
      const f = folders?.find((x) => x.bIsDefaultFolder) ?? folders?.[0];
      if (f) freeSpace = { free: f.nFreeSpace, drive: f.strDriveName || "" };
    }).catch(() => {
    });
  }
  var sorting = false;
  async function sortQueue() {
    if (sorting) return;
    sorting = true;
    try {
      const sc = window.SteamClient;
      const queue = items.filter(inQueue).sort((a, b) => a.queue_index - b.queue_index);
      const head = queue[0];
      const wasRunning = !!head && !!head.active && !head.paused;
      const left = (i) => {
        const s = sizeOf(i);
        return s.total ? s.total - s.done : Number.MAX_SAFE_INTEGER;
      };
      const wanted = [...queue].sort((a, b) => left(a) - left(b));
      const current = queue.map((i) => i.appid);
      note("sort " + wanted.map((i) => i.appid).join(",") + (wasRunning ? " running" : " paused"));
      for (let k = 0; k < wanted.length; k++) {
        if (current[k] === wanted[k].appid) continue;
        sc?.Downloads?.SetQueueIndex?.(wanted[k].appid, k, CLIENT);
        if (!wasRunning) sc?.Downloads?.EnableAllDownloads?.(false, CLIENT);
        current.splice(current.indexOf(wanted[k].appid), 1);
        current.splice(k, 0, wanted[k].appid);
        await new Promise((r) => setTimeout(r, QUEUE_DELAY_MS));
      }
      await new Promise((r) => setTimeout(r, wasRunning ? 1500 : 400));
      const now = items.find((i) => inQueue(i) && i.queue_index === 0);
      const running = !!now && !!now.active && !now.paused;
      if (wasRunning && !running) sc?.Downloads?.EnableAllDownloads?.(true, CLIENT);
      else if (!wasRunning && running) sc?.Downloads?.EnableAllDownloads?.(false, CLIENT);
    } catch (e) {
      note("sort error " + e);
    } finally {
      sorting = false;
    }
  }
  var queuedCount = () => items.filter(inQueue).length;
  var DOWNLOAD_ALL_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none"><path fill-rule="evenodd" clip-rule="evenodd" d="M29 23V27H7V23H2V32H34V23H29Z" fill="currentColor"></path><path d="M18 2V11M10.5 7L18 14.5L25.5 7M10.5 12.5L18 20L25.5 12.5" stroke="currentColor" stroke-width="3.2" stroke-linejoin="miter"></path></svg>';
  var SORT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none"><path d="M3 8H15M3 18H21M3 28H27" stroke="currentColor" stroke-width="4"></path><path d="M29 6V26M23 20L29 27L35 20" stroke="currentColor" stroke-width="3.2" fill="none"></path></svg>';
  var TRASH_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none"><path d="M13 4H23V7H31V10H5V7H13V4Z" fill="currentColor"></path><path fill-rule="evenodd" clip-rule="evenodd" d="M8 12H28L26.4 32H9.6L8 12ZM13 15V29H15.6V15H13ZM20.4 15V29H23V15H20.4Z" fill="currentColor"></path></svg>';
  var tipComponent;
  function findToolTip() {
    if (tipComponent !== void 0) return tipComponent;
    tipComponent = null;
    try {
      const S = Function.prototype.toString;
      const mod = MILLENNIUM_API.findAllModules(
        (m) => m && typeof m === "object" && Object.values(m).some((v) => typeof v === "function" && /divProps:\w+,tooltipProps:\w+/.test(S.call(v)))
      )[0];
      tipComponent = Object.values(mod ?? {}).find((v) => typeof v === "function" && /tool-tip-source/.test(S.call(v)) && /toolTipContent:\w+\.toolTipContent\?/.test(S.call(v))) ?? null;
    } catch {
    }
    return tipComponent;
  }
  function allDocs() {
    const docs = [document];
    const popups = window.g_PopupManager?.GetPopups?.() ?? [];
    for (const p of popups) {
      try {
        const d = p?.window?.document;
        if (d && d !== document) docs.push(d);
      } catch {
      }
    }
    return docs;
  }
  var clsMods = null;
  var clsTried = 0;
  function clsModules() {
    if (clsMods && clsMods.page && clsMods.bar) return clsMods;
    if (clsMods && Date.now() - clsTried < 5e3) return clsMods;
    clsTried = Date.now();
    const mods = { page: null, bar: null };
    try {
      for (const m of MILLENNIUM_API.findAllModules((m2) => m2 && typeof m2 === "object")) {
        let ks;
        try {
          ks = Object.keys(m);
        } catch {
          continue;
        }
        if (!mods.page && ks.includes("DownloadsPage") && ks.includes("SectionItem")) mods.page = m;
        if (!mods.bar && ks.includes("BottomBar") && ks.includes("DownloadStatus")) mods.bar = m;
      }
    } catch {
    }
    clsMods = mods;
    return mods;
  }
  function C(name, bar) {
    const m = clsModules()[bar ? "bar" : "page"];
    const v = m && m[name];
    const cls = typeof v === "string" && v.trim() ? v.trim().split(/\s+/)[0] : name;
    return "." + (window.CSS?.escape ? CSS.escape(cls) : cls);
  }
  function sectionByTitle(d, title) {
    const sections = [...d.querySelectorAll(C("DownloadsPage") + " " + C("Section"))];
    return sections.find((s) => s.querySelector(C("SectionTitle") + " " + C("Title"))?.textContent?.trim() === title) ?? null;
  }
  function rowAppId(row) {
    for (const img of row?.querySelectorAll("img") ?? []) {
      const m = img.src.match(/\/(?:assets|customimages|apps)\/(\d+)[\/._]/);
      if (m) return Number(m[1]);
    }
    try {
      const key = row && Object.keys(row).find((k) => k.startsWith("__reactFiber$"));
      let f = key && row[key];
      for (let n = 0; f && n < 12; f = f.return, n++) {
        const p = f.memoizedProps;
        const id = p && (p.appid ?? p.unAppID ?? p.nAppID ?? p.app?.appid ?? p.item?.appid ?? p.downloadItem?.appid);
        if (typeof id === "number" && id > 0 && items.some((i) => i.appid === id)) return id;
      }
    } catch {
    }
    return null;
  }
  function cancelDownload(appid) {
    const sc = window.SteamClient;
    const head = items.find((i) => i.appid === appid && i.queue_index === 0);
    sc?.Downloads?.RemoveFromDownloadList?.(appid, CLIENT);
    if (head && !head.active) sc?.Downloads?.EnableAllDownloads?.(true, CLIENT);
  }
  var isUpdate = (appid) => (items.find((i) => i.appid === appid)?.buildid ?? 0) > 0;
  function cancelAndDelete(appid) {
    if (isUpdate(appid)) return void cancelDownload(appid);
    note("cancel+delete " + appid);
    cancelDownload(appid);
    window.SteamClient?.Installs?.OpenUninstallWizard?.([appid], CLIENT, false);
  }
  async function downloadAll() {
    window.SteamClient?.Downloads?.EnableAllDownloads?.(true, CLIENT);
    await queueItems(items.filter(waiting));
  }
  function navParent(el) {
    try {
      const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
      for (let f = key && el[key]; f; f = f.return) {
        const v = f.tag === 10 && f.memoizedProps?.value;
        if (v && v.Tree && typeof v.Tree.BUseVirtualFocus === "function") { const ctx = f.type?._context ?? f.type; if (ctx) return { ctx: ctx.Provider ?? ctx, value: v }; }
      }
    } catch {
    }
    return null;
  }
  function iconButton(btnClass, tip, icon, onClick, opts = {}) {
    const Tip = findToolTip();
    const nav = opts.nav ? navParent(opts.nav) : null;
    const Btn = nav && MILLENNIUM_API.DialogButton ? MILLENNIUM_API.DialogButton : "button";
    const wrap = (el) => nav && !opts.noWrap ? window.SP_REACT.createElement(nav.ctx, { value: nav.value }, el) : el;
    const btn = /* @__PURE__ */ window.SP_REACT.createElement(
      Btn,
      {
        type: "button",
        role: "button",
        className: btnClass + (opts.danger ? " da-danger" : ""),
        title: Tip ? void 0 : tip,
        style: opts.dim ? { opacity: 0.4 } : void 0,
        onClick: (e) => {
          e?.stopPropagation?.();
          onClick();
        },
        ...nav ? { children: window.SP_REACT.createElement("span", { style: { display: "contents" }, dangerouslySetInnerHTML: { __html: icon } }) } : { dangerouslySetInnerHTML: { __html: icon } }
      }
    );
    return wrap(Tip ? /* @__PURE__ */ window.SP_REACT.createElement(Tip, { toolTipContent: tip }, btn) : btn);
  }
  var mounts = /* @__PURE__ */ new Map();
  var trashHosts = /* @__PURE__ */ new Set();
  function unmount(host) {
    const m = mounts.get(host);
    if (!m) return;
    try {
      m.root.unmount();
    } catch {
    }
    m.container.remove();
    mounts.delete(host);
  }
  function ensureMount(host, id, place) {
    let m = mounts.get(host);
    if (m && (!m.container.isConnected || m.id !== id)) {
      unmount(host);
      m = void 0;
    }
    if (!m) {
      const container = place();
      m = { root: ReactDOM.createRoot(container), container, key: "", id };
      mounts.set(host, m);
    }
    return m;
  }
  function render(m, key, element) {
    if (m.key === key) return;
    m.key = key;
    m.root.render(element());
  }
  function ensureBar(d) {
    const page = d.querySelector(C("DownloadsPage"));
    if (!page) return null;
    let bar = d.querySelector(".da-bar");
    // Big Picture's status strip covers the top 40px of the page; keep the first card clear of it
    if (page.firstElementChild && page.firstElementChild.style.marginTop !== "44px") page.firstElementChild.style.marginTop = "44px";
    const row = sectionByTitle(d, "Active")?.querySelector(C("SectionItem")) ?? page.querySelector(C("SectionItem"));
    if (!row) {
      bar?.remove();
      return null;
    }
    const host = row.querySelector(C("SectionItemButtons") + " " + C("Buttons")) ?? row;
    if (!bar || bar.parentElement !== host) {
      bar?.remove();
      bar = d.createElement("div");
      bar.className = "da-bar";
      host.append(bar);
    }
    const kids = [...bar.children], sorted = kids.slice().sort((x, y) => Number(x.style.order) - Number(y.style.order));
    if (kids.some((k, i) => k !== sorted[i])) sorted.forEach((k) => bar.append(k));
    return bar;
  }
  function linkBar(bar) {
    try {
      const nodes = [...bar.querySelectorAll("button")].map((b) => ({ b, n: navNode(b) })).filter((x) => x.n);
      nodes.forEach((x, i) => {
        const prev = nodes[i - 1], next = nodes[i + 1];
        const p = { ...x.n.m_Properties };
        if (prev) p.onMoveLeft = () => { if (prev.b.isConnected) prev.n.BTakeFocus(1); return true; };
        if (next) p.onMoveRight = () => { if (next.b.isConnected) next.n.BTakeFocus(1); return true; };
        x.n.m_Properties = p;
      });
    } catch {
    }
  }
  function headerSlot(d) {
    const gear = d.querySelector(C("DownloadsPage") + " " + C("SettingsButton"));
    const bar = gear ? null : ensureBar(d);
    return { gear, bar };
  }
  function ensureBarControls(d) {
    const { gear, bar } = headerSlot(d);
    const key = slotKey(d, "bctl");
    if (!bar || gear) return void unmount(key);
    const anchor = bar.parentElement;
    const m = ensureMount(key, "bctl", () => {
      const container = d.createElement("div");
      container.className = "da-bslot";
      container.style.order = "1";
      bar.append(container);
      return container;
    });
    const base = "DialogButton _DialogLayout Secondary Focusable da-bpm";
    const dimAll = !items.some(waiting) && !items.some(inQueue);
    const showSort = sortEnabled();
    const dimSort = queuedCount() < 2;
    const nav = navParent(anchor);
    render(m, "c" + dimAll + showSort + dimSort + (nav ? "n" : ""), () => {
      const R = window.SP_REACT;
      const kids = [];
      if (showSort) kids.push(R.createElement(R.Fragment, { key: "s" }, iconButton(base, "Sort queue: smallest first", SORT_ICON, sortQueue, { dim: dimSort, nav: anchor })));
      kids.push(R.createElement(R.Fragment, { key: "a" }, iconButton(base, "Download all", DOWNLOAD_ALL_ICON, downloadAll, { dim: dimAll, nav: anchor })));
      return R.createElement("div", { className: "da-brow", style: { display: "flex", gap: "12px" } }, ...kids);
    });
  }
  function ensureTopButton(d) {
    const { gear, bar } = headerSlot(d);
    if (bar) return;
    if (!gear) return;
    const m = ensureMount(gear || bar, "top" + (bar ? "b" : ""), () => {
      const container = d.createElement("div");
      if (bar) { container.className = "da-bslot"; container.style.order = "2"; bar.append(container); return container; }
      container.style.cssText = "position:absolute;top:20px;right:62px;width:30px;height:30px;z-index:5";
      gear.after(container);
      return container;
    });
    const dim = !items.some(waiting) && !items.some(inQueue);
    const cls = (gear?.querySelector("button")?.className ?? "DialogButton _DialogLayout Secondary Focusable") + (bar ? " da-bpm" : "");
    render(m, "dim" + dim + (bar && navParent(bar.parentElement) ? "n" : ""), () => iconButton(cls, "Download all", DOWNLOAD_ALL_ICON, downloadAll, { dim, nav: bar ? (bar.parentElement) : void 0 }));
  }
  var slotKey = (d, name) => d["__da_" + name] ??= {};
  function ensureSortButton(d) {
    const { gear, bar } = headerSlot(d);
    const key = slotKey(d, "sort");
    if (bar) return void unmount(key);
    if (!gear || !sortEnabled()) return void unmount(key);
    const m = ensureMount(key, "sort" + (bar ? "b" : ""), () => {
      const container = d.createElement("div");
      if (bar) { container.className = "da-bslot"; container.style.order = "1"; bar.append(container); return container; }
      container.style.cssText = "position:absolute;top:20px;right:98px;width:30px;height:30px;z-index:5";
      gear.after(container);
      return container;
    });
    const dim = queuedCount() < 2;
    const cls = (gear?.querySelector("button")?.className ?? "DialogButton _DialogLayout Secondary Focusable") + (bar ? " da-bpm" : "");
    render(m, "dim" + dim + (bar && navParent(bar.parentElement) ? "n" : ""), () => iconButton(cls, "Sort queue: smallest first", SORT_ICON, sortQueue, { dim, nav: bar ? (bar.parentElement) : void 0 }));
  }
  function ensureTotals(d) {
    const { gear, bar } = headerSlot(d);
    const key = slotKey(d, "totals");
    const t = queueTotals();
    if ((!gear && !bar) || !totalsEnabled() || !t.count) return void unmount(key);
    const right = sortEnabled() ? 142 : 106;
    const m = ensureMount(key, "totals" + right + (bar ? "b" : ""), () => {
      const container = d.createElement("div");
      if (bar) { container.className = "da-totals da-btotals"; container.style.order = "0"; bar.append(container); return container; }
      container.className = "da-totals";
      container.style.right = right + "px";
      gear.after(container);
      return container;
    });
    let text = t.left || !t.unknown ? formatBytes(t.left) + (t.unknown ? "+" : "") + " left" : "Calculating\u2026";
    if (t.eta) text += " \xB7 ~" + formatDuration(t.eta);
    const short = diskEnabled() && freeSpace && t.left > freeSpace.free;
    const warn = short ? "Needs " + formatBytes(t.left) + " but only " + formatBytes(freeSpace.free) + " free" + (freeSpace.drive ? " on " + freeSpace.drive : "") : "";
    render(m, text + "|" + warn, () => /* @__PURE__ */ window.SP_REACT.createElement(window.SP_REACT.Fragment, null, /* @__PURE__ */ window.SP_REACT.createElement("span", null, text), warn && /* @__PURE__ */ window.SP_REACT.createElement("span", { className: "da-warn" }, "\u26A0 " + warn)));
  }
  function navNode(el) {
    try {
      const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
      for (let f = key && el[key]; f; f = f.return) {
        const v = f.tag === 10 && f.memoizedProps?.value;
        if (v && v.Tree && typeof v.BTakeFocus === "function") return v;
      }
    } catch {
    }
    return null;
  }
  // Explicit left/right links between the trash button and the native button beside it,
  // so gamepad navigation does not depend on Steam's child ordering.
  function linkNav(buttons, host) {
    try {
      const tb = host.querySelector("button");
      const nb = [...buttons.querySelectorAll("button")].find((b) => !host.contains(b));
      if (!tb || !nb) return;
      const tn = navNode(tb), nn = navNode(nb);
      if (!tn || !nn || tn === nn) return;
      const trashLeft = tb.getBoundingClientRect().left < nb.getBoundingClientRect().left;
      const goTrash = () => { if (tb.isConnected) tn.BTakeFocus(1); };
      const goNative = () => { if (nb.isConnected) nn.BTakeFocus(1); };
      nn.m_Properties = { ...nn.m_Properties, [trashLeft ? "onMoveLeft" : "onMoveRight"]: goTrash };
      tn.m_Properties = { ...tn.m_Properties, [trashLeft ? "onMoveRight" : "onMoveLeft"]: goNative };
    } catch {
    }
  }
  // When the whole row has gamepad focus (e.g. coming back from another row), left/right do
  // nothing natively. Send left to the first button and right to the last.
  function linkRow(row) {
    try {
      // Steam leaves hidden buttons in the row's nav tree; focus would land on them and look stuck
      row.querySelectorAll("button").forEach((b) => {
        if (b.getBoundingClientRect().width > 0) return;
        const n = navNode(b);
        if (n && n.m_Properties && n.m_Properties.focusable !== false) n.m_Properties = { ...n.m_Properties, focusable: false, fnCanTakeFocus: () => false };
      });
      const vis = (list) => [...list.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0);
      const rowBtns = () => vis(row.querySelector(C("SectionItemButtons") + " " + C("Buttons")) ?? row);
      const barBtns = () => { const bar = row.querySelector(".da-bar"); return bar ? vis(bar) : []; };
      const first = rowBtns()[0];
      const fn = first && navNode(first);
      if (!fn) return;
      let panel = fn.Parent;
      while (panel && !(panel.m_Properties && panel.m_Properties.focusable)) panel = panel.Parent;
      if (!panel) return;
      const go = (dir) => () => {
        const all = rowBtns(), rb = all.filter((b) => !b.closest(".da-bar"));
        const a = row.ownerDocument.activeElement;
        let idx = all.findIndex((b) => b === a || b.contains(a));
        let target;
        if (idx < 0) target = dir < 0 ? rb[0] : rb[rb.length - 1];
        else target = all[idx + dir];
        const n = target && navNode(target);
        if (n) n.BTakeFocus(1);
        return true;
      };
      panel.m_Properties = { ...panel.m_Properties, onMoveLeft: go(-1), onMoveRight: go(1), onMoveUp: () => { const a = row.ownerDocument.activeElement; if (!a || a.closest(".da-bar")) return false; const t = navNode(barBtns()[0]); if (t) { t.BTakeFocus(1); return true; } return false; } };
      const bar0 = barBtns()[0];
      if (bar0) rowBtns().filter((b) => !b.closest(".da-bar")).forEach((b) => {
        const n = navNode(b);
        if (n) n.m_Properties = { ...n.m_Properties, onMoveUp: () => { const t = navNode(barBtns()[0]); if (t) t.BTakeFocus(1); return !!t; } };
      });
    } catch {
    }
  }
  function ensureTrashButtons(d) {
    if (!trashEnabled()) {
      trashHosts.forEach(unmount);
      trashHosts.clear();
      return;
    }
    for (const [title, mode] of [["Active", "active"], ["Up Next", "upnext"], ["Unscheduled", "unsched"]]) {
      sectionByTitle(d, title)?.querySelectorAll(C("SectionItem")).forEach((row) => {
        const buttons = row.querySelector(C("SectionItemButtons") + " " + C("Buttons"));
        const appid = rowAppId(row);
        const first = buttons?.firstElementChild;
        if (!buttons || !first || !appid) return;
        const base = buttons.querySelector("button")?.className ?? "DialogButton _DialogLayout Secondary Focusable";
        const cls = mode === "active" ? base : base + " da-x";
        trashHosts.add(buttons);
        linkRow(row);
        const m = ensureMount(buttons, appid + mode, () => {
          const host = d.createElement("div");
          if (mode === "active") {
            host.className = first.className;
            host.style.marginRight = "12px";
            buttons.prepend(host);
          } else if (mode === "upnext") {
            host.style.cssText = "display:inline-flex;width:36px;height:36px;align-items:center;margin-left:4px";
            buttons.append(host);
          } else {
            host.style.cssText = "display:flex;align-items:center";
            const slot = buttons.children[1];
            slot ? slot.append(host) : buttons.append(host);
          }
          return host;
        });
        const upd = isUpdate(appid);
        if (mode === "active") linkNav(buttons, m.container);
        render(m, "x" + upd + (navParent(buttons) ? "n" : ""), () => iconButton(cls, upd ? "Cancel update" : "Cancel and delete", TRASH_ICON, () => cancelAndDelete(appid), { danger: mode === "active", nav: buttons }));
      });
    }
  }
  function ensureStyle(d) {
    const sig = C("DownloadsPage") + C("SectionItem") + C("AutoUpdate");
    const old = d.getElementById(STYLE_ID);
    if (old && old.dataset.sig === sig) return;
    old?.remove();
    const s = d.createElement("style");
    s.id = STYLE_ID;
    s.dataset.sig = sig;
    s.textContent = [
      ".DownloadsPage .AutoUpdate { display: none !important; }",
      ".da-totals { position: absolute; top: 20px; height: 30px; display: flex; align-items: center; gap: 12px; font-size: 13px; color: #8b929a; white-space: nowrap; pointer-events: none; z-index: 5; }",
      ".da-totals .da-warn { color: #e8a33d; font-weight: bold; }",
      ".da-bar { position: absolute; top: 93px; right: 8px; z-index: 5; display: flex; justify-content: flex-end; align-items: center; gap: 12px; }",
      ".da-bar .da-bslot { display: flex; align-items: center; }",
      ".da-bar button.da-bpm { width: 30px !important; height: 30px !important; min-width: 0 !important; padding: 5px !important; box-sizing: border-box !important; } .da-bar button.da-bpm svg { width: 100%; height: 100%; }",
      ".da-bar button.da-bpm:hover, .da-bar button.da-bpm:focus, .da-bar button.da-bpm:focus-visible { background: #fff !important; color: #14171c !important; opacity: 1 !important; outline: 2px solid #fff; outline-offset: 2px; }",
      ".da-bar .da-btotals { position: static; pointer-events: auto; }",
      ".da-menu { position: fixed; z-index: 99999; min-width: 220px; padding: 4px 0; background: #23262e; color: #dcdedf; border: 1px solid rgba(255,255,255,0.12); border-radius: 3px; box-shadow: 0 6px 24px rgba(0,0,0,0.6); font-size: 14px; user-select: none; }",
      ".da-menu .da-item { padding: 8px 16px; cursor: default; white-space: nowrap; }",
      ".da-menu .da-item:hover { background: #3d4450; color: #fff; }",
      ".da-menu .da-item.da-red { color: #e55; }",
      ".da-menu .da-sep { height: 1px; margin: 4px 0; background: rgba(255,255,255,0.12); }",
      // Row trash buttons: the X's 12px icon size, hidden until the row is hovered
      ".DownloadsPage button.da-x, .DownloadsPage button.da-x:enabled, .DownloadsPage button.da-x:hover, .DownloadsPage button.da-x:enabled:hover, .DownloadsPage button.da-x:enabled:active:hover { width: 12px !important; height: 12px !important; opacity: 0; transition: opacity 0.2s ease-in-out; }",
      ".DownloadsPage .SectionItem:hover button.da-x, .DownloadsPage .SectionItem:focus-within button.da-x { opacity: 1; }",
      ".DownloadsPage button.da-danger { background: #b83232 !important; color: #fff !important; }",
      ".DownloadsPage button.da-danger:hover, .DownloadsPage button.da-danger:focus-visible { background: #fff !important; color: #14171c !important; }"
    ].join("\n").replace(/\.DownloadsPage\b/g, C("DownloadsPage")).replace(/\.AutoUpdate\b/g, C("AutoUpdate")).replace(/\.SectionItem\b/g, C("SectionItem"));
    d.head.append(s);
  }
  function menuEntries() {
    const sc = window.SteamClient;
    const head = items.find((i) => inQueue(i) && i.queue_index === 0);
    const out = [];
    if (head) {
      const running = !!head.active && !head.paused;
      out.push(running ? { label: "Pause downloads", run: () => sc?.Downloads?.EnableAllDownloads?.(false, CLIENT) } : { label: "Resume downloads", run: () => sc?.Downloads?.EnableAllDownloads?.(true, CLIENT) });
    }
    if (items.some(waiting)) out.push({ label: "Download all", run: downloadAll });
    if (sortEnabled() && queuedCount() > 1) out.push({ label: "Sort queue: smallest first", run: sortQueue });
    if (head) {
      out.push("sep", { label: "Cancel download", run: () => cancelDownload(head.appid) });
      if (trashEnabled() && !isUpdate(head.appid)) out.push({ label: "Cancel and delete", run: () => cancelAndDelete(head.appid), red: true });
    }
    if (!out.length) out.push({ label: "Nothing in the download queue", run: () => {
    } });
    return out;
  }
  var closeMenu = null;
  var menuDocs = /* @__PURE__ */ new Map();
  function openNativeMenu(target, x, y) {
    const { showContextMenu, Menu, MenuItem, MenuSeparator } = MILLENNIUM_API;
    if (!showContextMenu || !Menu || !MenuItem) return false;
    const h = window.SP_REACT.createElement;
    const rows = menuEntries().map(
      (e, n) => e === "sep" && MenuSeparator ? h(MenuSeparator, { key: n }) : e === "sep" ? null : h(MenuItem, { key: n, onSelected: e.run }, e.label)
    );
    try {
      showContextMenu(h(Menu, { label: "Downloads" }, ...rows), { preventDefault() {
      }, stopPropagation() {
      }, currentTarget: target, clientX: x, clientY: y });
      return true;
    } catch (err) {
      note("native menu failed " + err);
      return false;
    }
  }
  function openMenu(d, x, y, target) {
    closeMenu?.();
    if (openNativeMenu(target, x, y)) return;
    const menu = d.createElement("div");
    menu.className = "da-menu";
    for (const e of menuEntries()) {
      const row = d.createElement("div");
      if (e === "sep") row.className = "da-sep";
      else {
        row.className = "da-item" + (e.red ? " da-red" : "");
        row.textContent = e.label;
        row.addEventListener("click", () => {
          closeMenu?.();
          e.run();
        });
      }
      menu.append(row);
    }
    d.body.append(menu);
    const w = d.defaultView;
    const r = menu.getBoundingClientRect();
    menu.style.left = Math.max(4, Math.min(x, w.innerWidth - r.width - 4)) + "px";
    menu.style.top = Math.max(4, Math.min(y - r.height, w.innerHeight - r.height - 4)) + "px";
    const away = (ev) => {
      if (!menu.contains(ev.target)) closeMenu?.();
    };
    const key = (ev) => ev.key === "Escape" && closeMenu?.();
    d.addEventListener("mousedown", away, true);
    d.addEventListener("keydown", key, true);
    w.addEventListener("blur", closeMenu);
    closeMenu = () => {
      d.removeEventListener("mousedown", away, true);
      d.removeEventListener("keydown", key, true);
      w.removeEventListener("blur", closeMenu);
      menu.remove();
      closeMenu = null;
    };
  }
  function ensureContextMenu(d) {
    if (menuDocs.has(d)) return;
    const handler = (e) => {
      const bar = e.target?.closest?.(C("DownloadStatus", true));
      if (!bar) return;
      e.preventDefault();
      e.stopPropagation();
      openMenu(d, e.clientX, e.clientY, bar);
    };
    d.addEventListener("contextmenu", handler, true);
    menuDocs.set(d, handler);
  }
  function removeAll() {
    closeMenu?.();
    menuDocs.forEach((h, d) => d.removeEventListener("contextmenu", h, true));
    menuDocs.clear();
    [...mounts.keys()].forEach(unmount);
    allDocs().forEach((d) => d.getElementById(STYLE_ID)?.remove());
  }
  function tick() {
    track();
    autoQueue();
    if (diskEnabled() && totalsEnabled()) refreshDisk();
    mounts.forEach((m, host) => m.container.isConnected || unmount(host));
    for (const d of allDocs()) {
      if (d.querySelector(C("DownloadStatus", true))) {
        ensureStyle(d);
        ensureContextMenu(d);
      }
      if (!d.querySelector(C("DownloadsPage"))) continue;
      ensureStyle(d);
      ensureBarControls(d);
      ensureTopButton(d);
      ensureSortButton(d);
      ensureTotals(d);
      ensureTrashButtons(d);
    }
  }
  // --- Taskbar progress (merged from steam-taskbar-progress; needs the Lua backend) ---
  const setTaskbarProgress = (() => { try { return __wrapped_callable__("set_progress_percent"); } catch { return null; } })();
  let taskbarAppid = 0;
  const sendTaskbar = (percent) => { try { return setTaskbarProgress?.({ percent }); } catch { } };
  async function onTaskbarOverview(o) {
    if (!o || o.update_appid === 0) return;
    if (o.paused) return void await sendTaskbar(-2);
    const st = o.update_state;
    if (st === "Downloading" || st === "Updating" || st === "Patching" || st === "Installing") {
      taskbarAppid = o.update_appid;
      return void await sendTaskbar(o.overall_percent_complete);
    }
    await sendTaskbar(-1);
  }
  async function onTaskbarItems(_, groups) {
    const done = (groups ?? []).find((g) => g.item_data?.[0]?.appid === taskbarAppid);
    if (done && done.item_data[0].completed) { await sendTaskbar(100); taskbarAppid = 0; }
  }
  var index_default = definePlugin(() => {
    console.log("Download Tools loaded");
    window.__downloadAllCleanup__?.();
    const reg = window.SteamClient?.Downloads?.RegisterForDownloadItems?.((_, groups) => {
      items = (groups ?? []).filter((g) => g.remote_client_id === CLIENT).flatMap((g) => g.item_data ?? []);
    });
    const reg2 = window.SteamClient?.Downloads?.RegisterForDownloadOverview?.((o) => {
      if (!o || (o.remote_client_id && o.remote_client_id !== CLIENT)) return;
      overview = o;
    });
    const reg3 = window.SteamClient?.Downloads?.RegisterForDownloadOverview?.(onTaskbarOverview);
    const reg4 = window.SteamClient?.Downloads?.RegisterForDownloadItems?.(onTaskbarItems);
    const timer = setInterval(tick, 750);
    const cleanup = () => {
      reg3?.unregister?.();
      reg4?.unregister?.();
      clearInterval(timer);
      reg?.unregister?.();
      reg2?.unregister?.();
      removeAll();
    };
    window.__downloadAllCleanup__ = cleanup;
    return {
      title: "Download Tools",
      icon: /* @__PURE__ */ window.SP_REACT.createElement(IconsModule.Settings, null),
      onDismount: cleanup,
      content: /* @__PURE__ */ window.SP_REACT.createElement(SettingsContent, null)
    };
  });
  return __toCommonJS(index_exports);
})();

exports.default = __da.default; return exports;
})({}, window.MILLENNIUM_API);
 return millennium_main; };
function ExecutePluginModule() {
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    function OnPluginConfigChange(key, __, value) {
        if (key in MillenniumStore.settingsStore) {
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[key] = value;
            MillenniumStore.ignoreProxyFlag = false;
        }
    }
    /** Expose the OnPluginConfigChange so it can be called externally */
    MillenniumStore.OnPluginConfigChange = OnPluginConfigChange;
    MILLENNIUM_BACKEND_IPC.postMessage(0, { pluginName: pluginName, methodName: '__builtins__.__millennium_plugin_settings_parser__' }).then(async (response) => {
        /**
         * __millennium_plugin_settings_parser__ will return false if the plugin has no settings.
         * If the plugin has settings, it will return a base64 encoded string.
         * The string is then decoded and parsed into an object.
         */
        if (typeof response.returnValue === 'string') {
            MillenniumStore.ignoreProxyFlag = true;
            /** Initialize the settings store from the settings returned from the backend. */
            MillenniumStore.settingsStore = MillenniumStore.DefinePluginSetting(Object.fromEntries(JSON.parse(atob(response.returnValue)).map((item) => [item.functionName, item])));
            MillenniumStore.ignoreProxyFlag = false;
        }
        /** @ts-ignore: call the plugin main after the settings have been parsed. This prevent plugin settings from being undefined at top level. */
        let PluginModule = PluginEntryPointMain();
        /** Assign the plugin on plugin list. */
        Object.assign(window.PLUGIN_LIST[pluginName], {
            ...PluginModule,
            __millennium_internal_plugin_name_do_not_use_or_change__: pluginName,
        });
        /** Run the rolled up plugins default exported function */
        let pluginProps = await PluginModule.default();
        function isValidSidebarNavComponent(obj) {
            return obj && obj.title !== undefined && obj.icon !== undefined && obj.content !== undefined;
        }
        if (pluginProps && isValidSidebarNavComponent(pluginProps)) {
            window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = pluginProps;
        }
        else {
            console.warn(`Plugin ${pluginName} does not contain proper SidebarNavigation props and therefor can't be mounted by Millennium. Please ensure it has a title, icon, and content.`);
            return;
        }
        /** If the current module is a client module, post message id=1 which calls the front_end_loaded method on the backend. */
        if (MILLENNIUM_IS_CLIENT_MODULE) {
            MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName: pluginName });
        }
    });
}
ExecutePluginModule()