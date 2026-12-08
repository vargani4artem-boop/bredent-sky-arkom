(() => {
  // 0. Bulletproof floating header (fixed on scroll past top co-branding strip)
  const siteHeader = document.getElementById("siteHeader");
  const cobrandBar = document.querySelector(".cobrand-bar");
  const headerSpacer = document.getElementById("headerSpacer");
  if (siteHeader) {
    const syncHeader = () => {
      const triggerY = cobrandBar ? cobrandBar.offsetHeight : 44;
      const shouldFix = window.scrollY >= triggerY;
      siteHeader.classList.toggle("is-fixed", shouldFix);
      if (headerSpacer) {
        headerSpacer.classList.toggle("active", shouldFix);
        if (shouldFix) headerSpacer.style.height = `${siteHeader.offsetHeight}px`;
      }
    };
    window.addEventListener("scroll", syncHeader, { passive: true });
    window.addEventListener("resize", syncHeader, { passive: true });
    syncHeader();
  }

  // 1. Mobile navigation drawer
  const mobileToggle = document.getElementById("mobileToggle");
  const navLinks = document.getElementById("navLinks");
  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      mobileToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Dropdown click support on touch/desktop
  document.querySelectorAll(".nav-dropdown-trigger").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const parent = btn.closest(".nav-dropdown");
      document.querySelectorAll(".nav-dropdown").forEach((d) => {
        if (d !== parent) d.classList.remove("open");
      });
      if (parent) parent.classList.toggle("open");
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dropdown")) {
      document.querySelectorAll(".nav-dropdown").forEach((d) => d.classList.remove("open"));
    }
  });

  // 2. Implant Lineup Tabs (if present on sky-titanium.html or index.html)
  const tabs = document.querySelectorAll(".line-tab");
  const panels = document.querySelectorAll(".line-panel");
  const activateTab = (tabKey) => {
    tabs.forEach((t) => {
      const active = t.dataset.tab === tabKey;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => {
      p.classList.toggle("active", p.id === `panel-${tabKey}`);
    });
  };
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  });

  // URL param pre-selection on contacts.html (?system=...&mode=...)
  const params = new URLSearchParams(window.location.search);
  const systemParam = params.get("system");
  const modeParam = params.get("mode");
  const systemSelect = document.getElementById("docSystem");
  if (systemSelect && systemParam) {
    for (const opt of systemSelect.options) {
      if (opt.value.toLowerCase().includes(systemParam.toLowerCase())) {
        systemSelect.value = opt.value;
        break;
      }
    }
  }

  // 3. Form Mode Switcher
  const modeBtns = document.querySelectorAll(".mode-btn");
  const reqModeInput = document.getElementById("reqMode");
  const submitBtn = document.getElementById("submitBtn");

  const setMode = (btn) => {
    modeBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const mode = btn.dataset.mode;
    if (reqModeInput) reqModeInput.value = mode;
    if (submitBtn) {
      submitBtn.textContent = mode.includes("Обучение") || mode.includes("Dental")
        ? "Записаться на консультацию / обучение"
        : "Получить прайс и PDF-протоколы";
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn));
    if (modeParam && btn.dataset.mode.toLowerCase().includes(modeParam.toLowerCase())) {
      setMode(btn);
    }
  });

  // 4. B2B Doctor Form Submission
  const form = document.getElementById("doctorForm");
  const formWrap = document.getElementById("b2bFormWrap");
  const successBox = document.getElementById("b2bSuccess");
  const errEl = document.getElementById("docError");
  const successTitle = document.getElementById("b2bSuccessTitle");
  const successText = document.getElementById("b2bSuccessText");
  const mailtoBtn = document.getElementById("b2bMailto");
  const resetBtn = document.getElementById("b2bReset");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("docName").value.trim();
      const phone = document.getElementById("docPhone").value.trim();
      const role = document.getElementById("docRole").value;
      const system = document.getElementById("docSystem").value;
      const city = document.getElementById("docCity").value.trim();
      const comment = document.getElementById("docComment").value.trim();
      const consent = document.getElementById("docConsent").checked;
      const mode = reqModeInput ? reqModeInput.value : "Запрос по bredent SKY";

      if (!name || !phone) {
        errEl.textContent = "Пожалуйста, укажите имя и телефон или Telegram для связи.";
        errEl.classList.add("visible");
        return;
      }
      if (!consent) {
        errEl.textContent = "Для отправки запроса необходимо согласие на обработку данных (152-ФЗ).";
        errEl.classList.add("visible");
        return;
      }

      errEl.textContent = "";
      errEl.classList.remove("visible");

      const subject = encodeURIComponent(`[bredent SKY] ${mode} — ${system} (${name})`);
      const lines = [
        `Тип запроса: ${mode}`,
        `Имя: ${name}`,
        `Контакт: ${phone}`,
        `Специализация: ${role}`,
        `Интересующая линейка: ${system}`,
        city ? `Город / клиника: ${city}` : "",
        comment ? `Комментарий: ${comment}` : "",
        "",
        "Заявка с официального сайта bredent SKY × АРКОМ."
      ].filter(Boolean);

      if (mailtoBtn) {
        mailtoBtn.href = `mailto:ryudin@arkom-org.com,info@arkom-org.com?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
      }
      if (successTitle) successTitle.textContent = `${name}, запрос подготовлен!`;
      if (successText) {
        successText.textContent = `Вы выбрали: ${system}. Нажмите «Отправить письмо в АРКОМ» или позвоните на бесплатную линию 8 800 700-25-25 — специалист имплантологического отдела оперативно вышлет прайс и PDF-протоколы.`;
      }

      formWrap.style.display = "none";
      successBox.classList.add("visible");
    });
  }

  if (resetBtn && form) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      successBox.classList.remove("visible");
      formWrap.style.display = "block";
    });
  }

  // 5. Specialist testimonial expand/collapse
  document.querySelectorAll(".spec-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".spec-card");
      if (!card) return;
      const expanded = card.classList.toggle("expanded");
      btn.textContent = expanded ? "Свернуть" : "Прочитать отзыв";
    });
  });

  // 5b. Article topic filter on articles.html
  const artFilters = document.querySelectorAll(".art-filter-btn");
  const artCards = document.querySelectorAll(".dzen-card");
  if (artFilters.length && artCards.length) {
    artFilters.forEach((btn) => {
      btn.addEventListener("click", () => {
        artFilters.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        artCards.forEach((card) => {
          const match = cat === "all" || card.dataset.cat === cat;
          card.style.display = match ? "flex" : "none";
        });
      });
    });
  }

  // 6. Callback modal ("Консультация")
  const cbModal = document.getElementById("cbModal");
  const cbClose = document.getElementById("cbClose");
  const cbForm = document.getElementById("cbForm");
  const cbSuccess = document.getElementById("cbSuccess");
  const cbError = document.getElementById("cbError");

  const closeCb = () => {
    if (!cbModal) return;
    cbModal.classList.remove("open");
    cbModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-callback-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!cbModal) return;
      cbModal.classList.add("open");
      cbModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  if (cbClose) cbClose.addEventListener("click", closeCb);
  if (cbModal) {
    cbModal.addEventListener("click", (e) => {
      if (e.target === cbModal) closeCb();
    });
  }

  if (cbForm) {
    cbForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const phone = document.getElementById("cbPhone").value.trim();
      if (!phone) {
        cbError.textContent = "Укажите, пожалуйста, номер телефона или Telegram.";
        cbError.classList.add("visible");
        return;
      }
      cbError.classList.remove("visible");
      const mail = document.getElementById("cbMailto");
      if (mail) {
        mail.href = `mailto:ryudin@arkom-org.com,info@arkom-org.com?subject=${encodeURIComponent("Обратный звонок: bredent SKY")}&body=${encodeURIComponent("Телефон / Telegram: " + phone + "\nЗаявка на консультацию по системе bredent SKY.")}`;
      }
      cbForm.style.display = "none";
      cbSuccess.classList.add("visible");
    });
  }

  // 7. Photo Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCap");
  const lightboxClose = document.getElementById("lightboxClose");

  const closeLb = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  document.querySelectorAll(".js-zoomable").forEach((el) => {
    el.addEventListener("click", () => {
      const img = el.querySelector("img");
      if (!img || !lightbox) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCap.textContent = el.dataset.caption || img.alt || "";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLb);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLb();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLb();
      closeCb();
    }
  });
})();
