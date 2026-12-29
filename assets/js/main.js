// Mobile menu
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("mobileMenu");
if (menuBtn && menu) {
  menuBtn.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    menuBtn.setAttribute("aria-expanded", String(!menu.hidden));
  });
}

// Light / dark toggle. Remembers the choice; otherwise follows the system setting.
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");
const currentTheme = () => root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const setTheme = theme => {
  root.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch {}
};
if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(next);
    if (!document.startViewTransition) {
      root.classList.add("theme-fade");
      setTheme(next);
      setTimeout(() => root.classList.remove("theme-fade"), 400);
      return;
    }
    const { left, top, width, height } = themeBtn.getBoundingClientRect();
    const x = left + width / 2, y = top + height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  });
}

// Footer year
document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });

// Carry the quick quote (home page and banner) into the full form
const form = document.getElementById("quoteForm");
if (form) {
  const params = new URLSearchParams(location.search);
  ["product", "quantity", "destination"].forEach(key => {
    const field = form.elements[key];
    if (field && params.get(key)) field.value = params.get(key);
  });
}

// Quote form: opens WhatsApp or email, or posts to Formspree once a form ID is set
if (form) {
  const status = document.getElementById("formStatus");
  const button = form.querySelector("button[type=submit]");
  const show = (text, error = false) => {
    status.hidden = false;
    status.textContent = text;
    status.classList.toggle("error", error);
  };

  const messages = {
    name: "Add your name.",
    email: "Add an email we can reply to, like name@company.com.",
    product: "Tell us what you want to source.",
    destination: "Add the city and country for delivery."
  };
  const check = field => {
    const ok = field.value.trim() && field.checkValidity();
    let err = field.parentElement.querySelector(".err");
    if (!ok && !err) {
      err = document.createElement("span");
      err.className = "err";
      err.id = field.id + "-err";
      field.parentElement.appendChild(err);
    }
    if (err) err.textContent = ok ? "" : messages[field.name] || "Please fill this in.";
    field.setAttribute("aria-invalid", ok ? "false" : "true");
    if (ok) field.removeAttribute("aria-describedby"); else field.setAttribute("aria-describedby", field.id + "-err");
    return ok;
  };
  const required = [...form.querySelectorAll("[required]")];
  required.forEach(f => {
    f.addEventListener("blur", () => { if (f.value.trim() || f.getAttribute("aria-invalid")) check(f); });
    f.addEventListener("input", () => { if (f.getAttribute("aria-invalid") === "true") check(f); });
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = required.filter(f => !check(f));
    if (bad.length) {
      show("A few details are missing. They are marked above.", true);
      bad[0].focus();
      return;
    }
    if (form.action.includes("YOUR_FORM_ID")) {
      // No form service yet: open the visitor's own WhatsApp or email with the request filled in
      const text = ["Quote request", ...[...new FormData(form)].filter(([k, v]) => k !== "_gotcha" && v.trim()).map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v.trim()}`)].join("\n");
      const byEmail = e.submitter?.value === "email";
      const url = byEmail
        ? `mailto:${form.dataset.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(text.replace(/\n/g, "\r\n"))}`
        : `https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(text)}`;
      if (byEmail) location.href = url;
      else if (!window.open(url, "_blank")) location.href = url;
      show(byEmail ? "Your email app should open with the request filled in. Press send there to finish." : "WhatsApp should open with your request filled in. Press send there to finish.");
      if (byEmail) {
        // Many computers have no email app set up, so offer Gmail in the browser too
        const gmail = Object.assign(document.createElement("a"), { target: "_blank", rel: "noopener", textContent: "Open it in Gmail" });
        gmail.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${form.dataset.email}&su=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(text)}`;
        status.append(" Nothing opened? ", gmail, ` or write to ${form.dataset.email}.`);
      }
      return;
    }
    button.style.width = button.offsetWidth + "px";
    button.disabled = true;
    button.textContent = "Sending\u2026";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      form.reset();
      required.forEach(f => f.removeAttribute("aria-invalid"));
      show("Thanks. Your request is in. We will be in touch.");
    } catch {
      show("That did not send. Please try again, or message us on WhatsApp.", true);
    } finally {
      button.disabled = false;
      button.textContent = "Send request";
      button.style.width = "";
    }
  });
}
