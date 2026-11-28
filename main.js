(() => {
  // Language slider (EN <-> Farsi RTL)
  const langToggle = document.getElementById("lang-toggle");
  const i18nNodes = Array.from(document.querySelectorAll("[data-i18n]"));
  const enStore = new Map();

  i18nNodes.forEach((node) => {
    enStore.set(node, node.textContent);
  });

  const faDict = window.BB_FA_TRANSLATIONS || {};
  let currentLang = "en";

  const getMsg = (key, fallback) => {
    if (currentLang === "fa" && faDict[key]) return faDict[key];
    return fallback;
  };

  const applyLanguage = (lang, persist = true) => {
    currentLang = lang === "fa" ? "fa" : "en";
    const isFa = currentLang === "fa";

    document.documentElement.lang = isFa ? "fa" : "en";
    document.documentElement.dir = isFa ? "rtl" : "ltr";

    if (langToggle) {
      langToggle.setAttribute("aria-checked", String(isFa));
      langToggle.setAttribute(
        "aria-label",
        isFa
          ? "تغییر زبان سایت به انگلیسی"
          : "Switch website language to Farsi"
      );
    }

    i18nNodes.forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (isFa && key && faDict[key]) {
        node.textContent = faDict[key];
      } else if (enStore.has(node)) {
        node.textContent = enStore.get(node);
      }
    });

    document.title = isFa
      ? "آکادمی ساحلی Bright Beginnings | اوشن‌ساید و آموزش دوزبانه فارسی"
      : "Bright Beginnings Coastal Academy | Oceanside Early Learning & Farsi Immersion";

    if (persist) {
      try {
        window.localStorage.setItem("bb_lang", currentLang);
      } catch (_e) {
        // Ignore storage errors in private browsing
      }
      try {
        const url = new URL(window.location.href);
        if (isFa) {
          url.searchParams.set("lang", "fa");
        } else {
          url.searchParams.delete("lang");
        }
        window.history.replaceState({}, "", url.toString());
      } catch (_e) {
        // Ignore history errors on file:// URLs
      }
    }
  };

  // Determine initial language from URL param (?lang=fa) or saved preference
  const params = new URLSearchParams(window.location.search);
  let initialLang = "en";
  if (params.get("lang") === "fa") {
    initialLang = "fa";
  } else if (params.get("lang") === "en") {
    initialLang = "en";
  } else {
    try {
      if (window.localStorage.getItem("bb_lang") === "fa") initialLang = "fa";
    } catch (_e) {
      // Ignore storage errors
    }
  }

  if (initialLang === "fa") {
    applyLanguage("fa", false);
  }

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      applyLanguage(currentLang === "fa" ? "en" : "fa", true);
    });
  }

  // Mobile navigation dialog
  const navDialog = document.getElementById("mobile-nav-dialog");
  const openNavBtn = document.getElementById("open-nav-btn");
  if (navDialog && openNavBtn) {
    openNavBtn.addEventListener("click", () => navDialog.showModal());
    navDialog.querySelectorAll("[data-close-nav]").forEach((link) => {
      link.addEventListener("click", () => navDialog.close());
    });
    navDialog.addEventListener("click", (event) => {
      if (event.target === navDialog) navDialog.close();
    });
  }

  // Sample organic menu dialog
  const menuDialog = document.getElementById("menu-dialog");
  const openMenuBtn = document.getElementById("open-menu-btn");
  if (menuDialog && openMenuBtn) {
    openMenuBtn.addEventListener("click", () => menuDialog.showModal());
    menuDialog.addEventListener("click", (event) => {
      if (event.target === menuDialog) menuDialog.close();
    });
  }

  // Daily rhythm cohort toggle
  const switchBtns = document.querySelectorAll(".switch-btn");
  const schedules = {
    preschool: document.getElementById("schedule-preschool"),
    infant: document.getElementById("schedule-infant"),
  };

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.cohort;
      switchBtns.forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      Object.entries(schedules).forEach(([key, list]) => {
        if (list) list.hidden = key !== target;
      });
    });
  });

  // Private tour inquiry form validation
  const form = document.getElementById("tour-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const textFields = [
    { id: "parent-name", errorId: "parent-name-error", key: "err_name", msg: "Please enter your full name." },
    { id: "parent-email", errorId: "parent-email-error", key: "err_email", msg: "Please enter a valid email address." },
    { id: "parent-phone", errorId: "parent-phone-error", key: "err_phone", msg: "Please enter a phone number where Leila can reach you." },
    { id: "child-details", errorId: "child-details-error", key: "err_child", msg: "Please share your child's age and target start month." },
  ];

  const validateTextField = ({ id, errorId, key, msg }) => {
    const input = document.getElementById(id);
    const err = document.getElementById(errorId);
    if (!input || !err) return true;
    const valid = input.checkValidity() && input.value.trim().length > 0;
    input.setAttribute("aria-invalid", String(!valid));
    err.textContent = valid ? "" : getMsg(key, msg);
    return valid;
  };

  textFields.forEach((cfg) => {
    const input = document.getElementById(cfg.id);
    if (!input) return;
    input.addEventListener("blur", () => {
      if (input.value.trim().length > 0 || input.getAttribute("aria-invalid") === "true") {
        validateTextField(cfg);
      }
    });
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") {
        validateTextField(cfg);
      }
    });
  });

  const validateRadio = (name, errorId, key, msg) => {
    const checked = form.querySelector(`input[name="${name}"]:checked`);
    const err = document.getElementById(errorId);
    if (err) err.textContent = checked ? "" : getMsg(key, msg);
    return Boolean(checked);
  };

  form.querySelectorAll('input[name="track"]').forEach((r) => {
    r.addEventListener("change", () => validateRadio("track", "track-error", "err_track", ""));
  });
  form.querySelectorAll('input[name="schedule"]').forEach((r) => {
    r.addEventListener("change", () => validateRadio("schedule", "schedule-error", "err_sched", ""));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const honeypot = document.getElementById("website-check");
    if (honeypot && honeypot.value.trim() !== "") return;

    let firstInvalid = null;

    textFields.forEach((cfg) => {
      const ok = validateTextField(cfg);
      if (!ok && !firstInvalid) firstInvalid = document.getElementById(cfg.id);
    });

    const trackOk = validateRadio("track", "track-error", "err_track", "Please select a preferred learning track.");
    if (!trackOk && !firstInvalid) firstInvalid = document.getElementById("track-coastal");

    const schedOk = validateRadio("schedule", "schedule-error", "err_sched", "Please select a core, extended, or part-time schedule.");
    if (!schedOk && !firstInvalid) firstInvalid = document.getElementById("sched-core");

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const submitBtn = document.getElementById("submit-tour-btn");
    const origBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = getMsg("btn_sending", "Sending request...");
    }

    const data = new FormData(form);
    const parentName = String(data.get("parent_name") || "").trim();
    const parentEmail = String(data.get("parent_email") || "").trim();
    const parentPhone = String(data.get("parent_phone") || "").trim();
    const childDetails = String(data.get("child_details") || "").trim();
    const familyNotes = String(data.get("family_notes") || "").trim();
    const selectedTrack = form.querySelector('input[name="track"]:checked');
    const selectedSched = form.querySelector('input[name="schedule"]:checked');
    const trackLabel = selectedTrack ? form.querySelector(`label[for="${selectedTrack.id}"]`)?.textContent || String(data.get("track")) : "";
    const schedLabel = selectedSched ? form.querySelector(`label[for="${selectedSched.id}"]`)?.textContent || String(data.get("schedule")) : "";

    const renderStatus = (titleText, bodyText) => {
      statusEl.hidden = false;
      statusEl.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = titleText;
      const details = document.createElement("p");
      details.style.marginTop = "0.45rem";
      details.style.marginBottom = "0";
      details.textContent = bodyText;
      statusEl.append(strong, details);
      statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    try {
      const resp = await fetch("https://formsubmit.co/ajax/shiraziromina001@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Private Tour Inquiry: ${parentName} (${childDetails})`,
          _template: "table",
          _replyto: parentEmail,
          "Parent Name": parentName,
          Email: parentEmail,
          Phone: parentPhone,
          "Child Age & Start": childDetails,
          "Learning Track": trackLabel,
          Schedule: schedLabel,
          Notes: familyNotes || "None provided",
          "Site Language": currentLang === "fa" ? "Farsi" : "English",
        }),
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

      renderStatus(
        getMsg("status_title", "Thank you, {name}. Your private tour request has been sent.").replace("{name}", parentName),
        getMsg(
          "status_body",
          "Your details for {child} ({track}, {schedule}) were sent to shiraziromina001@gmail.com. We will follow up within one business day."
        )
          .replace("{child}", childDetails)
          .replace("{track}", trackLabel)
          .replace("{schedule}", schedLabel)
      );
      form.reset();
    } catch (_err) {
      renderStatus(
        getMsg("status_fallback_title", "Please email us directly to complete your tour request."),
        getMsg(
          "status_fallback_body",
          "We could not submit the form automatically right now. Please send your note directly to shiraziromina001@gmail.com."
        )
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = origBtnText;
      }
    }
  });
})();
