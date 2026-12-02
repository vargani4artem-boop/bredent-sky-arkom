(() => {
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

  // 2. Implant Lineup Tabs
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

  // Jump buttons from Clinical Task Navigator & Footer
  document.querySelectorAll("[data-jump-tab]").forEach((el) => {
    el.addEventListener("click", (e) => {
      const targetTab = el.dataset.jumpTab;
      if (targetTab) {
        activateTab(targetTab);
        const section = document.getElementById("lineups");
        if (section) {
          e.preventDefault();
          section.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  // 3. Pre-select system in B2B form from any CTA button
  const systemSelect = document.getElementById("docSystem");
  document.querySelectorAll(".js-select-system").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.system;
      if (systemSelect && val) {
        systemSelect.value = val;
      }
      const reqSection = document.getElementById("request");
      if (reqSection) {
        reqSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // 4. Form Mode Switcher (Price/PDF vs Demo/Academy)
  const modeBtns = document.querySelectorAll(".mode-btn");
  const reqModeInput = document.getElementById("reqMode");
  const submitBtn = document.getElementById("submitBtn");

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.mode;
      if (reqModeInput) reqModeInput.value = mode;
      if (submitBtn) {
        submitBtn.textContent = mode.includes("Обучение") || mode.includes("Dental")
          ? "Записаться на консультацию / обучение"
          : "Получить прайс и PDF-протоколы 2026";
      }
    });
  });

  // 5. B2B Doctor Form Submission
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
        "Заявка с официального продуктового сайта bredent SKY × АРКОМ."
      ].filter(Boolean);

      if (mailtoBtn) {
        mailtoBtn.href = `mailto:info@arkom-org.com?subject=${subject}&body=${encodeURIComponent(lines.join("\n"))}`;
      }
      if (successTitle) successTitle.textContent = `${name}, запрос подготовлен!`;
      if (successText) {
        successText.textContent = `Вы выбрали: ${system}. Нажмите «Отправить письмо в АРКОМ» или позвоните на бесплатную линию 8 800 700-25-25 — специалист имплантологического отдела оперативно вышлет прайс и PDF-протоколы 2026.`;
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

  // 6. Photo Lightbox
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
    if (e.key === "Escape") closeLb();
  });
})();
