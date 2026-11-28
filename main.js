(() => {
  // Mobile navigation dialog
  const navDialog = document.getElementById("mobile-nav-dialog");
  const openNavBtn = document.getElementById("open-nav-btn");
  if (navDialog && openNavBtn) {
    openNavBtn.addEventListener("click", () => navDialog.showModal());
    navDialog.querySelectorAll("[data-close-nav]").forEach((link) => {
      link.addEventListener("click", () => navDialog.close());
    });
    // Light-dismiss fallback for browsers without closedby="any"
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

  // Private tour inquiry form validation (blur + input clear + submit focus)
  const form = document.getElementById("tour-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const textFields = [
    { id: "parent-name", errorId: "parent-name-error", msg: "Please enter your full name." },
    { id: "parent-email", errorId: "parent-email-error", msg: "Please enter a valid email address." },
    { id: "parent-phone", errorId: "parent-phone-error", msg: "Please enter a phone number where Leila can reach you." },
    { id: "child-details", errorId: "child-details-error", msg: "Please share your child's age and target start month." },
  ];

  const validateTextField = ({ id, errorId, msg }) => {
    const input = document.getElementById(id);
    const err = document.getElementById(errorId);
    if (!input || !err) return true;
    const valid = input.checkValidity() && input.value.trim().length > 0;
    input.setAttribute("aria-invalid", String(!valid));
    err.textContent = valid ? "" : msg;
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

  const validateRadio = (name, errorId, msg) => {
    const checked = form.querySelector(`input[name="${name}"]:checked`);
    const err = document.getElementById(errorId);
    if (err) err.textContent = checked ? "" : msg;
    return Boolean(checked);
  };

  form.querySelectorAll('input[name="track"]').forEach((r) => {
    r.addEventListener("change", () => validateRadio("track", "track-error", ""));
  });
  form.querySelectorAll('input[name="schedule"]').forEach((r) => {
    r.addEventListener("change", () => validateRadio("schedule", "schedule-error", ""));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const honeypot = document.getElementById("website-check");
    if (honeypot && honeypot.value.trim() !== "") return;

    let firstInvalid = null;

    textFields.forEach((cfg) => {
      const ok = validateTextField(cfg);
      if (!ok && !firstInvalid) firstInvalid = document.getElementById(cfg.id);
    });

    const trackOk = validateRadio("track", "track-error", "Please select a preferred learning track.");
    if (!trackOk && !firstInvalid) firstInvalid = document.getElementById("track-coastal");

    const schedOk = validateRadio("schedule", "schedule-error", "Please select a core, extended, or part-time schedule.");
    if (!schedOk && !firstInvalid) firstInvalid = document.getElementById("sched-core");

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const parentName = String(data.get("parent_name") || "").trim();
    const track = String(data.get("track") || "");
    const schedule = String(data.get("schedule") || "");
    const childDetails = String(data.get("child_details") || "").trim();

    statusEl.hidden = false;
    statusEl.textContent = "";

    const strong = document.createElement("strong");
    strong.textContent = `Thank you, ${parentName}. Your private tour request is ready.`;
    const details = document.createElement("p");
    details.style.marginTop = "0.45rem";
    details.style.marginBottom = "0";
    details.textContent = `Summary captured for ${childDetails} (${track}, ${schedule}). Once connected to your live form endpoint or Calendly link, this request will notify Director Leila immediately.`;

    statusEl.append(strong, details);
    statusEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    form.reset();
  });
})();
