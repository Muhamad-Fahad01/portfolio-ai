const preloader = document.getElementById("preloader");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");
const header = document.querySelector(".site-header");
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");
const themeSwitcher = document.getElementById("themeSwitcher");
const sections = document.querySelectorAll("main section[id]");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFinePointer = window.matchMedia("(pointer: fine)").matches;

// Lock scroll until preloader exits.
document.body.classList.add("no-scroll");
let preloaderTimeout;
window.addEventListener("load", () => {
  preloaderTimeout = setTimeout(() => {
    preloader.classList.add("hide");
    document.body.classList.remove("no-scroll");
  }, 820);
});

window.addEventListener("beforeunload", () => clearTimeout(preloaderTimeout));

// Mobile nav
navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

// Hero typing effect
const typingText = document.getElementById("typingText");
const typingLines = [
  "Hi, I'm Muhamad Fahad",
  "MERN Stack Developer",
  "I build modern web experiences"
];

let lineIndex = 0;
let charIndex = 0;
let deleting = false;

function runTyping() {
  if (reducedMotion) {
    typingText.textContent = typingLines[1];
    return;
  }

  const text = typingLines[lineIndex];
  if (!deleting) {
    typingText.textContent = text.slice(0, ++charIndex);
    if (charIndex === text.length) {
      deleting = true;
      setTimeout(runTyping, 1180);
      return;
    }
  } else {
    typingText.textContent = text.slice(0, --charIndex);
    if (charIndex === 0) {
      deleting = false;
      lineIndex = (lineIndex + 1) % typingLines.length;
    }
  }

  setTimeout(runTyping, deleting ? 34 : 58);
}
runTyping();

// Reveal on scroll
const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);
revealItems.forEach((item) => revealObserver.observe(item));

// Counter animation
const counters = document.querySelectorAll("[data-count]");
const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = entry.target;
      const endValue = Number(target.dataset.count);
      const duration = 1300;
      let startTime;

      function animateCount(timestamp) {
        if (!startTime) startTime = timestamp;
        const t = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        target.textContent = Math.floor(eased * endValue);
        if (t < 1) requestAnimationFrame(animateCount);
      }

      requestAnimationFrame(animateCount);
      counterObserver.unobserve(target);
    });
  },
  { threshold: 0.45 }
);
counters.forEach((counter) => counterObserver.observe(counter));

// Skill bars fill on view
const skillItems = document.querySelectorAll(".skill");
const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const skill = entry.target;
      const fill = skill.querySelector(".skill-fill");
      fill.style.width = `${skill.dataset.level}%`;
      skillObserver.unobserve(skill);
    });
  },
  { threshold: 0.35 }
);
skillItems.forEach((skill) => skillObserver.observe(skill));

// Project filtering with smooth state change
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;
    projectCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;

      if (!match) {
        card.classList.add("is-hiding");
        setTimeout(() => {
          card.classList.add("hidden");
          card.classList.remove("is-hiding");
        }, 250);
      } else {
        card.classList.remove("hidden");
        card.classList.add("is-showing");
        setTimeout(() => card.classList.remove("is-showing"), 420);
      }
    });
  });
});

// Scroll state handled in one RAF pipeline
let scrollTicking = false;

function updateScrollState() {
  const y = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (y / docHeight) * 100 : 0;

  scrollProgress.style.width = `${Math.min(progress, 100)}%`;
  header.classList.toggle("scrolled", y > 30);
  backToTop.classList.toggle("show", y > 520);

  sections.forEach((section) => {
    const top = section.offsetTop - 170;
    const bottom = top + section.offsetHeight;
    const id = section.getAttribute("id");
    if (y >= top && y < bottom) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
      });
    }
  });

  scrollTicking = false;
}

window.addEventListener("scroll", () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(updateScrollState);
}, { passive: true });

updateScrollState();

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Cursor follower + pointer physics
const dot = document.querySelector(".cursor-dot");
const ring = document.querySelector(".cursor-ring");
const parallaxItems = document.querySelectorAll("[data-parallax]");
const profileCard = document.getElementById("profileCard");

let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;
let dotX = pointerX;
let dotY = pointerY;
let ringX = pointerX;
let ringY = pointerY;
let parallaxTargetX = 0;
let parallaxTargetY = 0;
let parallaxX = 0;
let parallaxY = 0;

let profileHover = false;
let profileRect = null;
let profileTargetRX = 0;
let profileTargetRY = 0;
let profileCurrentRX = 0;
let profileCurrentRY = 0;

function updateProfileTargets() {
  if (!profileRect) return;
  const px = (pointerX - profileRect.left) / profileRect.width;
  const py = (pointerY - profileRect.top) / profileRect.height;
  const clampedX = Math.min(Math.max(px, 0), 1);
  const clampedY = Math.min(Math.max(py, 0), 1);
  profileTargetRY = (clampedX - 0.5) * 11;
  profileTargetRX = (0.5 - clampedY) * 11;
}

function setProfileRect() {
  if (!profileCard) return;
  profileRect = profileCard.getBoundingClientRect();
}

if (profileCard && isFinePointer && !reducedMotion) {
  profileCard.addEventListener("pointerenter", () => {
    profileHover = true;
    setProfileRect();
    updateProfileTargets();
  });

  profileCard.addEventListener("pointerleave", () => {
    profileHover = false;
    profileTargetRX = 0;
    profileTargetRY = 0;
  });

  window.addEventListener("resize", setProfileRect);
}

if (isFinePointer && !reducedMotion) {
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;

    parallaxTargetX = (pointerX / window.innerWidth - 0.5) * 22;
    parallaxTargetY = (pointerY / window.innerHeight - 0.5) * 22;

    if (profileHover) {
      if (!profileRect) setProfileRect();
      updateProfileTargets();
    }
  }, { passive: true });

  const hoverTargets = document.querySelectorAll("a, button, .project-card");
  hoverTargets.forEach((item) => {
    item.addEventListener("mouseenter", () => {
      ring.style.width = "44px";
      ring.style.height = "44px";
      ring.style.borderColor = "var(--accent)";
    });
    item.addEventListener("mouseleave", () => {
      ring.style.width = "28px";
      ring.style.height = "28px";
      ring.style.borderColor = "rgba(255,255,255,.4)";
    });
  });

  function animatePointerEffects() {
    dotX += (pointerX - dotX) * 0.35;
    dotY += (pointerY - dotY) * 0.35;
    ringX += (pointerX - ringX) * 0.16;
    ringY += (pointerY - ringY) * 0.16;

    dot.style.left = `${dotX}px`;
    dot.style.top = `${dotY}px`;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;

    parallaxX += (parallaxTargetX - parallaxX) * 0.08;
    parallaxY += (parallaxTargetY - parallaxY) * 0.08;
    parallaxItems.forEach((item) => {
      const speed = Number(item.dataset.parallax);
      item.style.transform = `translate3d(${(parallaxX * speed).toFixed(2)}px, ${(parallaxY * speed).toFixed(2)}px, 0)`;
    });

    if (profileCard) {
      profileCurrentRX += (profileTargetRX - profileCurrentRX) * 0.12;
      profileCurrentRY += (profileTargetRY - profileCurrentRY) * 0.12;
      profileCard.style.transform = `perspective(900px) rotateX(${profileCurrentRX.toFixed(2)}deg) rotateY(${profileCurrentRY.toFixed(2)}deg) translateZ(0)`;
    }

    requestAnimationFrame(animatePointerEffects);
  }
  animatePointerEffects();
}

// Magnetic hover on key clickable elements
const magneticTargets = document.querySelectorAll(".counter-box, .service-icon");
magneticTargets.forEach((item) => {
  item.classList.add("magnetic");
  if (!isFinePointer || reducedMotion) return;

  item.addEventListener("pointermove", (event) => {
    const rect = item.getBoundingClientRect();
    const relX = event.clientX - rect.left - rect.width / 2;
    const relY = event.clientY - rect.top - rect.height / 2;
    item.style.transform = `translate(${relX * 0.08}px, ${relY * 0.08}px)`;
  });

  item.addEventListener("pointerleave", () => {
    item.style.transform = "translate(0, 0)";
  });
});

// Ripple click effect
const rippleTargets = document.querySelectorAll(".btn, .filter-btn, .project-actions a");
rippleTargets.forEach((target) => {
  target.addEventListener("click", (event) => {
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
});

projectCards.forEach((card) => {
  if (!isFinePointer || reducedMotion) return;
  let cardRect = null;

  card.addEventListener("pointerenter", () => {
    cardRect = card.getBoundingClientRect();
  });

  card.addEventListener("pointermove", (event) => {
    const rect = cardRect || card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const tiltY = (px - 0.5) * 7;
    const tiltX = (0.5 - py) * 6;
    card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
  });

  card.addEventListener("pointerleave", () => {
    cardRect = null;
    card.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0)";
  });
});

// Contact form validation + success feedback
const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const messageError = document.getElementById("messageError");
const successMessage = document.getElementById("successMessage");
const submitButton = contactForm.querySelector("button[type='submit']");

function validateForm() {
  let valid = true;

  if (!/^[A-Za-z\s]{2,}$/.test(nameInput.value.trim())) {
    nameError.textContent = "Name must contain only letters and spaces.";
    valid = false;
  } else {
    nameError.textContent = "";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
    emailError.textContent = "Enter a valid email address.";
    valid = false;
  } else {
    emailError.textContent = "";
  }

  if (messageInput.value.trim().length < 10) {
    messageError.textContent = "Message should be at least 10 characters.";
    valid = false;
  } else {
    messageError.textContent = "";
  }

  return valid;
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  successMessage.classList.remove("show");

  if (!validateForm()) return;

  const formData = new FormData(contactForm);
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";

  try {
    const response = await fetch("https://formsubmit.co/ajax/muhammedfahad5466@gmail.com", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData
    });

    if (!response.ok) throw new Error("Failed to send message");

    contactForm.reset();
    contactForm.classList.add("sent");
    successMessage.textContent = "Message sent successfully. I will contact you soon.";
    successMessage.classList.add("show");
    setTimeout(() => contactForm.classList.remove("sent"), 800);
  } catch (error) {
    successMessage.textContent = "Could not send directly. Opening your mail app as fallback...";
    successMessage.classList.add("show");

    const mailSubject = encodeURIComponent("New Portfolio Message");
    const mailBody = encodeURIComponent(
      `Name: ${nameInput.value}\\nEmail: ${emailInput.value}\\n\\nMessage:\\n${messageInput.value}`
    );
    window.location.href = `mailto:muhammedfahad5466@gmail.com?subject=${mailSubject}&body=${mailBody}`;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send Message";
  }
});

// Theme switcher
const themes = ["theme-cyan", "theme-violet", ""];
const themeLabels = ["Cyan", "Violet", "Default"];
let themeIndex = 2;

themeSwitcher.textContent = themeLabels[themeIndex];

themeSwitcher.addEventListener("click", () => {
  document.documentElement.classList.remove("theme-cyan", "theme-violet");
  themeIndex = (themeIndex + 1) % themes.length;
  const nextTheme = themes[themeIndex];
  if (nextTheme) document.documentElement.classList.add(nextTheme);
  themeSwitcher.textContent = themeLabels[themeIndex];
});

// Starfield with DPR support + subtle twinkle
const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");
let stars = [];
let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;
let lastStarFrame = 0;
const starFrameMs = 1000 / 45;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  viewportWidth = width;
  viewportHeight = height;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.floor((width * height) / 16000);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: Math.random() * 1.5 + 0.35,
    alpha: Math.random() * 0.7 + 0.2,
    speed: Math.random() * 0.28 + 0.05,
    twinkle: Math.random() * 0.04 + 0.008
  }));
  lastStarFrame = 0;
}

function drawStars(timestamp = 0) {
  if (timestamp - lastStarFrame < starFrameMs) {
    requestAnimationFrame(drawStars);
    return;
  }

  const delta = Math.min((timestamp - lastStarFrame) / (1000 / 60), 1.6) || 1;
  lastStarFrame = timestamp;
  ctx.clearRect(0, 0, viewportWidth, viewportHeight);

  for (const star of stars) {
    star.y += star.speed * delta;
    star.alpha += star.twinkle;

    if (star.alpha > 0.95 || star.alpha < 0.18) star.twinkle *= -1;
    if (star.y > viewportHeight + 3) {
      star.y = -3;
      star.x = Math.random() * viewportWidth;
    }

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.z, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(195, 225, 255, ${star.alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(drawStars);
}

if (!reducedMotion) {
  resizeCanvas();
  drawStars();
  window.addEventListener("resize", resizeCanvas, { passive: true });
}
