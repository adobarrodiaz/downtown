const byId = (id) => document.getElementById(id);

const menuButton = byId("menuButton");
const siteNav = byId("siteNav");
const siteHeader = document.querySelector(".site-header");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const KOALENDAR_BASE = "https://koalendar.com/e/reunirse-con-downtown";

const barberSelect = byId("barberSelect");
const serviceSelect = byId("serviceSelect");
const customerName = byId("customerName");
const koalendarLink = byId("koalendarLink");
const koalendarFrame = byId("koalendarFrame");
const whatsappBooking = byId("whatsappBooking");
const bookingSummary = byId("bookingSummary");
const barberButtons = Array.from(document.querySelectorAll(".select-barber"));

const reviewCards = Array.from(document.querySelectorAll(".review-card"));
const reviewDots = Array.from(document.querySelectorAll(".review-dot"));
const reviewShell = document.querySelector(".reviews-shell");
const scrollProgress = byId("scrollProgress");
const tiltItems = Array.from(document.querySelectorAll("[data-tilt]"));

const bookingState = {
  barber: "Barbero 1",
  specialty: "Especialista Fade",
  service: "Corte premium",
  duration: "30",
  price: "14 EUR",
  customerName: ""
};

const sanitizeName = (value) => value.replace(/\s+/g, " ").trim();

const setMenuState = (open) => {
  if (!menuButton || !siteNav) return;

  menuButton.setAttribute("aria-expanded", String(open));
  siteNav.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
};

if (menuButton && siteNav) {
  menuButton.addEventListener("click", () => {
    const current = menuButton.getAttribute("aria-expanded") === "true";
    setMenuState(!current);
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuState(false);
    }
  });
}

const updateScrollProgress = () => {
  if (!scrollProgress) return;

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  const safeProgress = Math.min(Math.max(progress, 0), 1);

  scrollProgress.style.transform = `scaleX(${safeProgress})`;
};

window.addEventListener(
  "scroll",
  () => {
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", window.scrollY > 18);
    }

    updateScrollProgress();
  },
  { passive: true }
);
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const revealItems = document.querySelectorAll(".reveal");
if (!reducedMotion) {
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${(index % 6) * 70}ms`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in"));
}

if (!reducedMotion && tiltItems.length) {
  tiltItems.forEach((item) => {
    item.addEventListener("pointermove", (event) => {
      const rect = item.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const offsetX = (event.clientX - centerX) / (rect.width / 2);
      const offsetY = (event.clientY - centerY) / (rect.height / 2);
      const rotateY = offsetX * 6;
      const rotateX = offsetY * -5;

      item.style.transform = `perspective(980px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    item.addEventListener("pointerleave", () => {
      item.style.transform = "";
    });
  });
}

const getServiceMeta = () => {
  if (!serviceSelect) {
    return {
      service: bookingState.service,
      duration: bookingState.duration,
      price: bookingState.price
    };
  }

  const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
  return {
    service: selectedOption.value,
    duration: selectedOption.dataset.duration || "30",
    price: selectedOption.dataset.price || ""
  };
};

const getBarberMeta = () => {
  if (!barberSelect) {
    return {
      barber: bookingState.barber,
      specialty: bookingState.specialty
    };
  }

  const selectedOption = barberSelect.options[barberSelect.selectedIndex];
  return {
    barber: selectedOption.value,
    specialty: selectedOption.dataset.specialty || "Barbero"
  };
};

const buildKoalendarUrl = () => {
  return KOALENDAR_BASE;
};

const buildWhatsAppUrl = () => {
  const message = [
    "Hola Barber Shop Downtown, quiero reservar una cita.",
    `Barbero: ${bookingState.barber} (${bookingState.specialty})`,
    `Servicio: ${bookingState.service}`,
    `Duracion aproximada: ${bookingState.duration} min`,
    `Precio orientativo: ${bookingState.price}`,
    bookingState.customerName ? `Nombre: ${bookingState.customerName}` : "",
    "He abierto la reserva desde la web."
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/34632598510?text=${encodeURIComponent(message)}`;
};

const updateBarberCards = () => {
  barberButtons.forEach((button) => {
    const card = button.closest(".barber-card");
    const isSelected = button.dataset.barber === bookingState.barber;

    button.classList.toggle("btn-primary", isSelected);
    button.classList.toggle("btn-ghost", !isSelected);

    if (card) {
      card.classList.toggle("is-selected", isSelected);
    }
  });
};

const updateBookingSummary = () => {
  if (!bookingSummary) return;

  const namePart = bookingState.customerName ? `Cliente: ${bookingState.customerName}. ` : "";

  bookingSummary.textContent = `${namePart}Barbero: ${bookingState.barber} (${bookingState.specialty}). Servicio: ${bookingState.service}. Duracion: ${bookingState.duration} min. Precio orientativo: ${bookingState.price}.`;
};

const syncBooking = () => {
  const serviceMeta = getServiceMeta();
  const barberMeta = getBarberMeta();

  bookingState.service = serviceMeta.service;
  bookingState.duration = serviceMeta.duration;
  bookingState.price = serviceMeta.price;
  bookingState.barber = barberMeta.barber;
  bookingState.specialty = barberMeta.specialty;
  bookingState.customerName = customerName ? sanitizeName(customerName.value) : "";

  const koalendarUrl = buildKoalendarUrl();

  if (koalendarLink) {
    koalendarLink.href = koalendarUrl;
  }

  if (koalendarFrame && koalendarFrame.src !== koalendarUrl) {
    koalendarFrame.src = koalendarUrl;
  }

  if (whatsappBooking) {
    whatsappBooking.href = buildWhatsAppUrl();
  }

  updateBarberCards();
  updateBookingSummary();
};

if (barberButtons.length) {
  barberButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!barberSelect) return;

      const barber = button.dataset.barber || "";
      const specialty = button.dataset.specialty || "";

      barberSelect.value = barber;

      const option = Array.from(barberSelect.options).find((item) => item.value === barber);
      if (option && specialty) {
        option.dataset.specialty = specialty;
      }

      syncBooking();
    });
  });
}

if (serviceSelect) {
  serviceSelect.addEventListener("change", syncBooking);
}

if (barberSelect) {
  barberSelect.addEventListener("change", syncBooking);
}

if (customerName) {
  let timerId;
  customerName.addEventListener("input", () => {
    window.clearTimeout(timerId);
    timerId = window.setTimeout(syncBooking, 240);
  });
}

syncBooking();

let reviewIndex = 0;
let reviewTimerId = null;

const showReview = (index) => {
  reviewCards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === index);
  });

  reviewDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
  });
};

const goToReview = (index) => {
  if (!reviewCards.length) return;
  reviewIndex = (index + reviewCards.length) % reviewCards.length;
  showReview(reviewIndex);
};

const stopReviewAutoplay = () => {
  if (reviewTimerId) {
    window.clearInterval(reviewTimerId);
    reviewTimerId = null;
  }
};

const startReviewAutoplay = () => {
  if (reducedMotion || reviewCards.length <= 1) return;

  stopReviewAutoplay();
  reviewTimerId = window.setInterval(() => {
    goToReview(reviewIndex + 1);
  }, 5200);
};

if (reviewCards.length) {
  showReview(reviewIndex);
}

if (reviewDots.length) {
  reviewDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetIndex = Number.parseInt(dot.dataset.reviewIndex || "0", 10);
      goToReview(targetIndex);
      startReviewAutoplay();
    });
  });
}

if (reviewShell) {
  reviewShell.addEventListener("mouseenter", stopReviewAutoplay);
  reviewShell.addEventListener("mouseleave", startReviewAutoplay);
  reviewShell.addEventListener("focusin", stopReviewAutoplay);
  reviewShell.addEventListener("focusout", () => {
    if (!reviewShell.contains(document.activeElement)) {
      startReviewAutoplay();
    }
  });
}

startReviewAutoplay();
