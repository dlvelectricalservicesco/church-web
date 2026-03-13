/* =============================================
   CHURCH BULLETIN WEBSITE — SCRIPT.JS
   Vanilla JS for interactivity
   ============================================= */

document.addEventListener('DOMContentLoaded', async () => {
  // Default fallback data (formerly in data.js)
  const fallbackData = {
    churchName: "Grace Community Church",
    welcomeMessage: "Welcome to",
    heroTitle: "Grace Community Church",
    heroSubtitle: "A Place of Faith, Worship, and Community",
    aboutStory: "Grace Community Church was founded in 1985...",
    mission: "To share the love of Jesus Christ...",
    vision: "To be a church that reaches every generation...",
    announcements: [],
    schedule: [],
    events: [],
    leaders: [],
    heroImage: "hero-bg.png",
    contact: { address: "", phone: "", email: "", officeHours: "", mapUrl: "" },
    socials: { facebook: "#", youtube: "#", instagram: "#" }
  };

  let data = fallbackData;
  const loadingOverlay = document.getElementById('loading-overlay');

  // Try to fetch live data from the database API with a timeout
  try {
    const fetchPromise = fetch('/api/get-data');
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Fetch timeout')), 8000)
    );

    const response = await Promise.race([fetchPromise, timeoutPromise]);
    
    if (response.ok) {
      const dbData = await response.json();
      data = dbData;
      console.log('Loaded data from database');
    }
  } catch (error) {
    console.error('Error fetching from database or timeout:', error);
    console.log('Using fallback data');
  }

  // ---- Data Rendering Functions ----

    function renderGeneralInfo() {
        document.title = `${data.churchName} — ${data.heroSubtitle}`;
        document.getElementById('nav-church-name').textContent = data.churchName;
        document.getElementById('footer-church-name').textContent = data.churchName;
        document.getElementById('copyright-name').textContent = data.churchName;

        document.getElementById('hero-subtitle').textContent = data.welcomeMessage;
        document.getElementById('hero-title').textContent = data.heroTitle;
        document.getElementById('hero-text').textContent = data.heroSubtitle;

        document.getElementById('about-story').textContent = data.aboutStory;
        document.getElementById('mission-text').textContent = data.mission;
        document.getElementById('vision-text').textContent = data.vision;

        const tagline = document.getElementById('footer-tagline');
        if (tagline) tagline.textContent = `${data.churchName}. Building lives, sharing hope, and serving together for God's glory.`;

        // Update Hero Background
        const heroSection = document.getElementById('home');
        if (heroSection && data.heroImage) {
            heroSection.style.background = `url('${data.heroImage}') center/cover no-repeat`;
        }
    }

  function renderAnnouncements() {
    const container = document.getElementById('announcements-container');
    if (!container) return;

    // Latest First: Sort by parsing the date string or fallback
    const sortedAnnouncements = [...data.announcements].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        
        // Handle invalid dates (fallback)
        if (isNaN(dateA)) return 1;
        if (isNaN(dateB)) return -1;
        
        return dateB - dateA;
    });

    container.innerHTML = sortedAnnouncements.map((item, index) => {
        const isImage = item.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(item.icon) || item.icon.startsWith('data:image/'));
        const iconHtml = isImage 
            ? `<img src="${item.icon}" alt="" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">` 
            : `<i class="${item.icon || 'fas fa-bullhorn'}"></i>`;

        return `
          <div class="card announcement-card" onclick="openAnnouncementDrawer(${index})">
            ${item.badge ? `<div class="card-badge ${item.badgeClass || ''}">${item.badge}</div>` : ''}
            <div class="card-icon">${iconHtml}</div>
            <h3 class="card-title">${item.title}</h3>
            <p class="card-text">${item.text}</p>
            <div class="card-meta">
              <span><i class="far fa-calendar"></i> ${item.date}</span>
            </div>
            <div class="card-read-more">Click to read more <i class="fas fa-arrow-right"></i></div>
          </div>
        `;
    }).join('');

    // Save sorted data globally for opening the drawer correctly
    data._sortedAnnouncements = sortedAnnouncements;

    // Initialize slider after rendering
    initAnnouncementSlider();
  }

  // --- Announcement Slider Logic ---
  let sliderIndex = 0;
  let sliderInterval;

  function initAnnouncementSlider() {
    const track = document.getElementById('announcements-container');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    if (!track || !prevBtn || !nextBtn) return;

    const cards = track.querySelectorAll('.announcement-card');
    const totalCards = cards.length;
    
    // Hide buttons if 3 or less items
    if (totalCards <= 3) {
      prevBtn.style.display = 'none';
      nextBtn.style.display = 'none';
      return;
    } else {
      prevBtn.style.display = 'flex';
      nextBtn.style.display = 'flex';
    }

    const updateSlider = () => {
      const cardWidth = cards[0].offsetWidth + 30; // 30 is the gap
      track.scrollTo({
        left: sliderIndex * cardWidth,
        behavior: 'smooth'
      });
    };

    nextBtn.onclick = () => {
      sliderIndex = (sliderIndex + 1);
      if (sliderIndex > totalCards - 3) sliderIndex = 0; // Reset to start
      updateSlider();
      resetSliderInterval();
    };

    prevBtn.onclick = () => {
      sliderIndex = (sliderIndex - 1);
      if (sliderIndex < 0) sliderIndex = Math.max(0, totalCards - 3); // Go to end
      updateSlider();
      resetSliderInterval();
    };

    // Auto-slide logic
    function startSliderInterval() {
      if (totalCards > 3) {
        sliderInterval = setInterval(() => {
          sliderIndex = (sliderIndex + 1);
          if (sliderIndex > totalCards - 3) sliderIndex = 0;
          updateSlider();
        }, 5000);
      }
    }

    function resetSliderInterval() {
      clearInterval(sliderInterval);
      startSliderInterval();
    }

    startSliderInterval();
    
    // Support for snap-scrolling: reset index if user scrolls manually
    track.addEventListener('scroll', () => {
        const cardWidth = cards[0].offsetWidth + 30;
        const newIndex = Math.round(track.scrollLeft / cardWidth);
        if (newIndex !== sliderIndex) {
            sliderIndex = newIndex;
            resetSliderInterval();
        }
    }, { passive: true });
  }

  // --- Announcement Drawer Logic ---
  window.openAnnouncementDrawer = (index) => {
    const sortedAnnouncements = [...data.announcements].sort((a, b) => new Date(b.date) - new Date(a.date));
    const item = sortedAnnouncements[index];
    if (!item) return;

    const overlay = document.getElementById('drawerOverlay');
    const content = document.getElementById('drawerContent');
    
    const isImage = item.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(item.icon) || item.icon.startsWith('data:image/'));
    const iconHtml = isImage 
        ? `<div class="card-icon" style="margin-bottom: 20px; width: 60px; height: 60px;"><img src="${item.icon}" alt="" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;"></div>` 
        : `<div class="card-icon" style="margin-bottom: 20px; width: 60px; height: 60px; font-size: 2rem;"><i class="${item.icon || 'fas fa-bullhorn'}"></i></div>`;

    content.innerHTML = `
        <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 10px;">
            ${iconHtml}
            <div>
                <div class="card-badge ${item.badgeClass || ''}" style="margin-bottom: 5px;">${item.badge || 'Announcement'}</div>
                <h2 style="font-size: 2rem; color: var(--color-primary-dark); line-height: 1.2;">${item.title}</h2>
            </div>
        </div>
        <p style="color: var(--color-text-light); margin-bottom: 25px;"><i class="far fa-calendar" style="margin-right: 8px;"></i> ${item.date}</p>
        <div class="drawer-details" style="font-size: 1.1rem; line-height: 1.8; color: var(--color-text); white-space: pre-line;">
            ${item.text}
        </div>
    `;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    document.getElementById('drawerOverlay').classList.remove('active');
    document.body.style.overflow = '';
  };

  if (document.getElementById('drawerClose')) {
      document.getElementById('drawerClose').onclick = closeDrawer;
  }
  if (document.getElementById('drawerOverlay')) {
      document.getElementById('drawerOverlay').onclick = (e) => {
          if (e.target.id === 'drawerOverlay') closeDrawer();
      };
  }

  function renderSchedule() {
    const container = document.getElementById('schedule-container');
    if (!container) return;

    container.innerHTML = data.schedule.map(day => `
      <div class="schedule-card">
        <div class="schedule-day">
          <i class="${day.icon}"></i>
          <h3>${day.day}</h3>
        </div>
        <div class="schedule-items">
          ${day.items.map(item => `
            <div class="schedule-item">
              <div class="schedule-time">${item.time}</div>
              <div class="schedule-info">
                <h4>${item.title}</h4>
                <p>${item.desc}</p>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function renderEvents() {
    const container = document.getElementById('events-container');
    if (!container) return;

    container.innerHTML = data.events.map(event => {
        const isImage = event.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(event.icon) || event.icon.startsWith('data:image/'));
        const iconHtml = isImage 
            ? `<div class="event-icon" style="width: 40px; height: 40px; margin-right: 15px;"><img src="${event.icon}" alt="" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;"></div>` 
            : `<div class="event-icon" style="width: 40px; height: 40px; margin-right: 15px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; color: var(--color-accent);"><i class="${event.icon || 'fas fa-calendar-days'}"></i></div>`;

        return `
          <div class="event-card">
            <div class="event-date">
              <span class="event-month">${event.month}</span>
              <span class="event-day-num">${event.day}</span>
            </div>
            <div class="event-details" style="flex: 1;">
              <div style="display: flex; align-items: center;">
                ${iconHtml}
                <h3 class="event-title">${event.title}</h3>
              </div>
              <p class="event-description">${event.desc}</p>
              <div class="event-meta">
                <span><i class="far fa-clock"></i> ${event.time}</span>
                <span><i class="fas fa-location-dot"></i> ${event.location}</span>
              </div>
            </div>
          </div>
        `;
    }).join('');

    // Initialize auto-scroll for events
    initEventsAutoScroll();
  }

  // --- Events Auto-Scroll Logic ---
  let eventsInterval;
  function initEventsAutoScroll() {
    const list = document.getElementById('events-container');
    if (!list) return;

    const cards = list.querySelectorAll('.event-card');
    const totalEvents = cards.length;
    
    if (totalEvents <= 3) return;

    let eventIndex = 0;
    const scrollStep = () => {
        if (list.matches(':hover')) return; // Pause on hover
        
        eventIndex++;
        const cardHeight = cards[0].offsetHeight + 20; // 20 is gap
        
        if (eventIndex > totalEvents - 3) {
            eventIndex = 0;
            list.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            list.scrollTo({ top: eventIndex * cardHeight, behavior: 'smooth' });
        }
    };

    clearInterval(eventsInterval);
    eventsInterval = setInterval(scrollStep, 6000);
  }

  function renderLeaders() {
    const container = document.getElementById('leaders-container');
    if (!container) return;

    container.innerHTML = data.leaders.map(leader => {
      const isImage = leader.icon && (/\.(png|jpg|jpeg|webp|gif|svg)$/i.test(leader.icon) || leader.icon.startsWith('data:image/'));
      const avatarContent = isImage 
        ? `<img src="${leader.icon}" alt="${leader.name}" class="avatar-img">` 
        : `<i class="${leader.icon}"></i>`;

      return `
        <div class="leader-card">
          <div class="leader-avatar">${avatarContent}</div>
          <h4>${leader.name}</h4>
          <p class="leader-role">${leader.role}</p>
        </div>
      `;
    }).join('');
  }

  function renderContact() {
    const infoContainer = document.getElementById('contact-info');
    const footerInfo = document.getElementById('footer-contact-info');
    const mapContainer = document.getElementById('map-container');

    if (infoContainer) {
      infoContainer.innerHTML = `
        <li class="contact-item">
          <div class="contact-icon"><i class="fas fa-location-dot"></i></div>
          <div><h4>Church Address</h4><p>${data.contact.address.replace(', ', '<br>')}</p></div>
        </li>
        <li class="contact-item">
          <div class="contact-icon"><i class="fas fa-phone"></i></div>
          <div><h4>Contact Number</h4><p>${data.contact.phone.replace(' / ', '<br>')}</p></div>
        </li>
        <li class="contact-item">
          <div class="contact-icon"><i class="fas fa-envelope"></i></div>
          <div><h4>Email Address</h4><p>${data.contact.email}</p></div>
        </li>
        <li class="contact-item">
          <div class="contact-icon"><i class="fas fa-clock"></i></div>
          <div><h4>Office Hours</h4><p>${data.contact.officeHours.replace(', ', '<br>')}</p></div>
        </li>
      `;
    }

    if (footerInfo) {
      footerInfo.innerHTML = `
        <h4>Get in Touch</h4>
        <p><i class="fas fa-location-dot"></i> ${data.contact.address.split(',')[0]}</p>
        <p><i class="fas fa-phone"></i> ${data.contact.phone.split(' / ')[0]}</p>
        <p><i class="fas fa-envelope"></i> ${data.contact.email}</p>
      `;
    }

    if (mapContainer) {
      mapContainer.innerHTML = `<iframe src="${data.contact.mapUrl}" width="100%" height="100%" style="border:0; border-radius: 16px;" allowfullscreen="" loading="lazy"></iframe>`;
    }
  }

  function renderSocials() {
    const container = document.getElementById('footer-socials');
    if (!container) return;

    container.innerHTML = `
      <a href="${data.socials.facebook}" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
      <a href="${data.socials.youtube}" aria-label="YouTube"><i class="fab fa-youtube"></i></a>
      <a href="${data.socials.instagram}" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
    `;
  }

  // ---- Remove Loading State ----
  const hideLoading = () => {
    if (loadingOverlay) {
      loadingOverlay.classList.add('hidden');
      setTimeout(() => {
        document.body.classList.remove('is-loading');
      }, 500);
    }
  };

  // Run all renders
  const applyAllRenders = () => {
    renderGeneralInfo();
    renderAnnouncements();
    renderSchedule();
    renderEvents();
    renderLeaders();
    renderContact();
    renderSocials();
    hideLoading();
  };

  applyAllRenders();

  // ---- UI Interaction Logic (Mobile Nav, etc.) ----
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const revealElements = document.querySelectorAll('.reveal');

  // ---- Mobile Navigation Toggle ----
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
    document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !navToggle.contains(e.target)) {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ---- Navbar Scroll Effect ----
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    // Add scrolled class after 50px
    if (currentScroll > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
  });

  // ---- Active Nav Link on Scroll ----
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    const scrollY = window.pageYOffset + 120;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav);

  // ---- Scroll Reveal Animation ----
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // ---- Staggered reveal for card children ----
  const cardGrids = document.querySelectorAll('.card-grid, .schedule-grid, .leaders-grid, .events-list');

  cardGrids.forEach(grid => {
    const gridObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const children = entry.target.children;
          Array.from(children).forEach((child, index) => {
            child.style.opacity = '0';
            child.style.transform = 'translateY(20px)';
            child.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`;

            requestAnimationFrame(() => {
              child.style.opacity = '1';
              child.style.transform = 'translateY(0)';
            });
          });
          gridObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1
    });

    gridObserver.observe(grid);
  });

  // ---- Smooth scroll for all anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ---- Trigger scroll check on load ----
  updateActiveNav();
});
