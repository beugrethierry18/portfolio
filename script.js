/**
 * ==========================================================================
 * PORTFOLIO-BLOG CONTROLLER
 * Features: FR/EN i18n, Evolution Log, Code-Protected HYF Course Progress,
 * Live Demo Modal + Full-Size Showcase ("Grandeur nature / Full View")
 * Author: Thierry Beugre
 * ==========================================================================
 */

(function () {
  const CONTACT_EMAIL = "beugreakath18@gmail.com";
  const INLINE_MARKUP_TAGS = new Set(["CODE", "STRONG", "EM", "BR"]);
  let storageWarningShown = false;
  let currentLang = "fr";
  let currentFilter = "all";
  let selectedModuleId = 10; // Career Training
  let openDemoId = null;
  let openFullViewId = null;
  let typewriterTimer = null;
  let isCourseEditUnlocked = false;

  function showApplicationError() {
    const banner = document.getElementById("app-error-banner");
    const message = document.getElementById("app-error-message");
    if (!banner || !message) return;

    const language = document.documentElement.lang === "en" ? "en" : "fr";
    message.textContent = window.I18N?.[language]?.appRuntimeError
      || "Une erreur inattendue est survenue. Rechargez la page pour réessayer.";
    banner.hidden = false;
  }

  function handleStorageFailure(error) {
    showApplicationError();
    if (!storageWarningShown) {
      console.warn("Browser storage is unavailable; saved preferences may not persist.", error);
      storageWarningShown = true;
    }
  }

  function readStoredValue(key, storageType = "local") {
    try {
      const storage = storageType === "session" ? window.sessionStorage : window.localStorage;
      return storage.getItem(key);
    } catch (error) {
      handleStorageFailure(error);
      return null;
    }
  }

  function writeStoredValue(key, value, storageType = "local") {
    try {
      const storage = storageType === "session" ? window.sessionStorage : window.localStorage;
      storage.setItem(key, value);
      return true;
    } catch (error) {
      handleStorageFailure(error);
      return false;
    }
  }

  function removeStoredValue(key, storageType = "local") {
    try {
      const storage = storageType === "session" ? window.sessionStorage : window.localStorage;
      storage.removeItem(key);
      return true;
    } catch (error) {
      handleStorageFailure(error);
      return false;
    }
  }

  window.addEventListener("error", (event) => {
    if (event.message) showApplicationError();
  });
  window.addEventListener("unhandledrejection", showApplicationError);
  window.getPortfolioPreference = (key) => readStoredValue(key);

  currentLang = readStoredValue("portfolio-lang") || "fr";
  isCourseEditUnlocked = readStoredValue("hyf-edit-unlocked", "session") === "1";

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeInlineMarkup(value) {
    const template = document.createElement("template");
    template.innerHTML = String(value ?? "");

    function renderNode(node) {
      if (node.nodeType === 3) return escapeHtml(node.nodeValue);
      if (node.nodeType !== 1) return "";

      const tag = node.tagName.toUpperCase();
      const content = Array.from(node.childNodes, renderNode).join("");
      if (!INLINE_MARKUP_TAGS.has(tag)) return content;
      if (tag === "BR") return "<br>";
      const safeTag = tag.toLowerCase();
      return `<${safeTag}>${content}</${safeTag}>`;
    }

    return Array.from(template.content.childNodes, renderNode).join("");
  }

  function safeHttpUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function replaceIcons() {
    if (typeof window.feather?.replace === "function") window.feather.replace();
  }

  // Deterministic non-plaintext verification hash for course completion code ("HYF2026")
  const EXPECTED_CODE_HASH = "f7e15d4e";
  function hashCode(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function loadModuleOverrides() {
    const stored = readStoredValue("hyf-module-overrides");
    if (!stored) return {};
    try {
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        console.warn("Ignoring invalid saved HYF progress data.");
        return {};
      }
      return parsed;
    } catch (error) {
      console.warn("Could not parse saved HYF progress data.", error);
      return {};
    }
  }

  function getEffectiveModules() {
    const overrides = loadModuleOverrides();
    const validStatuses = new Set(["done", "last_week", "current", "upcoming"]);
    return window.HYF_MODULES.map((m) => ({
      ...m,
      status: validStatuses.has(overrides[m.id]) ? overrides[m.id] : m.status
    }));
  }

  function getProgressStats() {
    const mods = getEffectiveModules();
    const total = mods.length;
    const doneCount = mods.filter((m) => m.status === "done" || m.status === "last_week").length;
    const currentCount = mods.filter((m) => m.status === "current").length;
    const weighted = doneCount + currentCount * 0.5;
    const pct = Math.min(100, Math.round((weighted / total) * 100));
    const currentMod = mods.find((m) => m.status === "current");
    return { mods, total, doneCount, currentCount, pct, currentMod };
  }

  function validateApplicationDependencies() {
    const missing = [];
    if (!window.I18N?.fr || !window.I18N?.en) missing.push("translations");
    if (!Array.isArray(window.PROJECTS) || !Array.isArray(window.EVOLUTION_LOG) || !Array.isArray(window.HYF_MODULES)) {
      missing.push("project and curriculum data");
    }
    if (typeof window.renderProjectDemo !== "function") missing.push("demo renderer");
    if (typeof window.getProjectFullHtml !== "function" || typeof window.getProjectSourceUrl !== "function") {
      missing.push("full-view renderer");
    }
    if (["hero-description", "projects-grid", "contact-form", "demo-modal", "fullview-frame"]
      .some((id) => !document.getElementById(id))) {
      missing.push("required page elements");
    }

    if (missing.length) {
      console.error("Portfolio startup was stopped because required dependencies are missing:", missing);
      showApplicationError();
      return false;
    }
    return true;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("app-error-reload")?.addEventListener("click", () => window.location.reload());
    if (!validateApplicationDependencies()) return;

    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    initThemeToggle();
    initMobileMenu();
    initLangButtons();
    initCourseCodeControls();
    initModalEvents();
    initFullViewEvents();
    initScrollSpy();
    initRevealObserver();
    initContactForm();
    initCopyEmailButton();

    window.setPortfolioLanguage(currentLang);
  });

  window.setPortfolioLanguage = function (lang) {
    currentLang = lang === "en" ? "en" : "fr";
    writeStoredValue("portfolio-lang", currentLang);
    document.documentElement.lang = currentLang;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });

    applyStaticTranslations();
    renderEvolutionLog();
    renderHyfRoadmap();
    renderProjectFilters();
    renderProjects();
    restartTypewriter();

    if (openDemoId && document.getElementById("demo-modal").classList.contains("active")) {
      openProjectModal(openDemoId);
    }
    if (openFullViewId && document.getElementById("fullview-modal").classList.contains("active")) {
      openFullViewModal(openFullViewId);
    }

    replaceIcons();
  };

  function initLangButtons() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => window.setPortfolioLanguage(btn.dataset.lang));
    });
  }

  function applyStaticTranslations() {
    const dict = window.I18N[currentLang];
    document.title = dict.metaTitle;
    document.querySelector('meta[name="description"]').setAttribute("content", dict.metaDescription);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) el.placeholder = dict[key];
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (dict[key] !== undefined) el.title = dict[key];
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      if (dict[key] !== undefined) el.setAttribute("aria-label", dict[key]);
    });

    const hour = new Date().getHours();
    const greetEl = document.getElementById("hero-greeting");
    if (greetEl) {
      greetEl.textContent = hour >= 5 && hour < 18 ? dict.heroGreetingDay : dict.heroGreetingEvening;
    }

    document.getElementById("hero-description").innerHTML = sanitizeInlineMarkup(dict.heroDesc);
    document.getElementById("projects-lead").innerHTML = sanitizeInlineMarkup(dict.projectsLead);
    document.getElementById("scope-note-text").innerHTML = sanitizeInlineMarkup(dict.scopeNoteText);

    const stats = getProgressStats();
    const dynamicMetrics = dict.heroMetrics.map((m, idx) => {
      if (idx === 2) {
        return {
          value: `${stats.doneCount} / ${stats.total}`,
          label: stats.currentMod
            ? `${stats.currentMod.name[currentLang].replace(/^\d+\.\s*/, "")} (${dict.hyfStatusCurrent})`
            : dict.hyfCompletedDynamic.replace("{done}", stats.doneCount).replace("{total}", stats.total).replace("{pct}", stats.pct)
        };
      }
      return m;
    });

    document.getElementById("hero-metrics").innerHTML = dynamicMetrics
    .map((m) => `<div class="hero-metric-box"><strong>${escapeHtml(m.value)}</strong><span>${escapeHtml(m.label)}</span></div>`)
      .join("");

    document.getElementById("about-card-role").textContent = dict.aboutCardRole;
    document.getElementById("about-tags").innerHTML = dict.aboutTags.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    document.getElementById("about-paragraphs").innerHTML = dict.aboutParagraphs.map((p) => `<p>${sanitizeInlineMarkup(p)}</p>`).join("");

    const feedback = document.getElementById("form-feedback");
    if (feedback.dataset.status === "email-opening") {
      feedback.textContent = dict.formSuccess.replace("{name}", feedback.dataset.name);
    }

    const copyFeedback = document.getElementById("copy-email-feedback");
    if (copyFeedback?.dataset.copyState === "success") {
      copyFeedback.textContent = dict.copyEmailSuccess;
    } else if (copyFeedback?.dataset.copyState === "error") {
      copyFeedback.textContent = dict.copyEmailError;
    }

    document.getElementById("name").placeholder = dict.formNamePlaceholder;
    document.getElementById("email").placeholder = dict.formEmailPlaceholder;
    document.getElementById("subject").placeholder = dict.formSubjectPlaceholder;
    document.getElementById("message").placeholder = dict.formMessagePlaceholder;

    syncCodeBarUI();
  }

  /* --------------------------------------------------
     CODE-PROTECTED COURSE COMPLETION
     -------------------------------------------------- */
  function syncCodeBarUI() {
    const dict = window.I18N[currentLang];
    const lockStatus = document.getElementById("hyf-lock-status");
    const codeControls = document.getElementById("hyf-code-controls");
    const unlockedControls = document.getElementById("hyf-unlocked-controls");
    const codeInput = document.getElementById("hyf-code-input");
    const unlockBtn = document.getElementById("hyf-unlock-btn");
    const lockBtn = document.getElementById("hyf-lock-btn");
    const resetBtn = document.getElementById("hyf-reset-btn");

    if (!lockStatus) return;

    lockStatus.textContent = isCourseEditUnlocked ? `🔓 ${dict.hyfUnlockLabel}` : `🔒 ${dict.hyfLockLabel}`;
    lockStatus.classList.toggle("unlocked", isCourseEditUnlocked);
    codeControls.style.display = isCourseEditUnlocked ? "none" : "flex";
    unlockedControls.style.display = isCourseEditUnlocked ? "flex" : "none";

    codeInput.placeholder = dict.hyfCodePlaceholder;
    unlockBtn.textContent = dict.hyfUnlockBtn;
    lockBtn.textContent = dict.hyfLockBtn;
    resetBtn.textContent = dict.hyfResetBtn;
  }

  function initCourseCodeControls() {
    const codeInput = document.getElementById("hyf-code-input");
    const unlockBtn = document.getElementById("hyf-unlock-btn");
    const lockBtn = document.getElementById("hyf-lock-btn");
    const resetBtn = document.getElementById("hyf-reset-btn");
    const feedback = document.getElementById("hyf-code-feedback");

    if (!codeInput || !unlockBtn || !lockBtn || !resetBtn || !feedback) return;

    const tryUnlock = () => {
      const code = codeInput.value.trim();
      if (hashCode(code) === EXPECTED_CODE_HASH) {
        isCourseEditUnlocked = true;
        writeStoredValue("hyf-edit-unlocked", "1", "session");
        codeInput.value = "";
        feedback.textContent = "";
        syncCodeBarUI();
        renderHyfRoadmap();
        replaceIcons();
      } else {
        feedback.textContent = window.I18N[currentLang].hyfCodeError;
      }
    };

    unlockBtn.addEventListener("click", tryUnlock);
    codeInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        tryUnlock();
      }
    });

    lockBtn.addEventListener("click", () => {
      isCourseEditUnlocked = false;
      removeStoredValue("hyf-edit-unlocked", "session");
      feedback.textContent = "";
      syncCodeBarUI();
      renderHyfRoadmap();
      replaceIcons();
    });

    resetBtn.addEventListener("click", () => {
      removeStoredValue("hyf-module-overrides");
      applyStaticTranslations();
      renderHyfRoadmap();
      replaceIcons();
    });
  }

  function setModuleStatus(moduleId, status) {
    if (!isCourseEditUnlocked) return;
    const overrides = loadModuleOverrides();
    overrides[moduleId] = status;
    writeStoredValue("hyf-module-overrides", JSON.stringify(overrides));
    applyStaticTranslations();
    renderHyfRoadmap();
    replaceIcons();
  }

  /* --------------------------------------------------
     EVOLUTION LOG
     -------------------------------------------------- */
  function renderEvolutionLog() {
    const container = document.getElementById("evolution-timeline");
    const dict = window.I18N[currentLang];
    if (!container) return;

    container.innerHTML = window.EVOLUTION_LOG.map((entry) => {
      const actions = entry.demoId
        ? `<div class="project-actions-group">
             <button type="button" class="btn btn-secondary btn-sm" data-open-demo="${escapeHtml(entry.demoId)}">
               <i data-feather="play-circle"></i> ${escapeHtml(dict.btnRunTest)}
             </button>
             <button type="button" class="btn btn-secondary btn-sm" data-open-full="${escapeHtml(entry.demoId)}">
               <i data-feather="maximize-2"></i> ${escapeHtml(dict.btnFullView)}
             </button>
           </div>`
        : "";
      return `
        <article class="timeline-item ${entry.current === true ? "is-current" : ""}">
          <span class="timeline-dot"></span>
          <div class="timeline-meta">
            <span class="timeline-phase">${escapeHtml(entry.phase[currentLang])}</span>
            <span class="timeline-badge">${escapeHtml(entry.badge[currentLang])}</span>
          </div>
          <h3>${escapeHtml(entry.title[currentLang])}</h3>
          <p>${sanitizeInlineMarkup(entry.text[currentLang])}</p>
          <div class="timeline-footer">
            <div class="timeline-tags">
              ${entry.tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join("")}
            </div>
            ${actions}
          </div>
        </article>
      `;
    }).join("");

    bindCardActionButtons(container);
  }

  /* --------------------------------------------------
     HYF FOUNDATION INTERACTIVE ROADMAP
     -------------------------------------------------- */
  function renderHyfRoadmap() {
    const grid = document.getElementById("hyf-modules-grid");
    const inspector = document.getElementById("hyf-inspector");
    const progressText = document.getElementById("hyf-progress-percent");
    const progressFill = document.getElementById("hyf-progress-fill");
    const posNote = document.getElementById("hyf-position-note");
    const dict = window.I18N[currentLang];
    if (!grid || !inspector) return;

    const { mods, total, doneCount, pct, currentMod } = getProgressStats();

    if (progressText) progressText.textContent = `${pct}% (${doneCount} / ${total})`;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (posNote) {
      const hasCustom = Object.keys(loadModuleOverrides()).length > 0;
      if (!hasCustom) {
        posNote.innerHTML = sanitizeInlineMarkup(dict.hyfPositionNote);
      } else if (doneCount === total) {
        posNote.innerHTML = `<strong>${escapeHtml(dict.hyfCompletedDynamic.replace("{done}", doneCount).replace("{total}", total).replace("{pct}", pct))}</strong>`;
      } else {
        const curName = currentMod ? currentMod.name[currentLang] : "-";
        posNote.innerHTML = `${escapeHtml(dict.hyfProgressDynamic.replace("{done}", doneCount).replace("{total}", total).replace("{pct}", pct))} • <strong>${escapeHtml(curName)}</strong>`;
      }
    }

    const statusLabels = {
      done: dict.hyfStatusDone,
      last_week: dict.hyfStatusLastWeek,
      current: dict.hyfStatusCurrent,
      upcoming: dict.hyfStatusUpcoming
    };

    grid.innerHTML = mods
      .map(
        (m) => `
      <button
        type="button"
        class="hyf-module-btn status-${escapeHtml(m.status)} ${m.id === selectedModuleId ? "selected" : ""}"
        data-mod-id="${escapeHtml(m.id)}"
      >
        <div class="hyf-mod-top">
          <span class="status-pill ${escapeHtml(m.status)}">${escapeHtml(statusLabels[m.status])}</span>
          <span>${escapeHtml(m.weeks[currentLang])}</span>
        </div>
        <strong>${escapeHtml(m.name[currentLang])}</strong>
      </button>
    `
      )
      .join("");

    grid.querySelectorAll(".hyf-module-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedModuleId = Number(btn.dataset.modId);
        renderHyfRoadmap();
        replaceIcons();
      });
    });

    const activeMod = mods.find((m) => m.id === selectedModuleId) || mods[9];
    const relatedProjects = (activeMod.demoIds || [])
      .map((id) => window.PROJECTS.find((p) => p.id === id))
      .filter(Boolean);

    const editControls = isCourseEditUnlocked
      ? `
      <div class="hyf-inspector-block">
        <strong>${dict.hyfUnlockLabel}</strong>
        <div class="hyf-status-actions">
          <button type="button" class="btn btn-primary btn-sm" data-set-status="done">${dict.hyfMarkDoneBtn}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-set-status="current">${dict.hyfMarkCurrentBtn}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-set-status="upcoming">${dict.hyfMarkUpcomingBtn}</button>
        </div>
      </div>`
      : "";

    inspector.innerHTML = `
      <span class="status-pill ${escapeHtml(activeMod.status)}">${escapeHtml(statusLabels[activeMod.status])}</span>
      <h3>${escapeHtml(activeMod.name[currentLang])}</h3>
      ${editControls}
      <div class="hyf-inspector-block">
        <strong>${dict.hyfLearnedLabel}</strong>
        <p>${sanitizeInlineMarkup(activeMod.learned[currentLang])}</p>
      </div>
      <div class="hyf-inspector-block">
        <strong>${dict.hyfBridgeLabel}</strong>
        <p>${sanitizeInlineMarkup(activeMod.bridge[currentLang])}</p>
      </div>
      <div class="hyf-inspector-block">
        <strong>${dict.hyfProjectsLabel}</strong>
        <div class="demo-inline-actions" style="margin-top:0.45rem;">
          ${relatedProjects
            .map(
              (p) => `
            <button type="button" class="btn btn-primary btn-sm" data-open-demo="${escapeHtml(p.id)}">
              <i data-feather="play-circle"></i> ${escapeHtml(p.title[currentLang] || p.title.fr)}
            </button>`
            )
            .join("")}
        </div>
      </div>
    `;

    inspector.querySelectorAll("[data-set-status]").forEach((btn) => {
      btn.addEventListener("click", () => setModuleStatus(activeMod.id, btn.dataset.setStatus));
    });

    bindCardActionButtons(inspector);
  }

  /* --------------------------------------------------
     PROJECTS & FILTERS (IMAGE PREVIEWS + FULL VIEW)
     -------------------------------------------------- */
  function renderProjectFilters() {
    const bar = document.getElementById("project-filters");
    const filters = window.I18N[currentLang].filters;
    if (!bar) return;

    bar.innerHTML = Object.entries(filters)
      .map(
        ([key, label]) => {
          const text = key === "all" ? `${label} (${window.PROJECTS.length})` : label;
          return `
        <button type="button" class="filter-btn ${currentFilter === key ? "active" : ""}" data-filter="${escapeHtml(key)}">
          ${escapeHtml(text)}
        </button>`
        }
      )
      .join("");

    bar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        renderProjectFilters();
        renderProjects();
        replaceIcons();
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    const dict = window.I18N[currentLang];
    if (!grid) return;

    const list =
      currentFilter === "all"
        ? window.PROJECTS
        : window.PROJECTS.filter((p) => p.categories.includes(currentFilter));

    grid.innerHTML = list
      .map(
        (p) => {
          const title = p.title[currentLang] || p.title.fr;
          const previewImage = p.previewImage || `assets/previews/${p.id}.png`;
          const githubUrl = safeHttpUrl(p.githubUrl);
          const sourceLink = githubUrl
            ? `<a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn-link">
                <i data-feather="github"></i> ${escapeHtml(dict.btnSource)}
              </a>`
            : "";
          return `
      <article class="project-card">
        <div class="project-preview">
          <img
            src="${escapeHtml(previewImage)}"
            alt="${escapeHtml(title)}"
            class="project-preview-img"
          />
          <span class="project-badge">${escapeHtml(p.badge[currentLang] || p.badge.fr)}</span>
        </div>
        <div class="project-body">
          <div class="project-tags">
            ${p.tags.map((t) => `<span class="project-tag">${escapeHtml(t)}</span>`).join("")}
          </div>
          <h3 class="project-title">${escapeHtml(title)}</h3>
          <p class="project-desc">${sanitizeInlineMarkup(p.desc[currentLang] || p.desc.fr)}</p>
          <div class="project-links">
            <div class="project-actions-group">
              <button type="button" class="btn btn-primary btn-sm" data-open-demo="${escapeHtml(p.id)}">
                <i data-feather="play-circle"></i> ${escapeHtml(dict.btnRunTest)}
              </button>
              <button type="button" class="btn btn-secondary btn-sm" data-open-full="${escapeHtml(p.id)}">
                <i data-feather="maximize-2"></i> ${escapeHtml(dict.btnFullView)}
              </button>
            </div>
            ${sourceLink}
          </div>
        </div>
      </article>`;
        }
      )
      .join("");

    bindCardActionButtons(grid);
  }

  function bindCardActionButtons(root) {
    root.querySelectorAll("[data-open-demo]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.dataset.openDemo));
    });
    root.querySelectorAll("[data-open-full]").forEach((btn) => {
      btn.addEventListener("click", () => openFullViewModal(btn.dataset.openFull));
    });
  }

  /* --------------------------------------------------
     DEMO MODAL & FULL-VIEW ("GRANDEUR NATURE") CONTROLLER
     -------------------------------------------------- */
  function initModalEvents() {
    const modal = document.getElementById("demo-modal");
    const closeBtn = document.getElementById("modal-close");

    const closeModal = () => {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      openDemoId = null;
      if (window.clearActiveDemoTimers) window.clearActiveDemoTimers();
    };

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) closeModal();
    });
  }

  function openProjectModal(projectId) {
    const modal = document.getElementById("demo-modal");
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");
    const project = window.PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    openDemoId = projectId;
    titleEl.textContent = project.title[currentLang];
    window.renderProjectDemo(projectId, bodyEl, currentLang);

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    replaceIcons();
  }

  function initFullViewEvents() {
    const modal = document.getElementById("fullview-modal");
    const closeBtn = document.getElementById("fullview-close");
    const newTabBtn = document.getElementById("fullview-newtab");
    const frame = document.getElementById("fullview-frame");

    const closeFull = () => {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      frame.removeAttribute("srcdoc");
      frame.removeAttribute("src");
      openFullViewId = null;
    };

    closeBtn.addEventListener("click", closeFull);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeFull();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) closeFull();
    });

    newTabBtn.addEventListener("click", () => {
      if (!openFullViewId) return;
      const sourceUrl = window.getProjectSourceUrl(openFullViewId, currentLang);
      if (sourceUrl) {
        window.open(sourceUrl, "_blank", "noopener");
        return;
      }
      const html = window.getProjectFullHtml(openFullViewId, currentLang);
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
    });
  }

  function openFullViewModal(projectId) {
    const modal = document.getElementById("fullview-modal");
    const titleEl = document.getElementById("fullview-title");
    const frame = document.getElementById("fullview-frame");
    const project = window.PROJECTS.find((p) => p.id === projectId);
    if (!project || typeof window.getProjectFullHtml !== "function") return;

    const sourceUrl = window.getProjectSourceUrl(projectId, currentLang);
    if (sourceUrl) {
      window.open(sourceUrl, "_blank", "noopener");
      return;
    }

    openFullViewId = projectId;
    titleEl.textContent = `${project.title[currentLang]} — ${window.I18N[currentLang].btnFullView}`;
    const dict = window.I18N[currentLang];
    const sourceLink = document.getElementById("fullview-source");
    sourceLink.href = project.githubUrl;
    sourceLink.title = project.sourcePath;
    sourceLink.setAttribute("aria-label", `${dict.fullViewSource}: ${project.sourcePath}`);
    document.getElementById("fullview-origin").textContent = `${dict.modalOriginLabel} ${project.sourcePath}`;
    frame.removeAttribute("srcdoc");
    frame.removeAttribute("src");
    frame.srcdoc = window.getProjectFullHtml(projectId, currentLang);

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    replaceIcons();
  }

  /* --------------------------------------------------
     TYPEWRITER (SINGLE LINE, NO COLLAPSE)
     -------------------------------------------------- */
  function restartTypewriter() {
    if (typewriterTimer) clearTimeout(typewriterTimer);
    const el = document.getElementById("typewriter-text");
    if (!el) return;

    const phrases = window.I18N[currentLang].heroTypewriterPhrases;
    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
      const phrase = phrases[phraseIdx];
      charIdx = deleting ? charIdx - 1 : charIdx + 1;
      const sliced = phrase.substring(0, charIdx);
      el.textContent = sliced || "\u00A0";

      let delay = deleting ? 45 : 85;
      if (!deleting && charIdx === phrase.length) {
        delay = 1700;
        deleting = true;
      } else if (deleting && charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 350;
      }
      typewriterTimer = setTimeout(tick, delay);
    }

    el.textContent = "\u00A0";
    typewriterTimer = setTimeout(tick, 300);
  }

  /* --------------------------------------------------
     THEME, MOBILE MENU, SCROLL SPY, REVEAL & CONTACT
     -------------------------------------------------- */
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const saved = readStoredValue("portfolio-theme");
    const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)").matches === true;
    document.documentElement.setAttribute("data-theme", saved || (prefersLight ? "light" : "dark"));

    btn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      writeStoredValue("portfolio-theme", next);
      replaceIcons();
    });
  }

  function initMobileMenu() {
    const toggle = document.getElementById("nav-toggle");
    const menu = document.getElementById("nav-menu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.classList.toggle("active", open);
    });

    menu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.classList.remove("active");
      });
    });
  }

  function initScrollSpy() {
    const sections = document.querySelectorAll("section[id]");
    const links = document.querySelectorAll(".nav-link");

    window.addEventListener("scroll", () => {
      const y = window.pageYOffset;
      sections.forEach((sec) => {
        const top = sec.offsetTop - 130;
        const height = sec.offsetHeight;
        if (y >= top && y < top + height) {
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${sec.id}`));
        }
      });
    });
  }

  function initRevealObserver() {
    const els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("revealed"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("form-feedback");
    if (!form || !feedback) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const subject = document.getElementById("subject").value.trim();
      const message = document.getElementById("message").value.trim();
      if (!name || !email || !subject || !message) return;

      const body = [
        `Nom / Name: ${name}`,
        `Email: ${email}`,
        "",
        message
      ].join("\n");
      const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      feedback.dataset.status = "email-opening";
      feedback.dataset.name = name;
      feedback.className = "form-feedback success";
      feedback.textContent = window.I18N[currentLang].formSuccess.replace("{name}", name);
      window.location.href = mailto;
    });
  }

  function copyEmailWithSelection() {
    const textarea = document.createElement("textarea");
    textarea.value = CONTACT_EMAIL;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    try {
      textarea.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      textarea.remove();
    }
  }

  function initCopyEmailButton() {
    const buttons = document.querySelectorAll("[data-copy-email]");
    const feedback = document.getElementById("copy-email-feedback");
    if (!buttons.length || !feedback) return;

    buttons.forEach((button) => button.addEventListener("click", async () => {
      button.disabled = true;
      let copied = false;
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
          copied = true;
        } catch {
          copied = false;
        }
      }
      if (!copied) copied = copyEmailWithSelection();

      feedback.dataset.copyState = copied ? "success" : "error";
      feedback.className = `email-copy-feedback${copied ? "" : " error"}`;
      feedback.textContent = copied
        ? window.I18N[currentLang].copyEmailSuccess
        : window.I18N[currentLang].copyEmailError;
      button.disabled = false;
      button.focus();
    }));
  }
})();
