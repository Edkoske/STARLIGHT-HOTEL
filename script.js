"use strict";

const menuItems = [
  { name: "Chai", price: 20, category: "Tea & Snacks" },
  { name: "Mandazi", price: 10, category: "Tea & Snacks" },
  { name: "Chapati", price: 20, category: "Tea & Snacks" },
  { name: "Beans", price: 30, category: "Accompaniments" },
  { name: "Mchele Plain", price: 50, category: "Accompaniments" },
  { name: "Dengu Plain", price: 50, category: "Accompaniments" },
  { name: "Viazi Plain", price: 50, category: "Accompaniments" },
  { name: "Ugali Plain", price: 40, category: "Ugali Meals" },
  { name: "Ugali Mboga", price: 60, category: "Ugali Meals" },
  { name: "Ugali Kawaida", price: 60, category: "Ugali Meals" },
  { name: "Ugali Matumbo", price: 150, category: "Ugali Meals" },
  { name: "Ugali Matumbo Mix", price: 120, category: "Ugali Meals" },
  { name: "Ugali Nyama", price: 200, category: "Ugali Meals" },
  { name: "Ugali Nyama Mix", price: 150, category: "Ugali Meals" },
  { name: "Ugali Maziwa", price: 90, category: "Ugali Meals" },
  { name: "Nyama ¼ Plain", price: 150, category: "Meat & Other Meals" },
  { name: "Nyama ½ Plain", price: 300, category: "Meat & Other Meals" },
  { name: "Matumbo Plain", price: 100, category: "Meat & Other Meals" },
  { name: "Mursik Cup", price: 50, category: "Drinks" },
  { name: "Fresh Cup", price: 50, category: "Drinks" }
];

// Use the hotel's Kenyan local number or an international number, digits only.
const WHATSAPP_PHONE = "0710753830";

const menuGrid = document.querySelector("#menu-grid");
const searchInput = document.querySelector("#menu-search");
const menuCount = document.querySelector("#menu-count");
const noResults = document.querySelector("#no-results");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let activeCategory = "All";

function renderMenu() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const matches = menuItems.filter((item) => {
    const categoryMatches = activeCategory === "All" || item.category === activeCategory;
    return categoryMatches && item.name.toLocaleLowerCase().includes(query);
  });

  menuGrid.replaceChildren(...matches.map((item, index) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.style.animationDelay = `${Math.min(index * 25, 200)}ms`;

    const description = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "menu-item-name";
    name.textContent = item.name;
    const category = document.createElement("span");
    category.className = "menu-item-category";
    category.textContent = item.category;
    description.append(name, category);

    const price = document.createElement("span");
    price.className = "menu-price";
    price.textContent = `KSh ${item.price}`;
    card.append(description, price);
    return card;
  }));
  menuCount.textContent = `${matches.length} ${matches.length === 1 ? "item" : "items"}${activeCategory === "All" ? "" : ` · ${activeCategory}`}`;
  noResults.hidden = matches.length > 0;
  menuGrid.hidden = matches.length === 0;
}

searchInput.addEventListener("input", renderMenu);
document.querySelector("#menu-filters").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  filterButtons.forEach((filter) => {
    const selected = filter === button;
    filter.classList.toggle("is-active", selected);
    filter.setAttribute("aria-pressed", String(selected));
  });
  renderMenu();
});
renderMenu();

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");

function closeNavigation() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  primaryNav.classList.remove("is-open");
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  primaryNav.classList.toggle("is-open", !isExpanded);
});
primaryNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeNavigation();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeNavigation();
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 680) closeNavigation();
});

const toast = document.querySelector("#site-toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function fallbackCopy(text) {
  const input = document.createElement("textarea");
  input.value = text;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  return copied;
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = fallbackCopy(value);
        }
      } else {
        copied = fallbackCopy(value);
      }
      if (!copied) {
        throw new Error("Clipboard copy was not permitted.");
      }
      showToast(`${value} copied to clipboard`);
    } catch (error) {
      console.error("Could not copy payment detail:", error);
      showToast("Could not copy. Please select and copy the number.");
    }
  });
});

const whatsappDigits = WHATSAPP_PHONE.replace(/\D/g, "");
const whatsappNumber = whatsappDigits.startsWith("0")
  ? `254${whatsappDigits.slice(1)}`
  : whatsappDigits;

document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
  if (/^\d{10,15}$/.test(whatsappNumber)) {
    link.href = `https://wa.me/${whatsappNumber}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return;
  }
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showToast("Please add a valid WhatsApp phone number in script.js.");
  });
});

const backToTop = document.querySelector(".back-to-top");
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("is-visible", window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

function createSlider(slideSelector, options) {
  const slides = [...document.querySelectorAll(slideSelector)];
  if (!slides.length) return;

  let current = 0;
  let timer;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === current);
    });
    options.dots?.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === current);
      dot.toggleAttribute("aria-current", dotIndex === current);
    });
  }

  function next() {
    show(current + 1);
  }

  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearInterval(timer);
    timer = window.setInterval(next, options.interval || 6000);
  }

  options.previous?.addEventListener("click", () => {
    show(current - 1);
    start();
  });
  options.next?.addEventListener("click", () => {
    next();
    start();
  });
  options.dots?.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      show(index);
      start();
    });
  });
  options.container?.addEventListener("mouseenter", () => window.clearInterval(timer));
  options.container?.addEventListener("mouseleave", start);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.clearInterval(timer);
    else start();
  });

  show(0);
  start();
}

createSlider(".hero-slide", {
  container: document.querySelector(".hero"),
  previous: document.querySelector("[data-hero-prev]"),
  next: document.querySelector("[data-hero-next]"),
  dots: [...document.querySelectorAll("[data-hero-slide]")],
  interval: 6500
});

createSlider(".about-slide", {
  container: document.querySelector(".about-photo"),
  previous: document.querySelector("[data-about-prev]"),
  next: document.querySelector("[data-about-next]"),
  interval: 5500
});

const revealElements = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const navigationLinks = [...document.querySelectorAll(".primary-nav > a[href^='#']:not(.nav-cta)")];
const observedSections = [...document.querySelectorAll("main section[id], footer[id]")];

if ("IntersectionObserver" in window && navigationLinks.length) {
  const navigationObserver = new IntersectionObserver((entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) return;
    navigationLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${visibleEntry.target.id}`);
    });
  }, { rootMargin: "-20% 0px -65%", threshold: [0.01, 0.25, 0.5] });

  observedSections.forEach((section) => navigationObserver.observe(section));
}
