/**
 * ==========================================================================
 * UNIVERSAL INTERACTIVE DEMO SIMULATORS (100% BILINGUAL FR/EN)
 * Author: Thierry Beugre
 * Every project card in window.PROJECTS has a dedicated interactive simulator
 * plus a Code Preview & Learning Goal view inside #demo-modal.
 * ==========================================================================
 */

(function () {
  let activeDemoInterval = null;

  window.clearActiveDemoTimers = function () {
    if (activeDemoInterval) {
      clearInterval(activeDemoInterval);
      activeDemoInterval = null;
    }
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Persistent simulated state across modal opens during session
  const demoState = {
    recipes: [
      {
        id: 1,
        title: "Garba Attiéké & Thon",
        ingredients: "Attiéké, Thon frit, Oignons, Tomates, Piment frais",
        instructions: "Frire le thon assaisonné, servir chaud avec l'attiéké et les légumes coupés."
      },
      {
        id: 2,
        title: "Smørrebrød Nordic",
        ingredients: "Pain de seigle, Saumon fumé, Aneth, Crème citronnée",
        instructions: "Tartiner le pain de seigle, disposer le saumon, ajouter l'aneth et le zeste."
      }
    ],
    nextRecipeId: 3,
    apiProducts: [
      { id: 1, name: "orange", price: 35 },
      { id: 2, name: "banane", price: 20 },
      { id: 3, name: "mangue", price: 45 }
    ],
    nextProductId: 4,
    voiceName: "",
    voiceTodos: ["Finish Career Training", "Prepare Foundation Project"],
    familyTasks: [
      { id: 1, title: "Courses de la semaine", assignee: "Thierry", points: 20, done: true },
      { id: 2, title: "Préparer le dîner", assignee: "Amina", points: 25, done: false },
      { id: 3, title: "Ranger les chambres", assignee: "Junior", points: 15, done: false }
    ],
    familyExpenses: [
      { id: 1, label: "Supermarché Netto", paidBy: "Thierry", amount: 420 },
      { id: 2, label: "Facture Électricité", paidBy: "Amina", amount: 580 }
    ]
  };

  window.renderProjectDemo = function (projectId, container, lang) {
    window.clearActiveDemoTimers();
    const project = window.PROJECTS.find((p) => p.id === projectId);
    const dict = window.I18N[lang];
    if (!project) return;

    const L = (fr, en) => (lang === "fr" ? fr : en);

    container.innerHTML = `
      <div class="demo-tabs">
        <button type="button" class="demo-tab-btn active" data-tab="interactive">${dict.modalTabDemo}</button>
        <button type="button" class="demo-tab-btn" data-tab="code">${dict.modalTabCode}</button>
      </div>
      <div id="demo-tab-interactive" class="demo-tab-panel active"></div>
      <div id="demo-tab-code" class="demo-tab-panel">
        <div class="demo-meta-box">
          <p><strong>${dict.modalOriginLabel}</strong> <code>${esc(project.sourcePath)}</code></p>
          <p><strong>${dict.modalGoalLabel}</strong> ${esc(project.goal[lang])}</p>
        </div>
        <pre class="demo-code-block"><code>${esc(project.codeSnippet)}</code></pre>
      </div>
    `;

    const tabBtns = container.querySelectorAll(".demo-tab-btn");
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.classList.remove("active"));
        container.querySelectorAll(".demo-tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        container.querySelector(`#demo-tab-${btn.dataset.tab}`).classList.add("active");
      });
    });

    const stage = container.querySelector("#demo-tab-interactive");
    const handlers = {
      "study-group": () => renderStudyGroupDemo(stage, lang, L),
      "app-famille": () => renderAppFamilleDemo(stage, lang, L),
      "recipe-app": () => renderRecipeAppDemo(stage, lang, L),
      "render-diagrams": () => renderDiagramsDemo(stage, lang, L),
      "backend-express": () => renderBackendDemo(stage, lang, L),
      "sql-database": () => renderSqlDemo(stage, lang, L),
      "voice-assistant": () => renderVoiceAssistantDemo(stage, lang, L),
      "frontend-dom": () => renderFrontendDomDemo(stage, lang, L),
      "js-foundations": () => renderJsFoundationsDemo(stage, lang, L),
      "ai-color-lab": () => renderAiColorLabDemo(stage, lang, L),
      "practice-js-suite": () => renderPracticeJsDemo(stage, lang, L),
      "web-showcase-pack": () => renderWebShowcaseDemo(stage, lang, L),
      "portfolio-blog": () => renderPortfolioSelfDemo(stage, lang, L)
    };

    (handlers[projectId] || (() => {}))();
  };

  /* --------------------------------------------------
     1. STUDY-GROUP PLANNER (CreneauEtude + Room Timer)
     -------------------------------------------------- */
  function renderStudyGroupDemo(stage, lang, L) {
    const days = lang === "fr"
      ? ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
      : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const slots = ["09:00-11:00", "13:00-15:00", "17:00-19:00", "19:00-21:00"];
    const members = [
      { name: "Thierry", role: "student", dayIdx: 2, slot: "19:00-21:00" },
      { name: "Saloumeh (Admin)", role: "admin", dayIdx: 2, slot: "19:00-21:00" },
      { name: "Jonas", role: "student", dayIdx: 2, slot: "19:00-21:00" },
      { name: "Amina", role: "student", dayIdx: 5, slot: "13:00-15:00" },
      { name: "Morten", role: "student", dayIdx: 0, slot: "17:00-19:00" }
    ];

    let timerSeconds = 25 * 60;
    let running = false;

    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Simulez la classe <code>CreneauEtude</code> : ajoutez votre disponibilité pour identifier automatiquement le créneau majoritaire et ouvrir la salle collaborative.",
          "Simulate <code>CreneauEtude</code>: submit your availability to automatically detect the majority time slot and launch the collaborative study room."
        )}</p>
        <div class="demo-grid-2">
          <div class="demo-row">
            <label>${L("Votre nom :", "Your name:")}</label>
            <input type="text" id="sg-name" value="Lukas" />
          </div>
          <div class="demo-row">
            <label>${L("Jour disponible :", "Available day:")}</label>
            <select id="sg-day">${days.map((d, i) => `<option value="${i}" ${i === 2 ? "selected" : ""}>${d}</option>`).join("")}</select>
          </div>
        </div>
        <div class="demo-grid-2">
          <div class="demo-row">
            <label>${L("Créneau horaire :", "Time slot:")}</label>
            <select id="sg-slot">${slots.map((s) => `<option value="${s}" ${s === "19:00-21:00" ? "selected" : ""}>${s}</option>`).join("")}</select>
          </div>
          <div class="demo-row" style="justify-content: flex-end;">
            <button type="button" id="sg-add" class="btn btn-primary btn-sm">${L("+ Ajouter disponibilité", "+ Add availability")}</button>
          </div>
        </div>
        <div id="sg-matrix" class="demo-result-card"></div>
        <div class="demo-room-bar">
          <div>
            <strong>${L("Salle Live :", "Live Room:")}</strong>
            <span id="sg-timer">25:00</span>
          </div>
          <div class="demo-inline-actions">
            <button type="button" id="sg-toggle-timer" class="btn btn-secondary btn-sm">${L("▶ Démarrer", "▶ Start")}</button>
            <button type="button" id="sg-energy-btn" class="btn btn-secondary btn-sm">${L("☕ Vote pause (1/3)", "☕ Break vote (1/3)")}</button>
          </div>
        </div>
      </div>
    `;

    function updateMatrix() {
      const counts = {};
      members.forEach((m) => {
        const key = `${m.dayIdx}|${m.slot}`;
        if (!counts[key]) counts[key] = [];
        counts[key].push(m.name);
      });
      const sorted = Object.entries(counts).sort((a, b) => b[1].length - a[1].length);
      const top = sorted[0];
      const [topDay, topSlot] = top[0].split("|");
      stage.querySelector("#sg-matrix").innerHTML = `
        <div style="margin-bottom: 0.5rem;">
          <span class="demo-pill-success">★ ${L("Créneau majoritaire :", "Top matched slot:")} ${days[Number(topDay)]} • ${topSlot} (${top[1].length} ${L("membres", "members")})</span>
        </div>
        ${sorted
          .map(([k, list]) => {
            const [dIdx, sl] = k.split("|");
            return `<div class="demo-list-line"><span>${days[Number(dIdx)]} (${sl})</span><strong>${list.map(esc).join(", ")}</strong></div>`;
          })
          .join("")}
      `;
    }

    stage.querySelector("#sg-add").addEventListener("click", () => {
      const name = stage.querySelector("#sg-name").value.trim() || "Student";
      const dayIdx = Number(stage.querySelector("#sg-day").value);
      const slot = stage.querySelector("#sg-slot").value;
      members.push({ name, role: "student", dayIdx, slot });
      updateMatrix();
    });

    const timerEl = stage.querySelector("#sg-timer");
    const toggleBtn = stage.querySelector("#sg-toggle-timer");
    toggleBtn.addEventListener("click", () => {
      if (running) {
        window.clearActiveDemoTimers();
        running = false;
        toggleBtn.textContent = L("▶ Démarrer", "▶ Start");
      } else {
        running = true;
        toggleBtn.textContent = L("⏸ Pause", "⏸ Pause");
        activeDemoInterval = setInterval(() => {
          timerSeconds = Math.max(0, timerSeconds - 1);
          const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
          const secs = String(timerSeconds % 60).padStart(2, "0");
          timerEl.textContent = `${mins}:${secs}`;
        }, 1000);
      }
    });

    let votes = 1;
    const energyBtn = stage.querySelector("#sg-energy-btn");
    energyBtn.addEventListener("click", () => {
      votes = votes >= 3 ? 1 : votes + 1;
      energyBtn.textContent =
        votes === 3
          ? L("⚡ Pause collective activée !", "⚡ Group break triggered!")
          : `${L("☕ Vote pause", "☕ Break vote")} (${votes}/3)`;
    });

    updateMatrix();
  }

  /* --------------------------------------------------
     2. APP FAMILLE (Tasks + Meals + Tricount)
     -------------------------------------------------- */
  function renderAppFamilleDemo(stage, lang, L) {
    let subtab = "tasks";

    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Explorez les 3 modules clés de Family Hub : tâches gamifiées par points, menu/courses et partage Tricount (plafond mensuel 1200 €).",
          "Test Family Hub's 3 core modules: gamified chore points, weekly meal & grocery sync, and Tricount expense splitting (1200€ monthly cap)."
        )}</p>
        <div class="demo-subnav">
          <button type="button" class="demo-pill-btn active" data-sub="tasks">✅ ${L("Tâches & Points", "Tasks & Points")}</button>
          <button type="button" class="demo-pill-btn" data-sub="tricount">💳 ${L("Finances & Tricount", "Finances & Tricount")}</button>
          <button type="button" class="demo-pill-btn" data-sub="meals">🍽️ ${L("Repas & Courses", "Meals & Groceries")}</button>
        </div>
        <div id="fam-stage"></div>
      </div>
    `;

    const famStage = stage.querySelector("#fam-stage");

    function drawSubtab() {
      if (subtab === "tasks") {
        const scores = {};
        demoState.familyTasks.forEach((t) => {
          scores[t.assignee] = (scores[t.assignee] || 0) + (t.done ? t.points : 0);
        });
        famStage.innerHTML = `
          <div class="demo-inline-form">
            <input type="text" id="fam-task-input" placeholder="${L("Nouvelle tâche...", "New chore...")}" />
            <button type="button" id="fam-task-add" class="btn btn-primary btn-sm">+15 pts</button>
          </div>
          <div class="demo-list">
            ${demoState.familyTasks
              .map(
                (t) => `
              <label class="demo-check-row">
                <input type="checkbox" data-tid="${t.id}" ${t.done ? "checked" : ""} />
                <span style="${t.done ? "text-decoration:line-through;opacity:0.7" : ""}">${esc(t.title)} <em>(${esc(t.assignee)})</em></span>
                <strong>+${t.points} pts</strong>
              </label>`
              )
              .join("")}
          </div>
          <div class="demo-result-card">
            <strong>🏆 ${L("Classement Foyer :", "Family Leaderboard:")}</strong>
            ${Object.entries(scores).map(([k, v]) => `${esc(k)}: ${v} pts`).join(" • ")}
          </div>
        `;
        famStage.querySelector("#fam-task-add").addEventListener("click", () => {
          const val = famStage.querySelector("#fam-task-input").value.trim();
          if (!val) return;
          demoState.familyTasks.push({ id: Date.now(), title: val, assignee: "Thierry", points: 15, done: false });
          drawSubtab();
        });
        famStage.querySelectorAll("input[data-tid]").forEach((cb) => {
          cb.addEventListener("change", () => {
            const item = demoState.familyTasks.find((x) => x.id === Number(cb.dataset.tid));
            if (item) item.done = cb.checked;
            drawSubtab();
          });
        });
      } else if (subtab === "tricount") {
        const total = demoState.familyExpenses.reduce((s, e) => s + e.amount, 0);
        const thierryPaid = demoState.familyExpenses.filter((e) => e.paidBy === "Thierry").reduce((s, e) => s + e.amount, 0);
        const aminaPaid = total - thierryPaid;
        const half = total / 2;
        const diff = Math.round(thierryPaid - half);
        const balanceMsg =
          diff === 0
            ? L("Équilibre parfait (0 €).", "Perfectly balanced (0€).")
            : diff > 0
              ? L(`Amina doit ${diff} € à Thierry.`, `Amina owes Thierry €${diff}.`)
              : L(`Thierry doit ${Math.abs(diff)} € à Amina.`, `Thierry owes Amina €${Math.abs(diff)}.`);

        famStage.innerHTML = `
          <div class="demo-inline-form">
            <input type="text" id="fam-exp-label" placeholder="${L("Dépense (ex. Pharmacie)", "Expense (e.g., Pharmacy)")}" />
            <input type="number" id="fam-exp-amount" value="80" style="max-width:95px" />
            <button type="button" id="fam-exp-add" class="btn btn-primary btn-sm">${L("+ Ajouter", "+ Add")}</button>
          </div>
          <div class="demo-result-card">
            <div><strong>${L("Total mensuel :", "Monthly total:")}</strong> ${total} € / 1200 €</div>
            <div><strong>${L("Calcul Tricount :", "Tricount balance:")}</strong> <span class="demo-pill-success">${balanceMsg}</span></div>
          </div>
        `;
        famStage.querySelector("#fam-exp-add").addEventListener("click", () => {
          const label = famStage.querySelector("#fam-exp-label").value.trim() || "Course";
          const amount = Math.max(1, Number(famStage.querySelector("#fam-exp-amount").value) || 0);
          demoState.familyExpenses.push({ id: Date.now(), label, paidBy: "Thierry", amount });
          drawSubtab();
        });
      } else {
        famStage.innerHTML = `
          <div class="demo-result-card">
            <strong>📅 ${L("Menu de la semaine :", "Weekly Meal Plan:")}</strong><br/>
            • ${L("Lundi : Poulet Yassa & Riz", "Monday: Yassa Chicken & Rice")}<br/>
            • ${L("Mardi : Saumon & Légumes rôtis", "Tuesday: Salmon & Roasted Veggies")}<br/>
            <button type="button" id="fam-gen-shop" class="btn btn-primary btn-sm" style="margin-top:0.75rem;">
              🛒 ${L("Générer liste de courses", "Auto-generate grocery list")}
            </button>
            <div id="fam-shop-out" style="margin-top:0.6rem;"></div>
          </div>
        `;
        famStage.querySelector("#fam-gen-shop").addEventListener("click", () => {
          famStage.querySelector("#fam-shop-out").innerHTML = `
            <span class="demo-pill-success">✓ ${L("5 ingrédients ajoutés : Poulet, Oignons, Riz, Saumon, Brocoli", "5 items synced: Chicken, Onions, Rice, Salmon, Broccoli")}</span>
          `;
        });
      }
    }

    stage.querySelectorAll(".demo-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stage.querySelectorAll(".demo-pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        subtab = btn.dataset.sub;
        drawSubtab();
      });
    });

    drawSubtab();
  }

  /* --------------------------------------------------
     3. RECIPE-APP CRUD SIMULATOR (devin/recipeApp)
     -------------------------------------------------- */
  function renderRecipeAppDemo(stage, lang, L) {
    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Simulateur fidèle de l'API Express + SQLite (<code>/api/recipes</code>) : créez, modifiez ou supprimez une recette et observez les requêtes HTTP & SQL générées.",
          "Faithful simulator of the Express + SQLite API (<code>/api/recipes</code>): create, update, or delete recipes and inspect the live HTTP & SQL trace."
        )}</p>
        <div class="demo-row">
          <input type="text" id="rec-title" placeholder="${L("Titre de la recette (ex: Tiep Bou Dien)", "Recipe title (e.g., Pasta Carbonara)")}" />
          <input type="text" id="rec-ing" placeholder="${L("Ingrédients (séparés par virgule)", "Ingredients (comma-separated)")}" />
          <button type="button" id="rec-save" class="btn btn-primary btn-sm">POST /api/recipes</button>
        </div>
        <div id="rec-trace" class="demo-code-mini">HTTP 200 GET /api/recipes → SELECT * FROM recipes ORDER BY created_at DESC;</div>
        <div id="rec-list" class="demo-list"></div>
      </div>
    `;

    function drawList(traceText) {
      if (traceText) stage.querySelector("#rec-trace").textContent = traceText;
      const list = stage.querySelector("#rec-list");
      list.innerHTML = demoState.recipes
        .map(
          (r) => `
        <div class="demo-result-card" style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
          <div>
            <strong>#${r.id} ${esc(r.title)}</strong><br/>
            <small>${esc(r.ingredients)}</small>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-del-rec="${r.id}">DELETE</button>
        </div>`
        )
        .join("");

      list.querySelectorAll("button[data-del-rec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.delRec);
          demoState.recipes = demoState.recipes.filter((r) => r.id !== id);
          drawList(`HTTP 204 DELETE /api/recipes/${id} → DELETE FROM recipes WHERE id = ${id};`);
        });
      });
    }

    stage.querySelector("#rec-save").addEventListener("click", () => {
      const title = stage.querySelector("#rec-title").value.trim();
      const ingredients = stage.querySelector("#rec-ing").value.trim() || "Sel, Poivre, Huile d'olive";
      if (!title) return;
      const id = demoState.nextRecipeId++;
      demoState.recipes.unshift({ id, title, ingredients, instructions: "Cuire 15 min." });
      stage.querySelector("#rec-title").value = "";
      stage.querySelector("#rec-ing").value = "";
      drawList(`HTTP 201 POST /api/recipes → INSERT INTO recipes (id=${id}, title="${title}");`);
    });

    drawList();
  }

  /* --------------------------------------------------
     4. RENDER SEQUENCE DIAGRAMS EXPLORER (devin/render)
     -------------------------------------------------- */
  function renderDiagramsDemo(stage, lang, L) {
    const flows = {
      add: {
        label: L("POST /recipes (Créer)", "POST /recipes (Create)"),
        steps: [
          L("1. User → Frontend : Remplit le formulaire & clique 'Add Recipe'", "1. User → Frontend: Fills form & clicks 'Add Recipe'"),
          L("2. Frontend → Backend : POST /recipes (JSON title, ingredients, instructions)", "2. Frontend → Backend: POST /recipes (JSON payload)"),
          L("3. Backend → Database : INSERT INTO recipes (...)", "3. Backend → Database: INSERT INTO recipes (...)"),
          L("4. Database → Backend : Nouvelle ligne créée (id = 42)", "4. Database → Backend: Row created (id = 42)"),
          L("5. Backend → Frontend : 201 Created + JSON recette", "5. Backend → Frontend: 201 Created + JSON recipe")
        ]
      },
      view: {
        label: L("GET /recipes/:id (Lire)", "GET /recipes/:id (Read)"),
        steps: [
          L("1. User → Frontend : Clique sur une recette", "1. User → Frontend: Clicks a recipe card"),
          L("2. Frontend → Backend : GET /recipes/42", "2. Frontend → Backend: GET /recipes/42"),
          L("3. Backend → Database : SELECT * FROM recipes WHERE id = 42", "3. Backend → Database: SELECT * FROM recipes WHERE id = 42"),
          L("4. Backend → Frontend : 200 OK + Détails complets", "4. Backend → Frontend: 200 OK + Full details")
        ]
      },
      err404: {
        label: L("GET /recipes/999 (Erreur 404)", "GET /recipes/999 (404 Error)"),
        steps: [
          L("1. Frontend → Backend : GET /recipes/999 (id inexistant)", "1. Frontend → Backend: GET /recipes/999 (missing ID)"),
          L("2. Backend → Database : SELECT * FROM recipes WHERE id = 999 → null", "2. Backend → Database: SELECT * FROM recipes WHERE id = 999 → null"),
          L("3. Backend → Frontend : 404 Not Found { error: 'Recette introuvable' }", "3. Backend → Frontend: 404 Not Found { error: 'Not found' }"),
          L("4. Frontend → User : Affiche un message d'alerte propre", "4. Frontend → User: Displays graceful fallback message")
        ]
      }
    };

    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Simulez les diagrammes de séquence générés par Puppeteer & Mermaid dans <code>devin/recipeApp/render</code> :",
          "Step through the sequence diagrams rendered via Puppeteer & Mermaid in <code>devin/recipeApp/render</code>:"
        )}</p>
        <div class="demo-subnav">
          ${Object.entries(flows)
            .map(([k, f], idx) => `<button type="button" class="demo-pill-btn ${idx === 0 ? "active" : ""}" data-flow="${k}">${f.label}</button>`)
            .join("")}
        </div>
        <div id="diag-output" class="demo-result-card"></div>
      </div>
    `;

    function drawFlow(key) {
      const f = flows[key];
      stage.querySelector("#diag-output").innerHTML = f.steps
        .map((s) => `<div class="demo-seq-step">➔ ${esc(s)}</div>`)
        .join("");
    }

    stage.querySelectorAll(".demo-pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stage.querySelectorAll(".demo-pill-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        drawFlow(btn.dataset.flow);
      });
    });

    drawFlow("add");
  }

  /* --------------------------------------------------
     5. EXPRESS REST API PLAYGROUND (Backend + Épicerie)
     -------------------------------------------------- */
  function renderBackendDemo(stage, lang, L) {
    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Testez en direct les endpoints Express de <code>Intro-to-Backend</code> et <code>Gemini-backend/server1.js</code> comme dans Postman :",
          "Test Express endpoints from <code>Intro-to-Backend</code> and <code>Gemini-backend/server1.js</code> live like Postman:"
        )}</p>
        <div class="demo-inline-actions" style="flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" data-ep="user-count">GET /user-count</button>
          <button type="button" class="btn btn-secondary btn-sm" data-ep="products">GET /products</button>
          <button type="button" class="btn btn-secondary btn-sm" data-ep="notfound">GET /products/999</button>
        </div>
        <div class="demo-inline-form">
          <input type="text" id="api-prod-name" placeholder="${L("Nom fruit (ex: ananas)", "Product (e.g., kiwi)")}" />
          <input type="number" id="api-prod-price" value="30" style="max-width:90px" />
          <button type="button" id="api-post-btn" class="btn btn-primary btn-sm">POST /products</button>
        </div>
        <pre id="api-response" class="demo-code-block"></pre>
      </div>
    `;

    const out = stage.querySelector("#api-response");
    function showResp(status, payload) {
      out.textContent = `HTTP ${status}\n${JSON.stringify(payload, null, 2)}`;
    }

    stage.querySelectorAll("button[data-ep]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ep = btn.dataset.ep;
        if (ep === "user-count") showResp("200 OK", { count: 4, users: ["Alice", "Bob", "Charlie", "Morten"] });
        if (ep === "products") showResp("200 OK", demoState.apiProducts);
        if (ep === "notfound") showResp("404 Not Found", { error: "Product not found" });
      });
    });

    stage.querySelector("#api-post-btn").addEventListener("click", () => {
      const name = stage.querySelector("#api-prod-name").value.trim();
      const price = Number(stage.querySelector("#api-prod-price").value);
      if (!name) return showResp("400 Bad Request", { error: "Name and price are required" });
      const created = { id: demoState.nextProductId++, name, price };
      demoState.apiProducts.push(created);
      stage.querySelector("#api-prod-name").value = "";
      showResp("201 Created", created);
    });

    showResp("200 OK", demoState.apiProducts);
  }

  /* --------------------------------------------------
     6. SQL DATABASE QUERY RUNNER (Database-week1.sql)
     -------------------------------------------------- */
  function renderSqlDemo(stage, lang, L) {
    const tasks = [
      { id: 1, title: "Learn SQLite joins", status: "Done", due: "2026-11-14" },
      { id: 2, title: "Build database schema", status: "In progress", due: "2026-11-16" },
      { id: 3, title: "Review database indexing", status: "Not started", due: null },
      { id: 4, title: "Deploy HYF Study Group", status: "Done", due: "2026-11-19" }
    ];

    const queries = [
      {
        label: L("1. Tâches 'Done' (status = Done)", "1. Completed tasks"),
        sql: "SELECT * FROM task WHERE status_id = 3;",
        run: () => tasks.filter((t) => t.status === "Done")
      },
      {
        label: L("2. Sans date limite (IS NULL)", "2. Missing due date (IS NULL)"),
        sql: "SELECT COUNT(*) AS missing_due FROM task WHERE due_date IS NULL;",
        run: () => [{ missing_due: tasks.filter((t) => t.due === null).length }]
      },
      {
        label: L("3. Contient 'database' (LIKE)", "3. Title LIKE '%database%'"),
        sql: "SELECT title, due_date FROM task WHERE title LIKE '%database%';",
        run: () => tasks.filter((t) => t.title.toLowerCase().includes("database")).map((t) => ({ title: t.title, due_date: t.due || "NULL" }))
      },
      {
        label: L("4. Comptage par statut (LEFT JOIN + GROUP BY)", "4. Count by status (LEFT JOIN + GROUP BY)"),
        sql: "SELECT status.name, COUNT(task.id) AS total_tasks FROM status LEFT JOIN task ON status.id = task.status_id GROUP BY status.name ORDER BY total_tasks DESC;",
        run: () => [
          { status_name: "Done", total_tasks: 2 },
          { status_name: "In progress", total_tasks: 1 },
          { status_name: "Not started", total_tasks: 1 }
        ]
      }
    ];

    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Exécutez vos requêtes SQL réelles (<code>Database-week1.sql</code>) sur le jeu de données <code>tasks.sqlite3</code> :",
          "Run your actual SQL queries (<code>Database-week1.sql</code>) on a live <code>tasks.sqlite3</code> dataset:"
        )}</p>
        <div class="demo-row">
          <select id="sql-select">
            ${queries.map((q, i) => `<option value="${i}">${q.label}</option>`).join("")}
          </select>
        </div>
        <pre id="sql-preview" class="demo-code-mini"></pre>
        <div id="sql-table" class="demo-result-card"></div>
      </div>
    `;

    function runSelected() {
      const q = queries[Number(stage.querySelector("#sql-select").value)];
      stage.querySelector("#sql-preview").textContent = q.sql;
      const rows = q.run();
      const cols = Object.keys(rows[0] || {});
      stage.querySelector("#sql-table").innerHTML = `
        <table class="demo-table">
          <thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
          <tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${esc(r[c] ?? "NULL")}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      `;
    }

    stage.querySelector("#sql-select").addEventListener("change", runSelected);
    runSelected();
  }

  /* --------------------------------------------------
     7. VOICE ASSISTANT getReply() (JS Week 4)
     -------------------------------------------------- */
  function renderVoiceAssistantDemo(stage, lang, L) {
    function getReply(command) {
      const lower = command.toLowerCase();
      if (lower.includes("hello my name is")) {
        demoState.voiceName = command.split(/hello my name is/i)[1].trim();
        return "nice to meet you " + demoState.voiceName;
      }
      if (lower.includes("what is my name")) {
        return demoState.voiceName ? "Your name is " + demoState.voiceName : "I don't know your name yet!";
      }
      if (lower.startsWith("add ") && lower.endsWith(" to my todo")) {
        const task = command.split(/add\s+/i)[1].split(/\s+to my todo$/i)[0].trim();
        demoState.voiceTodos.push(task);
        return task + " added to your todo";
      }
      if (lower.startsWith("remove ") && lower.endsWith(" from my todo")) {
        const target = command.split(/remove\s+/i)[1].split(/\s+from my todo$/i)[0].trim();
        const idx = demoState.voiceTodos.findIndex((t) => t.toLowerCase() === target.toLowerCase());
        if (idx !== -1) {
          demoState.voiceTodos.splice(idx, 1);
          return "Removed " + target + " from your todo";
        }
        return "Task not found in your list.";
      }
      if (lower.includes("what is on my todo")) {
        return demoState.voiceTodos.length === 0
          ? "You have no todos right now."
          : `you have ${demoState.voiceTodos.length} todos - ${demoState.voiceTodos.join(" and ")}`;
      }
      if (lower.includes("what day is it today")) {
        const d = new Date();
        return `${d.getDate()}. of ${d.toLocaleString("en-US", { month: "long" })} ${d.getFullYear()}`;
      }
      if (lower.includes("what is")) {
        const expr = lower.replace("what is", "").trim().replaceAll(" ", "");
        const m = expr.match(/^(-?\d+(?:\.\d+)?)([+\-/*%])(-?\d+(?:\.\d+)?)$/);
        if (m) {
          const a = Number(m[1]), op = m[2], b = Number(m[3]);
          if (op === "+") return a + b;
          if (op === "-") return a - b;
          if (op === "*") return a * b;
          if (op === "/") return b !== 0 ? a / b : "Infinity";
          if (op === "%") return a % b;
        }
      }
      return L("Commande non reconnue — essayez un raccourci ci-dessous.", "Command not recognized — try a preset below.");
    }

    const presets = [
      "Hello my name is Thierry",
      "Add IoT dashboard to my todo",
      "What is on my todo",
      "What is 14 * 6",
      "What day is it today"
    ];

    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Exécutez la vraie fonction <code>getReply(command)</code> de votre devoir JavaScript Semaine 4 :",
          "Run the real <code>getReply(command)</code> parser from your JavaScript Week 4 assignment:"
        )}</p>
        <div class="demo-inline-form">
          <input type="text" id="va-cmd" value="Hello my name is Thierry" />
          <button type="button" id="va-send" class="btn btn-primary btn-sm">${L("Exécuter", "Run")}</button>
        </div>
        <div class="demo-inline-actions" style="flex-wrap:wrap;">
          ${presets.map((p) => `<button type="button" class="demo-chip" data-cmd="${esc(p)}">${esc(p)}</button>`).join("")}
        </div>
        <div id="va-reply" class="demo-result-card"></div>
      </div>
    `;

    const input = stage.querySelector("#va-cmd");
    const replyEl = stage.querySelector("#va-reply");

    function exec(cmd) {
      replyEl.innerHTML = `<strong>&gt; ${esc(cmd)}</strong><br/><span class="demo-pill-success">${esc(getReply(cmd))}</span>`;
    }

    stage.querySelector("#va-send").addEventListener("click", () => exec(input.value));
    stage.querySelectorAll(".demo-chip").forEach((c) => {
      c.addEventListener("click", () => {
        input.value = c.dataset.cmd;
        exec(c.dataset.cmd);
      });
    });

    exec(input.value);
  }

  /* --------------------------------------------------
     8. FRONTEND DOM LAB (Hogwarts + hyfBay + Filter)
     -------------------------------------------------- */
  function renderFrontendDomDemo(stage, lang, L) {
    const houses = ["Gryffindor 🦁", "Hufflepuff 🦡", "Ravenclaw 🦅", "Slytherin 🐍"];
    const resources = [
      { titre: "Maths pour les Nuls", desc: L("Renforcer ses acquis depuis zéro", "Build core math skills from scratch") },
      { titre: "Maintenance", desc: L("Passionné de maintenance systèmes", "Systems & hardware maintenance guide") },
      { titre: "Anglais", desc: L("Communiquer avec le monde entier", "Global tech communication") },
      { titre: "hyfBay Drone", desc: L("Produit dynamique • 1 450 DKK • ★ 9/10", "Dynamic item • 1,450 DKK • ★ 9/10") }
    ];

    stage.innerHTML = `
      <div class="demo-box">
        <div class="demo-result-card">
          <strong>🧙 Hogwarts House Assigner</strong>
          <div class="demo-inline-form" style="margin-top:0.5rem;">
            <input type="text" id="hog-name" value="Thierry" placeholder="${L("Prénom...", "Student name...")}" />
            <button type="button" id="hog-btn" class="btn btn-primary btn-sm">${L("Assigner Maison", "Sort House")}</button>
          </div>
          <div id="hog-res" style="margin-top:0.5rem;"></div>
        </div>
        <div class="demo-result-card">
          <strong>🔎 ${L("Catalogue DOM filtrable en direct (Module 3)", "Live Filtered DOM Catalog (Module 3)")}</strong>
          <input type="text" id="cat-filter" placeholder="${L("Filtrer (ex: maths, drone)...", "Filter (e.g., maths, drone)...")}" style="margin-top:0.5rem;width:100%;" />
          <div id="cat-list" class="demo-list" style="margin-top:0.6rem;"></div>
        </div>
      </div>
    `;

    stage.querySelector("#hog-btn").addEventListener("click", () => {
      const name = stage.querySelector("#hog-name").value.trim() || "Student";
      const house = houses[Math.floor(Math.random() * houses.length)];
      stage.querySelector("#hog-res").innerHTML = `<span class="demo-pill-success">${esc(name)} → ${house}</span>`;
    });

    const catInput = stage.querySelector("#cat-filter");
    const catList = stage.querySelector("#cat-list");
    function drawCat() {
      const q = catInput.value.trim().toLowerCase();
      const filtered = resources.filter((r) => r.titre.toLowerCase().includes(q));
      catList.innerHTML = filtered.length
        ? filtered.map((r) => `<div class="demo-list-line"><strong>${esc(r.titre)}</strong><span>${esc(r.desc)}</span></div>`).join("")
        : `<em>${L("Aucun résultat", "No matches")}</em>`;
    }
    catInput.addEventListener("input", drawCat);
    drawCat();
  }

  /* --------------------------------------------------
     9. JS FOUNDATIONS SUITE (Pizza, Travel, Housey Pricey, Class 07)
     -------------------------------------------------- */
  function renderJsFoundationsDemo(stage, lang, L) {
    let mode = "pizza";
    stage.innerHTML = `
      <div class="demo-box">
        <div class="demo-subnav">
          <button type="button" class="demo-pill-btn active" data-m="pizza">🍕 Pizza (W1)</button>
          <button type="button" class="demo-pill-btn" data-m="house">🏠 Housey Pricey (W1)</button>
          <button type="button" class="demo-pill-btn" data-m="travel">⏱️ ${L("Trajet (W3)", "Travel (W3)")}</button>
          <button type="button" class="demo-pill-btn" data-m="class07">🎓 Class 07 (W2)</button>
        </div>
        <div id="jsf-body"></div>
      </div>
    `;

    const body = stage.querySelector("#jsf-body");
    const classStudents = ["Koffi YAO", "Kouakou KAN", "Zah BI"];

    function drawMode() {
      if (mode === "pizza") {
        body.innerHTML = `
          <div class="demo-grid-2">
            <div class="demo-row"><label>Pizza</label><select id="p-name"><option value="37">Hawaii (37 DKK)</option><option value="45">Margherita (45 DKK)</option><option value="55">Garba Special (55 DKK)</option></select></div>
            <div class="demo-row"><label>${L("Quantité", "Quantity")}</label><input type="number" id="p-qty" value="5" min="1" /></div>
          </div>
          <label class="demo-check-row"><input type="checkbox" id="p-take" checked /> ${L("À emporter", "Takeaway")}</label>
          <div id="p-out" class="demo-result-card"></div>
        `;
        const calc = () => {
          const price = Number(body.querySelector("#p-name").value);
          const qty = Math.max(1, Number(body.querySelector("#p-qty").value) || 1);
          const take = body.querySelector("#p-take").checked;
          const name = body.querySelector("#p-name").selectedOptions[0].text.split(" (")[0];
          body.querySelector("#p-out").textContent = `New pizza order (Takeaway: ${take}): ${qty}x ${name}, total: ${price * qty} DKK`;
        };
        body.querySelectorAll("select,input").forEach((el) => el.addEventListener("input", calc));
        calc();
      } else if (mode === "house") {
        body.innerHTML = `
          <div class="demo-grid-2">
            <div class="demo-row"><label>${L("Volume (m³ : L×H×P)", "Volume (m³: W×H×D)")}</label><input type="number" id="h-vol" value="800" /></div>
            <div class="demo-row"><label>${L("Jardin (m²)", "Garden (m²)")}</label><input type="number" id="h-gar" value="100" /></div>
          </div>
          <div class="demo-row"><label>${L("Prix demandé (DKK)", "Asking price (DKK)")}</label><input type="number" id="h-ask" value="2500000" /></div>
          <div id="h-out" class="demo-result-card"></div>
        `;
        const calc = () => {
          const vol = Number(body.querySelector("#h-vol").value) || 0;
          const gar = Number(body.querySelector("#h-gar").value) || 0;
          const ask = Number(body.querySelector("#h-ask").value) || 0;
          const est = vol * 2.5 * 1000 + gar * 300;
          const verdict = est < ask ? "GOOD DEAL ✅" : "BAD DEAL ⚠️";
          body.querySelector("#h-out").textContent = `${L("Coût estimé", "Estimated value")}: ${est.toLocaleString()} DKK vs ${ask.toLocaleString()} DKK → ${verdict}`;
        };
        body.querySelectorAll("input").forEach((el) => el.addEventListener("input", calc));
        calc();
      } else if (mode === "travel") {
        body.innerHTML = `
          <div class="demo-grid-2">
            <div class="demo-row"><label>${L("Vitesse (km/h)", "Speed (km/h)")}</label><input type="number" id="t-spd" value="50" min="1" /></div>
            <div class="demo-row"><label>${L("Distance (km)", "Distance (km)")}</label><input type="number" id="t-dst" value="432" min="1" /></div>
          </div>
          <div id="t-out" class="demo-result-card"></div>
        `;
        const calc = () => {
          const s = Math.max(1, Number(body.querySelector("#t-spd").value) || 1);
          const d = Math.max(0, Number(body.querySelector("#t-dst").value) || 0);
          const mins = Math.round((d / s) * 60);
          body.querySelector("#t-out").textContent = `${Math.floor(mins / 60)} hours and ${mins % 60} minutes`;
        };
        body.querySelectorAll("input").forEach((el) => el.addEventListener("input", calc));
        calc();
      } else {
        body.innerHTML = `
          <div class="demo-inline-form">
            <input type="text" id="c-stu" placeholder="${L("Nom (essayez 'Queen' !)", "Name (try 'Queen'!)")}" value="Queen" />
            <button type="button" id="c-add" class="btn btn-primary btn-sm">${L("+ Ajouter à Class 07", "+ Add to Class 07")}</button>
          </div>
          <div id="c-out" class="demo-result-card"></div>
        `;
        const drawClass = (msg = "") => {
          body.querySelector("#c-out").innerHTML = `${msg ? `<div><strong>${esc(msg)}</strong></div>` : ""}<div>Class 07 (${classStudents.length}): ${classStudents.map(esc).join(", ")}</div>`;
        };
        body.querySelector("#c-add").addEventListener("click", () => {
          const name = body.querySelector("#c-stu").value.trim();
          if (!name) return drawClass("Cannot add an empty string.");
          if (classStudents.includes(name)) return drawClass(`Student ${name} is already in the class.`);
          if (classStudents.length >= 6 && name !== "Queen") return drawClass("Cannot add more students to class 07 (max 6 unless Queen!)");
          classStudents.push(name);
          drawClass(`Welcome to class 07, ${name}!`);
        });
        drawClass();
      }
    }

    stage.querySelectorAll(".demo-pill-btn").forEach((b) => {
      b.addEventListener("click", () => {
        stage.querySelectorAll(".demo-pill-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        mode = b.dataset.m;
        drawMode();
      });
    });

    drawMode();
  }

  /* --------------------------------------------------
     10. AI COLOR LAB & GIT WORKFLOW
     -------------------------------------------------- */
  function renderAiColorLabDemo(stage, lang, L) {
    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Testez le générateur hexadécimal accessible au clavier (<code>Intro-to-Using-AI/week1/script.js</code>) et le simulateur de workflow Git :",
          "Test your keyboard-accessible hex generator (<code>Intro-to-Using-AI/week1/script.js</code>) and Git workflow check:"
        )}</p>
        <div id="color-swatch" class="demo-color-box">
          <span id="color-hex">#38BDF8</span>
          <button type="button" id="color-gen-btn" class="btn btn-primary btn-sm">${L("Changer la couleur", "Generate Color")}</button>
        </div>
        <div class="demo-result-card">
          <strong>Git Branches (<code>hyf-foundation</code>) :</strong><br/>
          <code>main</code> → <code>git-week1</code> → <code>intro-using-ai</code> → <code>assignment-js-week2..4</code> → <code>database</code> → <code>intro-backend-week1</code> → <code>assignment-intro-to-frontend</code>
        </div>
      </div>
    `;

    const swatch = stage.querySelector("#color-swatch");
    const hexEl = stage.querySelector("#color-hex");
    const luminance = (hex) => {
      const channels = hex.match(/[0-9A-F]{2}/gi).map((channel) => parseInt(channel, 16) / 255);
      const linear = channels.map((channel) => (
        channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      ));
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (first, second) => {
      const [lighter, darker] = [first, second].sort((a, b) => b - a);
      return (lighter + 0.05) / (darker + 0.05);
    };
    const adjustLuminance = (hex, target, lighten) => {
      const channels = hex.match(/[0-9A-F]{2}/gi).map((channel) => parseInt(channel, 16));
      let low = 0;
      let high = 1;
      for (let i = 0; i < 24; i++) {
        const amount = (low + high) / 2;
        const adjusted = channels.map((channel) => Math.round(
          lighten ? channel + (255 - channel) * amount : channel * (1 - amount)
        ));
        const candidate = `#${adjusted.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
        const reachedTarget = lighten ? luminance(candidate) >= target : luminance(candidate) <= target;
        if (reachedTarget) high = amount;
        else low = amount;
      }
      const adjusted = channels.map((channel) => Math.round(
        lighten ? channel + (255 - channel) * high : channel * (1 - high)
      ));
      return `#${adjusted.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    };
    const darkTextLuminance = luminance("#0F172A");
    const setSwatchColor = (color) => {
      let accessibleColor = color;
      let backgroundLuminance = luminance(accessibleColor);
      let darkTextContrast = contrast(backgroundLuminance, darkTextLuminance);
      let lightTextContrast = contrast(backgroundLuminance, 1);
      if (Math.max(darkTextContrast, lightTextContrast) < 4.5) {
        accessibleColor = darkTextContrast >= lightTextContrast
          ? adjustLuminance(color, 4.6 * (darkTextLuminance + 0.05) - 0.05, true)
          : adjustLuminance(color, 1.05 / 4.6 - 0.05, false);
        backgroundLuminance = luminance(accessibleColor);
        darkTextContrast = contrast(backgroundLuminance, darkTextLuminance);
        lightTextContrast = contrast(backgroundLuminance, 1);
      }
      swatch.style.backgroundColor = accessibleColor;
      swatch.style.color = darkTextContrast >= lightTextContrast ? "#0f172a" : "#ffffff";
      hexEl.textContent = accessibleColor;
    };
    setSwatchColor("#38BDF8");
    stage.querySelector("#color-gen-btn").addEventListener("click", () => {
      const letters = "0123456789ABCDEF";
      let color = "#";
      for (let i = 0; i < 6; i++) color += letters[Math.floor(Math.random() * 16)];
      setSwatchColor(color);
    });
  }

  /* --------------------------------------------------
     11. PRACTICE JS SUITE (Tesla Inspector & Ticket Pricing)
     -------------------------------------------------- */
  function renderPracticeJsDemo(stage, lang, L) {
    stage.innerHTML = `
      <div class="demo-box">
        <div class="demo-result-card">
          <strong>🎟️ ${L("Calculateur Tarif Billet (Projet Module 1)", "Ticket Price Calculator (Module 1)")}</strong>
          <div class="demo-grid-2" style="margin-top:0.5rem;">
            <div class="demo-row"><label>${L("Âge", "Age")}</label><input type="number" id="tk-age" value="24" min="1" /></div>
            <div class="demo-row" style="justify-content:center;"><label class="demo-check-row"><input type="checkbox" id="tk-stu" checked /> ${L("Étudiant", "Student")}</label></div>
          </div>
          <div id="tk-out" style="margin-top:0.4rem;"></div>
        </div>
        <div class="demo-result-card">
          <strong>⚡ ${L("Inspecteur Véhicule & IoT (Module 2)", "Vehicle & EV Inspector (Module 2)")}</strong>
          <div class="demo-grid-2" style="margin-top:0.5rem;">
            <div class="demo-row"><label>${L("Marque", "Brand")}</label><input type="text" id="car-brand" value="Tesla" /></div>
            <div class="demo-row"><label>${L("Vitesse (km/h)", "Speed (km/h)")}</label><input type="number" id="car-speed" value="120" /></div>
          </div>
          <label class="demo-check-row"><input type="checkbox" id="car-ev" checked /> ${L("100% Électrique", "100% Electric")}</label>
          <div id="car-out" style="margin-top:0.4rem;"></div>
        </div>
      </div>
    `;

    function update() {
      const age = Number(stage.querySelector("#tk-age").value) || 0;
      const isStu = stage.querySelector("#tk-stu").checked;
      const price = age < 12 ? "5€" : isStu ? "8€" : "12€";
      stage.querySelector("#tk-out").innerHTML = `<span class="demo-pill-success">${L("Prix du billet :", "Ticket price:")} ${price}</span>`;

      const brand = stage.querySelector("#car-brand").value.trim() || "EV";
      const speed = Number(stage.querySelector("#car-speed").value) || 0;
      const isEv = stage.querySelector("#car-ev").checked;
      stage.querySelector("#car-out").textContent = isEv
        ? L(`La ${brand} roule à ${speed} km/h (Électrique ⚡)`, `${brand} cruising at ${speed} km/h (Electric ⚡)`)
        : L(`La ${brand} roule à ${speed} km/h (Thermique ⛽)`, `${brand} cruising at ${speed} km/h (Combustion ⛽)`);
    }

    stage.querySelectorAll("input").forEach((el) => el.addEventListener("input", update));
    update();
  }

  /* --------------------------------------------------
     12. WEB SHOWCASE PACK (Navbar + Order Form + WaveRivers)
     -------------------------------------------------- */
  function renderWebShowcaseDemo(stage, lang, L) {
    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Simulateur interactif regroupant le menu hamburger (<code>Navbar-exo</code>) et le sélecteur de paiement (<code>Order-Form</code>) :",
          "Interactive sandbox combining the hamburger menu (<code>Navbar-exo</code>) and checkout payment selector (<code>Order-Form</code>):"
        )}</p>
        <div class="demo-mini-nav">
          <span>🏄 WaveRivers / Faiz Dev</span>
          <button type="button" id="wb-burger" class="btn btn-secondary btn-sm">☰ Menu</button>
        </div>
        <div id="wb-menu-drawer" class="demo-result-card" style="display:none;">
          ${L("Liens mobiles : Accueil • Services • À propos • Contact", "Mobile links: Home • Services • About • Contact")}
        </div>
        <div class="demo-result-card">
          <strong>💳 ${L("Checkout Order-Form", "Order-Form Checkout")}</strong>
          <div class="demo-inline-actions" style="margin-top:0.6rem;">
            <label class="demo-check-row"><input type="radio" name="pay" value="VISA" checked /> VISA</label>
            <label class="demo-check-row"><input type="radio" name="pay" value="PayPal" /> PayPal</label>
          </div>
          <div id="wb-pay-out" style="margin-top:0.5rem;"></div>
        </div>
      </div>
    `;

    const drawer = stage.querySelector("#wb-menu-drawer");
    const burger = stage.querySelector("#wb-burger");
    burger.addEventListener("click", () => {
      const open = drawer.style.display === "none";
      drawer.style.display = open ? "block" : "none";
      burger.textContent = open ? "✕ Close" : "☰ Menu";
    });

    const payOut = stage.querySelector("#wb-pay-out");
    const updatePay = () => {
      const method = stage.querySelector('input[name="pay"]:checked').value;
      payOut.innerHTML = `<span class="demo-pill-success">${L("Moyen sélectionné :", "Selected payment:")} ${method} ✓</span>`;
    };
    stage.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener("change", updatePay));
    updatePay();
  }

  /* --------------------------------------------------
     13. PORTFOLIO-BLOG SELF INSPECTOR
     -------------------------------------------------- */
  function renderPortfolioSelfDemo(stage, lang, L) {
    const theme = document.documentElement.getAttribute("data-theme") || "dark";
    stage.innerHTML = `
      <div class="demo-box">
        <p class="demo-intro">${L(
          "Inspecteur en temps réel de l'architecture du portfolio :",
          "Live runtime inspector of this portfolio's architecture:"
        )}</p>
        <div class="demo-result-card">
          <div>• ${L("Langue active :", "Active language:")} <strong>${lang.toUpperCase()}</strong></div>
          <div>• ${L("Thème actif :", "Active theme:")} <strong>${theme}</strong></div>
          <div>• ${L("Modules HYF chargés :", "HYF modules loaded:")} <strong>${window.HYF_MODULES.length}</strong> (Career Training = ${L("En cours", "In Progress")})</div>
          <div>• ${L("Projets avec démos actives :", "Projects with live demos:")} <strong>${window.PROJECTS.length} / ${window.PROJECTS.length} (100%)</strong></div>
        </div>
        <div class="demo-inline-actions">
          <button type="button" id="self-lang-btn" class="btn btn-primary btn-sm">${L("Basculer en Anglais (EN)", "Switch to French (FR)")}</button>
          <button type="button" id="self-theme-btn" class="btn btn-secondary btn-sm">${L("Basculer Thème", "Toggle Theme")}</button>
        </div>
      </div>
    `;

    stage.querySelector("#self-lang-btn").addEventListener("click", () => {
      window.setPortfolioLanguage(lang === "fr" ? "en" : "fr");
      window.renderProjectDemo("portfolio-blog", stage.closest(".modal-body"), window.getPortfolioPreference("portfolio-lang") || "fr");
    });

    stage.querySelector("#self-theme-btn").addEventListener("click", () => {
      document.getElementById("theme-toggle").click();
      window.renderProjectDemo("portfolio-blog", stage.closest(".modal-body"), lang);
    });
  }
})();
