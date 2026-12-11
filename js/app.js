/* ============================================================
   Логика сайта: портфолио, лайтбокс, фильмография
   ============================================================ */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Утилиты ---------- */

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const esc = (value = "") =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  const plural = (count, forms) => {
    const abs = Math.abs(count) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    if (last === 1) return forms[0];
    return forms[2];
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Данные ---------- */

  const site = typeof SITE !== "undefined" ? SITE : {};
  const works = Array.isArray(typeof WORKS !== "undefined" ? WORKS : null) ? WORKS : [];
  const categories = typeof WORK_CATEGORIES !== "undefined" ? WORK_CATEGORIES : {};
  const films = Array.isArray(typeof FILMS !== "undefined" ? FILMS : null) ? FILMS : [];
  const projects = Array.isArray(typeof PROJECTS !== "undefined" ? PROJECTS : null) ? PROJECTS : [];

  const profession = site.profession || "Художник по гриму";

  const state = {
    workCategory: "all",
    era: "all",
    filmQuery: "",
  };

  /* ---------- Тема ---------- */

  const root = document.documentElement;
  const themeToggle = $("#themeToggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const THEME_COLORS = { dark: "#0a0a0d", light: "#f5f0e7" };

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[theme]);
    if (themeToggle) {
      themeToggle.setAttribute("aria-label", theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
      themeToggle.setAttribute("title", theme === "dark" ? "Светлая тема" : "Тёмная тема");
    }
    if (persist) {
      try {
        localStorage.setItem("filmography-theme", theme);
      } catch (error) {
        /* приватный режим — просто игнорируем */
      }
    }
  }

  applyTheme(root.dataset.theme === "light" ? "light" : "dark", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------- Общая информация ---------- */

  function renderSite() {
    const name = site.name || "Васелина Томенко";
    document.title = `${name} — ${(site.profession || "художник по гриму").toLowerCase()}`;

    const names = $$('[data-bind="name"]');
    names.forEach((el) => {
      el.textContent = name;
    });

    const brandPhoto = $("#brandPhoto");
    if (brandPhoto) {
      if (site.brandPhoto) brandPhoto.src = site.brandPhoto;
      else brandPhoto.hidden = true;
    }

    const heroName = $('.hero-title [data-bind="name"]');
    if (heroName) {
      const words = name.trim().split(/\s+/);
      const lastWord = words.pop();
      const firstPart = words.length ? `${esc(words.join(" "))} ` : "";
      heroName.innerHTML = `${firstPart}<em>${esc(lastWord)}</em>`;
    }

    const initials =
      site.initials ||
      name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();

    $$('[data-bind="initials"]').forEach((el) => {
      el.textContent = initials;
    });

    $$('[data-bind="role"]').forEach((el) => {
      el.textContent = site.role || "";
    });

    $$('[data-bind="availability"]').forEach((el) => {
      el.textContent = site.availability || "";
      if (!site.availability) el.parentElement.hidden = true;
    });

    $$('[data-bind="tagline"]').forEach((el) => {
      el.textContent = site.tagline || "";
    });

    $$('[data-bind="contactNote"]').forEach((el) => {
      el.textContent = site.contactNote || "";
    });

    const aboutText = $("#aboutText");
    if (aboutText) {
      aboutText.innerHTML = (site.about || [])
        .map((paragraph) => `<p>${esc(paragraph)}</p>`)
        .join("");
    }

    const aboutFacts = $("#aboutFacts");
    if (aboutFacts) {
      aboutFacts.innerHTML = (site.facts || [])
        .map(
          (fact) => `<div class="fact">
            <span class="fact-key">${esc(fact.key)}</span>
            <span class="fact-value">${esc(fact.value)}</span>
          </div>`
        )
        .join("");
    }

    const contactLinks = $("#contactLinks");
    if (contactLinks) {
      contactLinks.innerHTML = (site.contacts || [])
        .map((contact) => {
          const external = /^https?:\/\//i.test(contact.href || "");
          return `<a class="contact-card" href="${esc(contact.href || "#")}"${
            external ? ' target="_blank" rel="noopener noreferrer"' : ""
          }>
            <span>
              <span class="label">${esc(contact.label)}</span>
              <span class="value">${esc(contact.value)}</span>
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
          </a>`;
        })
        .join("");
    }

    const aboutPhotoEl = $("#aboutPhoto");
    if (aboutPhotoEl) {
      const photo = site.aboutPhoto;
      if (photo && photo.src) {
        aboutPhotoEl.src = photo.src;
        aboutPhotoEl.alt = photo.alt || "";
        if (photo.width) aboutPhotoEl.setAttribute("width", photo.width);
        if (photo.height) aboutPhotoEl.setAttribute("height", photo.height);
        if (photo.position) aboutPhotoEl.style.objectPosition = photo.position;
        const caption = $("#aboutPhotoCaption");
        if (caption) caption.textContent = photo.caption || "";
      } else {
        const figure = aboutPhotoEl.closest(".about-photo");
        if (figure) figure.hidden = true;
      }
    }

    const contactPhotoEl = $("#contactPhoto");
    if (contactPhotoEl) {
      const photo = site.contactPhoto;
      if (photo && photo.src) {
        contactPhotoEl.src = photo.src;
        contactPhotoEl.alt = photo.alt || "";
        if (photo.width) contactPhotoEl.setAttribute("width", photo.width);
        if (photo.height) contactPhotoEl.setAttribute("height", photo.height);
        if (photo.position) contactPhotoEl.style.objectPosition = photo.position;
      } else {
        contactPhotoEl.hidden = true;
      }
    }

    const footerYear = $("#footerYear");
    if (footerYear) footerYear.textContent = new Date().getFullYear();
  }

  function renderStats() {
    const statsEl = $("#heroStats");
    if (!statsEl) return;

    let stats = site.stats;
    if (!Array.isArray(stats) || !stats.length) {
      const years = site.since ? Math.max(0, new Date().getFullYear() - site.since) : null;
      const totalWorks = films.length + projects.length;

      stats = [
        {
          value: totalWorks,
          label: plural(totalWorks, ["фильм", "фильма", "фильмов"]),
        },
        {
          value: years != null ? years : "—",
          label: years != null ? plural(years, ["год в кино", "года в кино", "лет в кино"]) : "лет в кино",
        },
      ];
    }

    statsEl.innerHTML = stats
      .map(
        (stat) => `<li>
          <span class="stat-value">${esc(stat.value)}</span>
          <span class="stat-label">${esc(stat.label)}</span>
        </li>`
      )
      .join("");
  }

  function renderCollage() {
    const collage = $("#heroCollage");
    if (!collage) return;

    const picked = [];
    const heroIds = Array.isArray(site.heroWorks) ? site.heroWorks : [];

    heroIds.forEach((id) => {
      const work = works.find((item) => item.id === id);
      if (work && !picked.includes(work)) picked.push(work);
    });

    works.forEach((work) => {
      if (picked.length < 3 && !picked.includes(work)) picked.push(work);
    });

    collage.innerHTML = picked
      .slice(0, 3)
      .map(
        (work) => `<div class="collage-item">
          <img src="${esc(work.src)}" alt="" width="${esc(work.width)}" height="${esc(work.height)}" loading="eager" decoding="async">
        </div>`
      )
      .join("");
  }

  /* ---------- Портфолио ---------- */

  const workFilter = $("#workFilter");
  const worksGrid = $("#worksGrid");

  function categoryLabel(key) {
    return categories[key] ? categories[key].label : key;
  }

  function filteredWorks() {
    const list = works.filter((work) => state.workCategory === "all" || work.category === state.workCategory);
    const order = Array.isArray(site.workOrder) ? site.workOrder : [];

    if (order.length) {
      list.sort((a, b) => {
        const ai = order.indexOf(a.id);
        const bi = order.indexOf(b.id);
        return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
      });
    }

    return list;
  }

  function renderWorkChips() {
    if (!workFilter) return;

    const keys = Object.keys(categories).filter((key) => works.some((work) => work.category === key));

    const items = [{ key: "all", label: "Все работы", count: works.length }].concat(
      keys.map((key) => ({
        key,
        label: categoryLabel(key),
        count: works.filter((work) => work.category === key).length,
      }))
    );

    workFilter.innerHTML = items
      .map(
        (item) => `<button class="chip${state.workCategory === item.key ? " is-active" : ""}" type="button"
          data-work-cat="${esc(item.key)}" aria-pressed="${state.workCategory === item.key}">
          ${esc(item.label)}<span class="chip-count">${item.count}</span>
        </button>`
      )
      .join("");
  }

  function renderWorks() {
    if (!worksGrid) return;

    const list = filteredWorks();

    worksGrid.innerHTML = list
      .map((work, index) => {
        const cat = categoryLabel(work.category);
        const label = work.title ? `${cat} — ${work.title}` : cat;

        return `<button class="work-card" type="button" data-work="${esc(work.id)}"
          aria-label="Открыть фото: ${esc(label)}" style="--i:${Math.min(index, 12)}">
          <img src="${esc(work.src)}" alt="" width="${esc(work.width)}" height="${esc(work.height)}" loading="lazy" decoding="async"${
            work.position ? ` style="object-position:${esc(work.position)}"` : ""
          }>
          <span class="work-meta">
            <span class="work-cat">${esc(cat)}</span>
          </span>
        </button>`;
      })
      .join("");
  }

  if (workFilter) {
    workFilter.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-work-cat]");
      if (!chip) return;
      state.workCategory = chip.dataset.workCat;
      renderWorkChips();
      renderWorks();
    });
  }

  /* ---------- Лайтбокс ---------- */

  const lightbox = $("#lightbox");
  const lbImage = $("#lightboxImage");
  const lbCat = $("#lightboxCat");
  const lbCounter = $("#lightboxCounter");
  const lbDialog = lightbox ? $(".lightbox-dialog", lightbox) : null;
  const lbPrev = lightbox ? $("[data-lb-prev]", lightbox) : null;
  const lbNext = lightbox ? $("[data-lb-next]", lightbox) : null;
  const lbClose = lightbox ? $(".lightbox-close", lightbox) : null;

  let lbList = [];
  let lbIndex = 0;
  let lbLastFocus = null;

  function updateLightbox() {
    const item = lbList[lbIndex];
    if (!item) return;

    lbImage.src = item.src;
    lbImage.alt = item.alt || item.title;
    lbCat.textContent = categoryLabel(item.category);
    lbCounter.textContent = `${lbIndex + 1} / ${lbList.length}`;
    if (lbDialog) lbDialog.setAttribute("aria-label", `Просмотр работы: ${item.title}`);

    const single = lbList.length < 2;
    if (lbPrev) lbPrev.disabled = single;
    if (lbNext) lbNext.disabled = single;

    // Подгружаем соседние кадры, чтобы переключение было мгновенным
    if (!prefersReducedMotion && lbList.length > 1) {
      [-1, 1].forEach((delta) => {
        const neighbour = lbList[(lbIndex + delta + lbList.length) % lbList.length];
        if (neighbour) {
          const preload = new Image();
          preload.src = neighbour.src;
        }
      });
    }
  }

  function openLightbox(id, trigger) {
    if (!lightbox) return;

    lbList = filteredWorks();
    const index = lbList.findIndex((work) => work.id === id);
    if (index < 0) return;

    lbIndex = index;
    lbLastFocus = trigger || document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add("modal-open");
    updateLightbox();
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;

    lightbox.hidden = true;
    document.body.classList.remove("modal-open");
    if (lbImage) lbImage.removeAttribute("src");
    if (lbLastFocus && typeof lbLastFocus.focus === "function") lbLastFocus.focus();
    lbLastFocus = null;
  }

  function stepLightbox(delta) {
    if (lbList.length < 2) return;
    lbIndex = (lbIndex + delta + lbList.length) % lbList.length;
    updateLightbox();
  }

  if (worksGrid) {
    worksGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-work]");
      if (card) openLightbox(card.dataset.work, card);
    });
  }

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target.closest("[data-lb-close]")) {
        closeLightbox();
        return;
      }
      if (event.target.closest("[data-lb-prev]")) stepLightbox(-1);
      if (event.target.closest("[data-lb-next]")) stepLightbox(1);
    });

    document.addEventListener("keydown", (event) => {
      if (lightbox.hidden) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
        return;
      }

      if (event.key === "Tab") {
        const focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', lightbox).filter(
          (el) => el.offsetParent !== null
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Фильмография ---------- */

  const ERAS = [
    { key: "all", label: "Все годы", from: 0, to: 9999 },
    { key: "2000", label: "2000-е", from: 2000, to: 2009 },
    { key: "2010", label: "2010-е", from: 2010, to: 2019 },
    { key: "2020", label: "2020-е", from: 2020, to: 2029 },
  ];

  const eraFilter = $("#eraFilter");
  const filmSearch = $("#filmSearch");
  const filmList = $("#filmList");
  const filmCount = $("#filmCount");
  const filmEmpty = $("#filmEmpty");
  const projectGrid = $("#projectGrid");
  const projectsBlock = $(".projects");

  function renderEraChips() {
    if (!eraFilter) return;

    eraFilter.innerHTML = ERAS.map((era) => {
      const count = films.filter((film) => film.year >= era.from && film.year <= era.to).length;
      return `<button class="chip${state.era === era.key ? " is-active" : ""}" type="button"
        data-era="${era.key}" aria-pressed="${state.era === era.key}">
        ${esc(era.label)}<span class="chip-count">${count}</span>
      </button>`;
    }).join("");
  }

  function filteredFilms() {
    const era = ERAS.find((item) => item.key === state.era) || ERAS[0];
    const query = state.filmQuery.trim().toLowerCase();

    return films
      .filter((film) => {
        if (film.year < era.from || film.year > era.to) return false;
        if (!query) return true;

        return [film.title, film.director, film.year].join(" ").toLowerCase().includes(query);
      })
      .sort((a, b) => b.year - a.year || String(a.title).localeCompare(String(b.title), "ru"));
  }

  function renderFilms() {
    if (!filmList) return;

    const list = filteredFilms();

    filmList.innerHTML = list
      .map(
        (film) => `<li class="film-row">
          <span class="film-year">${esc(film.year)}</span>
          <div class="film-main">
            <h3 class="film-title">${esc(film.title)}</h3>
            <p class="film-director">Режиссёр: ${esc(film.director)}</p>
          </div>
          <span class="film-role">${esc(profession)}</span>
        </li>`
      )
      .join("");

    if (filmCount) {
      const total = films.length;
      const label = plural(total, ["фильм", "фильма", "фильмов"]);
      filmCount.textContent = list.length === total ? `${total} ${label}` : `${list.length} из ${total} ${label}`;
    }

    if (filmEmpty) filmEmpty.hidden = list.length > 0;
  }

  function renderProjects() {
    if (!projectGrid) return;

    if (!projects.length) {
      if (projectsBlock) projectsBlock.hidden = true;
      return;
    }

    projectGrid.innerHTML = projects
      .map(
        (project) => `<article class="project-card">
          <span class="project-label">Проект</span>
          <h4>${esc(project.title)}</h4>
          <p>Режиссёр: ${esc(project.director)}</p>
        </article>`
      )
      .join("");
  }

  function resetFilmFilters() {
    state.era = "all";
    state.filmQuery = "";
    if (filmSearch) filmSearch.value = "";
    renderEraChips();
    renderFilms();
  }

  if (eraFilter) {
    eraFilter.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-era]");
      if (!chip) return;
      state.era = chip.dataset.era;
      renderEraChips();
      renderFilms();
    });
  }

  if (filmSearch) {
    filmSearch.addEventListener("input", (event) => {
      state.filmQuery = event.target.value;
      renderFilms();
    });

    filmSearch.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && filmSearch.value) {
        filmSearch.value = "";
        state.filmQuery = "";
        renderFilms();
      }
    });
  }

  const resetButton = $("#resetFilmFilters");
  if (resetButton) resetButton.addEventListener("click", resetFilmFilters);

  /* ---------- Мобильное меню ---------- */

  const header = $("#siteHeader");
  const nav = $("#siteNav");
  const menuToggle = $("#menuToggle");

  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* ---------- Шапка при скролле ---------- */

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Подсветка активного раздела ---------- */

  const navLinks = $$("[data-spy]");
  const sections = ["portfolio", "films", "about", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (navLinks.length && sections.length) {
    const updateSpy = () => {
      const probe = window.scrollY + window.innerHeight * 0.35;
      let currentId = "";

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top + window.scrollY <= probe) {
          currentId = section.id;
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.spy === currentId);
      });
    };

    updateSpy();
    window.addEventListener("scroll", updateSpy, { passive: true });
    window.addEventListener("resize", updateSpy);
  }

  /* ---------- Плавное появление блоков ---------- */

  function initReveal() {
    const elements = $$(".reveal");
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ---------- Запуск ---------- */

  try {
    renderSite();
    renderStats();
    renderCollage();
    renderWorkChips();
    renderWorks();
    renderEraChips();
    renderFilms();
    renderProjects();
  } finally {
    // Даже если данные сломаны, контент не должен остаться скрытым
    initReveal();
  }
})();
