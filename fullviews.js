/**
 * Full-size source views for projects without a browser-ready source entry.
 * Interactive tests remain in demos.js; these pages document the real source.
 */
(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeInlineMarkup(value) {
    const template = document.createElement("template");
    template.innerHTML = String(value ?? "");
    const allowed = new Set(["CODE", "STRONG", "EM", "BR"]);

    function renderNode(node) {
      if (node.nodeType === 3) return escapeHtml(node.nodeValue);
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toUpperCase();
      const content = Array.from(node.childNodes, renderNode).join("");
      if (!allowed.has(tag)) return content;
      if (tag === "BR") return "<br>";
      const safeTag = tag.toLowerCase();
      return `<${safeTag}>${content}</${safeTag}>`;
    }

    return Array.from(template.content.childNodes, renderNode).join("");
  }

  function getSourceUrl(path) {
    if (typeof path !== "string" || !path.trim()) return null;
    const url = new URL(path, document.baseURI);
    return ["file:", "http:", "https:"].includes(url.protocol) ? url.href : null;
  }

  window.getProjectSourceUrl = function (projectId, lang = "fr") {
    const project = window.PROJECTS.find((item) => item.id === projectId);
    if (!project?.sourceEntry) return null;

    const path = typeof project.sourceEntry === "string"
      ? project.sourceEntry
      : project.sourceEntry[lang] || project.sourceEntry.fr;
    const url = getSourceUrl(path);
    if (!url) return null;

    const sourceUrl = new URL(url);
    if (sourceUrl.protocol === "file:") {
      return window.location.protocol === "file:" ? sourceUrl.href : null;
    }
    if (/^https?:\/\//i.test(path)) return sourceUrl.href;
    return null;
  };

  window.getProjectFullHtml = function (projectId, lang = "fr") {
    const project = window.PROJECTS.find((item) => item.id === projectId);
    if (!project) return "";

    const text = lang === "fr"
      ? {
          source: "Dossier source",
          summary: "À propos de ce travail",
          learning: "Ce que je travaille",
          code: "Extrait du code source",
          sourceLabel: "Emplacement source",
          sourceLink: "Ouvrir le dépôt GitHub",
          pageLabel: "Pages du projet",
          sourceNote: "Cette vue présente les fichiers et l'approche du projet. Les essais interactifs restent dans « Lancer le test ».",
          localPagesUnavailable: "Les pages HTML locales ne sont pas incluses dans cette version hébergée. Consultez le dépôt GitHub pour accéder aux sources.",
          unavailable: "Aucun extrait de code n'est renseigné pour ce projet."
        }
      : {
          source: "Source dossier",
          summary: "About this work",
          learning: "What I am practising",
          code: "Source code excerpt",
          sourceLabel: "Source location",
          sourceLink: "Open GitHub repository",
          pageLabel: "Project pages",
          sourceNote: "This view presents the project's files and approach. Interactive exercises remain under “Run Live Demo”.",
          localPagesUnavailable: "Local HTML pages are not included in this hosted version. Open the GitHub repository to access the source.",
          unavailable: "No code excerpt is available for this project."
        };
    const title = project.title[lang] || project.title.fr;
    const localPagesAvailable = window.location.protocol === "file:";
    const sourcePages = (project.sourcePages || [])
      .map((page) => ({
        label: page.label[lang] || page.label.fr,
        url: (localPagesAvailable && getSourceUrl(page.path)) || getSourceUrl(page.githubUrl)
      }))
      .filter((page) => page.url);
    const pageNavigation = sourcePages.length
      ? `<section class="panel source-pages">
          <div class="section-heading">
            <div><p class="eyebrow">${escapeHtml(text.pageLabel)}</p><h2>${escapeHtml(title)}</h2></div>
            <span class="page-count">${sourcePages.length}</span>
          </div>
          <div class="source-page-list">
            ${sourcePages.map((page) => `<a class="source-page-link" href="${escapeHtml(page.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(page.label)} <span aria-hidden="true">↗</span></a>`).join("")}
          </div>
        </section>`
      : "";
    const hasLocalSource = Boolean(project.sourceEntry) || (project.sourcePages || []).length > 0;
    const hasHostedSourcePages = (project.sourcePages || []).some((page) => getSourceUrl(page.githubUrl));
    const sourceUnavailable = hasLocalSource && !localPagesAvailable && !hasHostedSourcePages
      ? `<section class="panel"><p class="note">${escapeHtml(text.localPagesUnavailable)}</p></section>`
      : "";
    const githubUrl = getSourceUrl(project.githubUrl);
    const githubLink = githubUrl
      ? `<a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text.sourceLink)} ↗</a>`
      : "";

    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} — ${escapeHtml(text.source)}</title>
  <style>
    :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #172033; background: #edf2f8; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; padding: 82px 24px 36px; background: radial-gradient(circle at 8% 0%, #dbeafe, transparent 34rem), #edf2f8; }
    .source-ribbon { position: fixed; z-index: 3; inset: 12px 12px auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 12px 16px; border: 1px solid rgba(255,255,255,.82); border-radius: 14px; background: rgba(255,255,255,.84); box-shadow: 0 10px 32px rgba(15,23,42,.12); backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%); font-size: .82rem; }
    .source-ribbon code { overflow-wrap: anywhere; color: #334155; }
    .source-ribbon a { color: #075985; font-weight: 700; text-decoration: none; }
    .source-ribbon a:hover { text-decoration: underline; }
    .layout { width: min(100%, 1120px); margin: 0 auto; display: grid; gap: 18px; }
    .hero, .panel { border: 1px solid rgba(255,255,255,.9); border-radius: 22px; background: rgba(255,255,255,.78); box-shadow: 0 18px 48px rgba(15,23,42,.09); backdrop-filter: blur(18px) saturate(160%); -webkit-backdrop-filter: blur(18px) saturate(160%); }
    .hero { padding: clamp(24px, 5vw, 48px); background: linear-gradient(130deg, rgba(224,242,254,.95), rgba(255,255,255,.86)); }
    .eyebrow { margin: 0 0 8px; color: #075985; font-size: .76rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 0; max-width: 860px; color: #0f172a; font-size: clamp(1.7rem, 4vw, 2.75rem); line-height: 1.15; }
    h2 { margin: 0; font-size: 1.12rem; }
    .summary { max-width: 800px; margin: 14px 0 0; color: #334155; line-height: 1.7; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
    .tag { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 999px; background: #f8fafc; color: #334155; font-size: .76rem; font-weight: 700; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr)); gap: 18px; }
    .panel { padding: 22px; }
    .panel p { color: #334155; line-height: 1.7; }
    pre { max-height: 520px; overflow: auto; margin: 16px 0 0; padding: 18px; border-radius: 14px; background: #101827; color: #e2e8f0; font: .84rem/1.65 ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre; }
    .source-pages { padding: 16px; }
    .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 6px 16px; }
    .page-count { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: #dbeafe; color: #075985; font-weight: 800; }
    .source-page-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 10px; }
    .source-page-link { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 54px; padding: 12px 14px; border: 1px solid #cbd5e1; border-radius: 12px; background: #fff; color: #075985; font-size: .9rem; font-weight: 700; text-decoration: none; }
    .source-page-link:hover { border-color: #0369a1; background: #eff6ff; }
    .note { margin: 0; padding: 4px 8px; color: #475569; font-size: .86rem; line-height: 1.6; }
    @media (max-width: 620px) { body { padding: 120px 14px 24px; } .source-ribbon { font-size: .72rem; } .panel { padding: 18px; } }
  </style>
</head>
<body>
  <div class="source-ribbon"><span><strong>${escapeHtml(text.sourceLabel)} :</strong> <code>${escapeHtml(project.sourcePath)}</code></span>${githubLink}</div>
  <main class="layout">
    <header class="hero">
      <p class="eyebrow">${escapeHtml(text.source)}</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="summary">${sanitizeInlineMarkup(project.desc[lang] || project.desc.fr)}</p>
      <div class="tags">${project.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
    </header>
    ${pageNavigation}
    ${sourceUnavailable}
    <div class="cards">
      <section class="panel"><p class="eyebrow">${escapeHtml(text.summary)}</p><div>${sanitizeInlineMarkup(project.goal[lang] || project.goal.fr)}</div></section>
      <section class="panel"><p class="eyebrow">${escapeHtml(text.learning)}</p><p>${escapeHtml(text.sourceNote)}</p><p><strong>${escapeHtml(project.sourcePath)}</strong></p></section>
    </div>
    <section class="panel">
      <p class="eyebrow">${escapeHtml(text.code)}</p>
      ${project.codeSnippet
        ? `<pre><code>${escapeHtml(project.codeSnippet)}</code></pre>`
        : `<p>${escapeHtml(text.unavailable)}</p>`}
    </section>
  </main>
</body>
</html>`;
  };
})();
