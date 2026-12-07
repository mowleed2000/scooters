const schedule = [
  null,
  [9, 0, 18, 0],
  [9, 0, 18, 0],
  [9, 0, 18, 0],
  [9, 0, 18, 0],
  [9, 0, 18, 0],
  [9, 0, 13, 0],
];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function londonNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const pick = (type) => parts.find((part) => part.type === type).value;
  const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    day: map[pick("weekday")],
    minutes: Number(pick("hour")) * 60 + Number(pick("minute")),
  };
}

function formatClock(hour, minute) {
  return `${hour}:${String(minute).padStart(2, "0")}`;
}

function statusFor(now) {
  const today = schedule[now.day];
  if (today) {
    const open = today[0] * 60 + today[1];
    const close = today[2] * 60 + today[3];
    if (now.minutes >= open && now.minutes < close) {
      return {
        open: true,
        text: `Open now · until ${formatClock(today[2], today[3])}`,
      };
    }
    if (now.minutes < open) {
      return {
        open: false,
        text: `Closed · opens today at ${formatClock(today[0], today[1])}`,
      };
    }
  }

  for (let step = 1; step <= 7; step += 1) {
    const day = (now.day + step) % 7;
    const hours = schedule[day];
    if (hours) {
      return {
        open: false,
        text: `Closed · opens ${dayNames[day]} at ${formatClock(hours[0], hours[1])}`,
      };
    }
  }

  return { open: false, text: "Closed" };
}

function paintStatus() {
  const now = londonNow();
  const status = statusFor(now);
  document.querySelectorAll("[data-open-status]").forEach((node) => {
    node.textContent = status.text;
    const pill = node.closest(".status-pill");
    if (pill) {
      pill.classList.toggle("is-open", status.open);
      pill.classList.toggle("is-closed", !status.open);
    }
  });
  const row = document.querySelector(`[data-day="${now.day}"]`);
  if (row) row.classList.add("is-today");
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupForm() {
  const form = document.querySelector("#book-form");
  const success = document.querySelector("#form-success");
  const error = document.querySelector("#form-error");
  if (!form || !success || !error) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    error.textContent = "";

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();

    if (!name) {
      error.textContent = "Add your name so the shop would know who is asking.";
      form.elements.name.focus();
      return;
    }
    if (!phone && !email) {
      error.textContent = "Add a phone number or an email address.";
      form.elements.phone.focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.textContent = "That email address does not look complete.";
      form.elements.email.focus();
      return;
    }
    if (!service) {
      error.textContent = "Choose the kind of help you need.";
      form.elements.service.focus();
      return;
    }

    form.hidden = true;
    success.classList.add("is-shown");
    success.focus();
  });
}

function setupLightbox() {
  const dialog = document.querySelector("#lightbox");
  const image = dialog.querySelector("img");
  const close = dialog.querySelector("button");

  document.querySelectorAll("[data-lightbox]").forEach((button) => {
    button.addEventListener("click", () => {
      const source = button.querySelector("img");
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      dialog.showModal();
    });
  });

  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
  });
}

paintStatus();
setupNav();
setupForm();
setupLightbox();
