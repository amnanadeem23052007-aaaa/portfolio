/* ===============================================================
   portfolio · script.js
   Amna Nadeem — MERN Stack Developer Portfolio
   =============================================================== */

'use strict';

(function () {

  /* -----------------------------------------------------------
     SAFE ELEMENT SELECTORS
  ----------------------------------------------------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const menuToggle = $('#menu-toggle');
  const navMenu = $('#nav-menu');
  const navOverlay = $('#nav-overlay');
  const sidebarClose = $('#sidebar-close');
  const sections = $$('section[id]');
  const navLinks = $$('nav ul li a');
  const contactForm = $('#contact-form');

  /* -----------------------------------------------------------
     RESPONSIVE SIDEBAR NAVIGATION — open / close
  ----------------------------------------------------------- */
  if (menuToggle && navMenu) {

    function openMenu() {
      navMenu.classList.add('show');
      navMenu.setAttribute('aria-hidden', 'false');
      if (navOverlay) navOverlay.classList.add('show');
      document.body.classList.add('menu-open');
      menuToggle.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
      navMenu.classList.remove('show');
      navMenu.setAttribute('aria-hidden', 'true');
      if (navOverlay) navOverlay.classList.remove('show');
      document.body.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    // Toggle on hamburger click
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navMenu.classList.contains('show');
      isOpen ? closeMenu() : openMenu();
    });

    // Close on dedicated close button (X) inside sidebar
    if (sidebarClose) {
      sidebarClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMenu();
        menuToggle.focus();
      });
    }

    // Close on backdrop overlay click
    if (navOverlay) {
      navOverlay.addEventListener('click', closeMenu);
    }

    // Close on any navigation link click (smooth navigation to target section)
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('show')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Close if clicking outside sidebar when open
    document.addEventListener('click', (e) => {
      if (
        navMenu.classList.contains('show') &&
        !navMenu.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });

    // Auto-close sidebar if screen width resizes above 860px
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && navMenu.classList.contains('show')) {
        closeMenu();
      }
    }, { passive: true });
  }

  /* -----------------------------------------------------------
     ACTIVE NAV LINK — highlight on scroll
  ----------------------------------------------------------- */
  function updateActiveLink() {
    let current = '';
    const scrollY = window.scrollY;

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === '#' + current
      );
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink(); // run once on load

  /* -----------------------------------------------------------
     SCROLL REVEAL ANIMATION
  ----------------------------------------------------------- */
  const revealEls = $$('.project-card, .skill-category');

  // Respect reduced-motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {

    revealEls.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));

  } else {
    // Fallback: make everything visible immediately
    revealEls.forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  /* -----------------------------------------------------------
     CONTACT FORM — client-side validation
     NOTE: This form has no backend. Connect it to a service
     such as Formspree, Web3Forms, or EmailJS to send emails.
  ----------------------------------------------------------- */
  if (contactForm) {

    const nameInput = $('#contact-name');
    const emailInput = $('#contact-email');
    const messageInput = $('#contact-message');
    const nameError = $('#name-error');
    const emailError = $('#email-error');
    const messageError = $('#message-error');
    const formStatus = $('#form-status');
    const submitBtn = $('#contact-submit');

    function showError(el, msg) {
      if (el) el.textContent = msg;
    }

    function clearError(el) {
      if (el) el.textContent = '';
    }

    function isValidEmail(val) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    }

    function validateForm() {
      let valid = true;

      // Name
      if (!nameInput || !nameInput.value.trim()) {
        showError(nameError, 'Please enter your name.');
        valid = false;
      } else {
        clearError(nameError);
      }

      // Email
      if (!emailInput || !emailInput.value.trim()) {
        showError(emailError, 'Please enter your email address.');
        valid = false;
      } else if (!isValidEmail(emailInput.value.trim())) {
        showError(emailError, 'Please enter a valid email address.');
        valid = false;
      } else {
        clearError(emailError);
      }

      // Message
      if (!messageInput || !messageInput.value.trim()) {
        showError(messageError, 'Please enter your message.');
        valid = false;
      } else if (messageInput.value.trim().length < 10) {
        showError(messageError, 'Message must be at least 10 characters.');
        valid = false;
      } else {
        clearError(messageError);
      }

      return valid;
    }

    // Live validation on blur
    [nameInput, emailInput, messageInput].forEach(input => {
      if (input) {
        input.addEventListener('blur', validateForm);
      }
    });

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!validateForm()) return;

      // Inform user that the form is not connected yet
      if (formStatus) {
        formStatus.removeAttribute('hidden');
        formStatus.className = 'form-status error';
        formStatus.textContent =
          'This form is not yet connected to a sending service. ' +
          'Please configure Formspree, Web3Forms, or EmailJS to enable message delivery.';

        // Scroll form status into view
        formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  /* -----------------------------------------------------------
     PROJECT CARD — prevent duplicate navigation
     Buttons inside cards use onclick="event.stopPropagation()"
     in HTML, so clicking a button does NOT trigger a card click.
     Card-level click is intentionally removed to avoid conflicts
     with button interactions on touch devices.
  ----------------------------------------------------------- */
  // No card-level click handlers needed — all navigation is via
  // explicit <a> buttons inside each card.

})();

/* ===============================================================
   MIDNIGHT GALAXY — Interactive Golden Stars & Continuous Motion Engine
   Amna Nadeem Portfolio · script.js
   ---------------------------------------------------------------
   Features:
   - Continuous, independent multidirectional star drift (70% slow, 20% moderate, 10% varied)
   - Seamless boundary wrapping across full-page background
   - Interactive mouse-pointer proximity detection with smooth easing
   - Nearby stars enlarge, brighten, and display soft golden radial halos
   - Rare, subtle shooting stars with tapered golden streaks
   - Automatic pause when page is hidden (Page Visibility API)
   - Full support for prefers-reduced-motion accessibility
   =============================================================== */

(function initGalaxy() {
  'use strict';

  /* ---- Canvas Elements & Context ---- */
  const canvas = document.getElementById('galaxy-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  /* ---- Reduced Motion Preference ---- */
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isReducedMotion = motionQuery.matches;

  /* ---- Configuration Parameters ---- */
  const CFG = {
    // Mouse proximity influence radius in CSS pixels (80–120px)
    mouseRadius: 105,
    // Smooth easing speed for star glow growth / decay per frame
    glowSpeed: 0.065,
    // Maximum size multiplier when star is fully glowing
    glowScale: 3.0,
    // Twinkle animation speed range
    twinkleMin: 0.005,
    twinkleMax: 0.015,
  };

  /* ---- State Variables ---- */
  let W = 0, H = 0, dpr = 1;
  let stars = [];
  let mouseX = -9999, mouseY = -9999;
  let animId = null;
  let isHidden = false;

  /* ---- Shooting Stars System State ---- */
  let shootingStar = null;
  let nextShootingStarDelay = 360 + Math.random() * 240; // frames (~6–10s)
  let framesSinceShootingStar = 0;

  /* ---- Star Factory with Continuous Movement Vectors ---- */
  function createStar(w, h) {
    // Star types:
    // 0 = tiny white stars (~50%)
    // 1 = soft golden stars (~35%)
    // 2 = slightly brighter stars (~15%)
    const rand = Math.random();
    const type = rand < 0.50 ? 0 : rand < 0.85 ? 1 : 2;

    const baseSize = type === 0
      ? 0.5 + Math.random() * 0.7           // tiny: 0.5–1.2px
      : type === 1
        ? 0.8 + Math.random() * 0.9         // soft gold: 0.8–1.7px
        : 1.2 + Math.random() * 1.2;        // slightly brighter: 1.2–2.4px

    const baseOpacity = type === 0
      ? 0.30 + Math.random() * 0.40        // 0.30–0.70
      : type === 1
        ? 0.40 + Math.random() * 0.45        // 0.40–0.85
        : 0.65 + Math.random() * 0.35;       // 0.65–1.00

    // Speed tiers: ~70% drift slowly, ~20% moderate, ~10% varied
    const speedTier = Math.random();
    let speed;
    if (speedTier < 0.70) {
      speed = 0.12 + Math.random() * 0.20; // 0.12–0.32 px/frame (slow deep drift)
    } else if (speedTier < 0.90) {
      speed = 0.36 + Math.random() * 0.30; // 0.36–0.66 px/frame (moderate drift)
    } else {
      speed = 0.70 + Math.random() * 0.45; // 0.70–1.15 px/frame (varied/foreground drift)
    }

    // Natural multidirectional drift (upward, downward, sideways, diagonally)
    const angle = Math.random() * Math.PI * 2;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    return {
      x: Math.random() * w,
      y: Math.random() * h,
      vx,
      vy,
      speed,
      baseSize,
      baseOpacity,
      type,
      // Random gentle twinkling parameters
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: CFG.twinkleMin + Math.random() * (CFG.twinkleMax - CFG.twinkleMin),
      twinkleAmp: 0.12 + Math.random() * 0.20,
      // Interactive glow state (0 = idle, 1 = maximum proximity glow)
      glowT: 0,
    };
  }

  /* ---- Populate Stars According to Screen Size ---- */
  function buildStars() {
    let count;
    if (W >= 1024) {
      // Desktop: approximately 180–250 stars based on screen dimensions
      const factor = Math.min(1, Math.max(0, (W * H - 1024 * 768) / (1920 * 1080 - 1024 * 768)));
      count = Math.round(180 + factor * (250 - 180));
    } else if (W >= 768) {
      // Tablet: 120–160 stars
      const factor = Math.min(1, Math.max(0, (W - 768) / (1024 - 768)));
      count = Math.round(120 + factor * (160 - 120));
    } else {
      // Mobile: 75–110 stars for optimal performance and battery
      const factor = Math.min(1, Math.max(0, W / 768));
      count = Math.round(75 + factor * (110 - 75));
    }
    stars = Array.from({ length: count }, () => createStar(W, H));
  }

  /* ---- Resize & HiDPI Canvas Setup ---- */
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    ctx.scale(dpr, dpr);
    buildStars();
  }

  /* ---- Draw a Single Star with Interactive Golden Glow ---- */
  function drawStar(star) {
    const t = star.glowT;
    const twink = Math.sin(star.twinklePhase);

    // Dynamic opacity: base + gentle twinkle + proximity boost
    const opacity = Math.min(1,
      star.baseOpacity
      + twink * star.twinkleAmp
      + t * (1 - star.baseOpacity * 0.4)
    );

    // Dynamic radius: base size + smooth magnification when activated
    const radius = star.baseSize * (1 + t * (CFG.glowScale - 1));

    ctx.save();

    /* ---- Soft Golden Radial Glow / Halo (when near cursor) ---- */
    if (t > 0.015) {
      const haloR = radius * (3.8 + t * 4.2);
      const grd = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, haloR);
      const haloAlpha = t * 0.44 * opacity;

      grd.addColorStop(0, `rgba(255, 215, 0, ${haloAlpha})`);
      grd.addColorStop(0.35, `rgba(255, 205, 30, ${haloAlpha * 0.55})`);
      grd.addColorStop(0.70, `rgba(255, 180, 0, ${haloAlpha * 0.18})`);
      grd.addColorStop(1, 'rgba(255, 160, 0, 0)');

      ctx.beginPath();
      ctx.arc(star.x, star.y, haloR, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      // Subtle golden star sparkle diffraction cross for brighter stars or high proximity
      if ((star.type === 2 && t > 0.15) || t > 0.55) {
        const spikeLen = radius * (2.0 + t * 2.5);
        ctx.strokeStyle = `rgba(255, 225, 120, ${t * 0.4 * opacity})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(star.x - spikeLen, star.y);
        ctx.lineTo(star.x + spikeLen, star.y);
        ctx.moveTo(star.x, star.y - spikeLen);
        ctx.lineTo(star.x, star.y + spikeLen);
        ctx.stroke();
      }
    }

    /* ---- Core Star Color ---- */
    let color;
    if (star.type === 1) {
      // Golden star: remains radiant gold
      color = `rgba(255, 215, 0, ${opacity})`;
    } else if (star.type === 2) {
      // Brighter star: luminous warm white/gold
      const warm = t * 0.4;
      color = `rgba(255, ${Math.round(250 - warm * 15)}, ${Math.round(235 - warm * 40)}, ${opacity})`;
    } else {
      // Tiny white star: shifts warmly towards soft gold when activated
      const r = Math.round(225 + t * 30);
      const g = Math.round(230 + t * 10);
      const b = Math.round(255 - t * 75);
      color = `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }

    /* ---- Star Core Geometry ---- */
    ctx.beginPath();
    ctx.arc(star.x, star.y, Math.max(0.4, radius), 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.restore();
  }

  /* ---- Shooting Stars System (Rare, Subtle Golden Streaks) ---- */
  function spawnShootingStar() {
    const startX = Math.random() * (W * 0.85);
    const startY = Math.random() * (H * 0.35);
    const angle = Math.PI * (0.20 + Math.random() * 0.08); // diagonal descent ~36–50 deg
    const speed = 9 + Math.random() * 5;
    const maxLife = 45 + Math.round(Math.random() * 25);
    shootingStar = {
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 80 + Math.random() * 60,
      life: 0,
      maxLife,
      isGold: Math.random() < 0.65,
    };
  }

  function updateAndDrawShootingStar() {
    framesSinceShootingStar++;
    if (!shootingStar && framesSinceShootingStar >= nextShootingStarDelay) {
      spawnShootingStar();
      framesSinceShootingStar = 0;
      nextShootingStarDelay = 360 + Math.random() * 300; // Next shooting star in ~6–11 seconds
    }

    if (!shootingStar) return;

    shootingStar.x += shootingStar.vx;
    shootingStar.y += shootingStar.vy;
    shootingStar.life++;

    const progress = shootingStar.life / shootingStar.maxLife; // 0 to 1
    // Bell curve alpha: fades in, peaks, fades out
    const alpha = Math.sin(progress * Math.PI) * 0.7;

    if (alpha > 0.01) {
      const mag = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
      const tailX = shootingStar.x - (shootingStar.vx / mag) * shootingStar.length;
      const tailY = shootingStar.y - (shootingStar.vy / mag) * shootingStar.length;

      const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
      const colorStr = shootingStar.isGold ? '255, 215, 0' : '255, 245, 220';
      grad.addColorStop(0, `rgba(${colorStr}, ${alpha})`);
      grad.addColorStop(0.3, `rgba(${colorStr}, ${alpha * 0.5})`);
      grad.addColorStop(1, `rgba(${colorStr}, 0)`);

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(shootingStar.x, shootingStar.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      // Subtle bright head point
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
      ctx.beginPath();
      ctx.arc(shootingStar.x, shootingStar.y, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (shootingStar.life >= shootingStar.maxLife) {
      shootingStar = null;
    }
  }

  /* ---- Render Static Frame (for reduced motion or fallback) ---- */
  function renderStatic() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < stars.length; i++) {
      drawStar(stars[i]);
    }
  }

  /* ---- Main Render Animation Loop ---- */
  function frame() {
    if (isHidden || isReducedMotion) {
      return;
    }

    ctx.clearRect(0, 0, W, H);

    const mxPx = mouseX;
    const myPx = mouseY;
    const r = CFG.mouseRadius;
    const rSq = r * r;
    const pad = 15;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];

      // 1. Continuous multidirectional star movement
      s.x += s.vx;
      s.y += s.vy;

      // Wrap around canvas edges seamlessly
      if (s.x < -pad) s.x = W + pad;
      else if (s.x > W + pad) s.x = -pad;
      if (s.y < -pad) s.y = H + pad;
      else if (s.y > H + pad) s.y = -pad;

      // 2. Advance gentle twinkling
      s.twinklePhase += s.twinkleSpeed;

      // 3. Pointer proximity detection with smooth quadratic/cubic falloff
      let targetGlow = 0;
      if (mxPx > -9000) {
        const dx = s.x - mxPx;
        const dy = s.y - myPx;
        const dSq = dx * dx + dy * dy;

        if (dSq < rSq) {
          const dist = Math.sqrt(dSq);
          const norm = dist / r; // 0 at pointer center, 1 at perimeter
          // Non-linear falloff: center responds strongly, smooth ease to outer edge
          targetGlow = Math.pow(1 - norm, 1.8);
        }
      }

      // 4. Smooth interpolation / easing towards target glow
      s.glowT += (targetGlow - s.glowT) * CFG.glowSpeed;
      if (Math.abs(s.glowT - targetGlow) < 0.001) {
        s.glowT = targetGlow;
      }

      drawStar(s);
    }

    // 5. Rare, subtle shooting stars
    updateAndDrawShootingStar();

    animId = requestAnimationFrame(frame);
  }

  /* ---- Start / Resume Animation Loop ---- */
  function startLoop() {
    if (isReducedMotion) {
      renderStatic();
      return;
    }
    if (!animId && !isHidden) {
      animId = requestAnimationFrame(frame);
    }
  }

  /* ---- Stop Animation Loop ---- */
  function stopLoop() {
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  }

  /* ---- Mouse Event Listeners (Desktop) ---- */
  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }

  function onMouseLeave() {
    mouseX = -9999;
    mouseY = -9999;
  }

  /* ---- Touch Event Listeners (Mobile / Tablets) ---- */
  function onTouchStart(e) {
    if (e.touches && e.touches.length > 0) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
    }
  }

  function onTouchEnd() {
    // Fade out smoothly by resetting cursor position after brief delay
    setTimeout(() => {
      mouseX = -9999;
      mouseY = -9999;
    }, 450);
  }

  /* ---- Page Visibility API: Pause rendering when hidden ---- */
  function onVisibilityChange() {
    if (document.hidden) {
      isHidden = true;
      stopLoop();
    } else {
      isHidden = false;
      startLoop();
    }
  }

  /* ---- Reduced Motion Preference Change Listener ---- */
  function onMotionChange(e) {
    isReducedMotion = e.matches;
    if (isReducedMotion) {
      stopLoop();
      renderStatic();
    } else {
      startLoop();
    }
  }

  /* ---- Debounced Window Resize Handler ---- */
  let resizeTimer;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      resize();
      if (isReducedMotion) {
        renderStatic();
      }
    }, 150);
  }

  /* ---- Initialization ---- */
  function init() {
    resize();

    // Desktop pointer tracking
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave, { passive: true });

    // Mobile / touch tracking (passive to never impede scrolling)
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    // Responsive resize
    window.addEventListener('resize', onResize, { passive: true });

    // Tab visibility
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Prefers-reduced-motion dynamic listener
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', onMotionChange);
    } else if (motionQuery.addListener) {
      motionQuery.addListener(onMotionChange);
    }

    // Launch initial render
    startLoop();
  }

  // Initialize once DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
