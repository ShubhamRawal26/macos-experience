// ==========================================
// Slide System State
// ==========================================
const slideIds = ['overview', 'growth-curve', 'deceleration', 'demographics'];
let currentSlideIndex = 0;

// Auto-Play Timer variables
let autoplayInterval = null;
let autoplayTimer = null;
const slideDuration = 8000; // 8 seconds per slide
let isAutoplayActive = false;
let progressRingOffset = 62.83; // 2 * pi * r (r=10)

// ==========================================
// Demographic Cohorts Details Database
// ==========================================
const sectorData = {
  youth: {
    name: 'Youth Cohort Analysis (0-14 Years)',
    growth: '~360 Million People',
    color: 'var(--saffron-orange)',
    label: 'YOUTH',
    valText: '25%',
    desc: 'Comprising 25% of the total population, the youth bracket (0–14 years) represents the future working base of India. While this cohort size is starting to shrink in percentage terms due to falling fertility rates, it still demands massive education, nutrition, and childhood healthcare capital to prepare them for future economic participation.'
  },
  working: {
    name: 'Working Age Base Analysis (15-64 Years)',
    growth: '~970 Million People',
    color: 'var(--cobalt-blue)',
    label: 'WORKING',
    valText: '68%',
    desc: 'Comprising nearly 68% of the country, India\'s working-age demographic (15–64) represents one of the largest talent and consumer pools globally. This demographic window offers a unique opportunity for industrial expansion, manufacturing growth, and digital services exports, provided employment scaling keeps pace.'
  },
  seniors: {
    name: 'Senior Cohort Analysis (65+ Years)',
    growth: '~100 Million People',
    color: 'var(--orchid-purple)',
    label: 'SENIORS',
    valText: '7%',
    desc: 'Currently representing 7% of the population, the senior bracket (65+ years) is the fastest-growing cohort in percentage terms as life expectancy increases. Over the next few decades, India will need to establish robust social security, geriatric medical care, and pension networks to support this aging group.'
  }
};

// ==========================================
// Presentation Slider Navigation Logic
// ==========================================
function goToSlide(index) {
  // Clear autoplay progress ring
  resetAutoplayProgress();

  // Deactivate current slide
  const currentSlide = document.querySelector('.presentation-slide.active-slide');
  if (currentSlide) currentSlide.classList.remove('active-slide');

  // Deactivate current nav tab
  const tabs = document.querySelectorAll('.nav-tab, .nav-slide');
  tabs.forEach(tab => tab.classList.remove('active-tab'));

  // Update index
  currentSlideIndex = (index + slideIds.length) % slideIds.length;
  const slideId = slideIds[currentSlideIndex];

  // Activate new slide and tab
  document.getElementById(`slide-${slideId}`).classList.add('active-slide');
  
  // Find matching nav tab to highlight
  const targetTab = Array.from(tabs).find(tab => tab.getAttribute('data-slide') === slideId);
  if (targetTab) targetTab.classList.add('active-tab');

  // Update presenter slide number indicator
  document.getElementById('current-slide-num').innerText = currentSlideIndex + 1;

  // Trigger animations specific to current slide
  triggerSlideAnimations(slideId);

  // Synchronize creator teleprompter scroll
  syncTeleprompterToActiveSlide(slideId);
}

function nextSlide() {
  goToSlide(currentSlideIndex + 1);
}

function prevSlide() {
  goToSlide(currentSlideIndex - 1);
}

function triggerSlideAnimations(slideId) {
  if (slideId === 'overview') {
    startOverviewCounters();
  } else if (slideId === 'growth-curve') {
    const path = document.querySelector('.chart-line-stroke');
    if (path) {
      path.style.animation = 'none';
      path.offsetHeight; // Trigger reflow
      path.style.animation = 'draw-line 2s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    }
  } else if (slideId === 'deceleration') {
    const bars = document.querySelectorAll('.animated-bar');
    bars.forEach(bar => {
      bar.style.width = '0%';
      const targetWidth = bar.getAttribute('data-width');
      setTimeout(() => {
        bar.style.width = targetWidth;
      }, 100);
    });
  }
}

// ==========================================
// Dynamic Counter Increment Animation
// ==========================================
function startOverviewCounters() {
  animateValue('count-population', 0, 1.442, 1500, '', 'B');
  animateValue('count-age', 0, 28.2, 1200, '', 'y');
  animateValue('count-fertility', 0, 2.0, 1200, '', '');
  animateValue('count-urban', 0, 36.5, 1500, '', '%');
  animateValue('count-expectancy', 0, 71.8, 1400, '', 'y');
  animateValue('count-literacy', 0, 79.5, 1500, '', '%');
}

function animateValue(elementId, start, end, duration, prefix = '', suffix = '') {
  const obj = document.getElementById(elementId);
  if (!obj) return;
  
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    
    const currentVal = progress * (end - start) + start;
    
    if (end % 1 === 0) {
      obj.innerText = `${prefix}${Math.floor(currentVal)}${suffix}`;
    } else {
      const decimals = elementId === 'count-population' ? 3 : 1;
      obj.innerText = `${prefix}${currentVal.toFixed(decimals)}${suffix}`;
    }
    
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

// ==========================================
// SVG Chart Tooltip Engine
// ==========================================
function initChartTooltips() {
  const nodes = document.querySelectorAll('.chart-node');
  const tooltip = document.getElementById('pop-tooltip');

  nodes.forEach(node => {
    node.addEventListener('mouseover', () => {
      nodes.forEach(n => n.classList.remove('active-node'));
      node.classList.add('active-node');

      const val = node.getAttribute('data-val');
      const yr = node.getAttribute('data-yr');
      const x = parseFloat(node.getAttribute('data-x'));
      const y = parseFloat(node.getAttribute('data-y'));

      // Update tooltip HTML content
      tooltip.querySelector('.tooltip-yr').innerText = yr;
      tooltip.querySelector('.tooltip-val').innerText = val;

      const chartWrapper = node.closest('.svg-wrapper');
      const rect = chartWrapper.getBoundingClientRect();
      
      const posX = (x / 500) * rect.width;
      const posY = (y / 250) * rect.height;

      tooltip.style.left = `${posX - 70}px`;
      tooltip.style.top = `${posY - 60}px`;
      tooltip.style.opacity = '1';
    });
  });
}

// ==========================================
// Interactive Donut Chart & Cohort Selector
// ==========================================
function initSectorCards() {
  const cards = document.querySelectorAll('#slide-demographics .sector-card');
  const slices = document.querySelectorAll('.donut-slice');
  const legendItems = document.querySelectorAll('.legend-item');

  function updateDetailsDisplay(sectorKey) {
    const data = sectorData[sectorKey];
    if (!data) return;

    const pane = document.getElementById('sector-details-pane');
    pane.style.opacity = '0.3';
    pane.style.transform = 'translateY(5px)';

    setTimeout(() => {
      document.getElementById('detail-sector-name').innerText = data.name;
      document.getElementById('detail-sector-growth').innerText = data.growth;
      document.getElementById('detail-sector-desc').innerText = data.desc;
      
      const dot = pane.querySelector('.sector-detail-dot');
      dot.style.backgroundColor = data.color;

      const growthText = document.getElementById('detail-sector-growth');
      growthText.style.color = data.color;

      pane.style.opacity = '1';
      pane.style.transform = 'translateY(0)';
    }, 200);
  }

  function updateDonutHighlights(sectorKey) {
    const data = sectorData[sectorKey];
    if (!data) return;

    const centerTitle = document.querySelector('.donut-center-title');
    const centerVal = document.querySelector('.donut-center-value');
    if (centerTitle && centerVal) {
      centerTitle.innerText = data.label;
      centerVal.innerText = data.valText;
      centerVal.style.fill = data.color;
    }

    slices.forEach(slice => {
      slice.classList.remove('active-slice');
      if (slice.getAttribute('data-sector') === sectorKey) {
        slice.classList.add('active-slice');
      }
    });

    legendItems.forEach(item => {
      item.classList.remove('active-legend-item');
      if (item.getAttribute('data-sector') === sectorKey) {
        item.classList.add('active-legend-item');
      }
    });

    cards.forEach(card => {
      card.classList.remove('active-sector-card');
      if (card.getAttribute('data-sector') === sectorKey) {
        card.classList.add('active-sector-card');
      }
    });
  }

  slices.forEach(slice => {
    slice.addEventListener('click', () => {
      const sectorKey = slice.getAttribute('data-sector');
      updateDonutHighlights(sectorKey);
      updateDetailsDisplay(sectorKey);
    });
  });

  legendItems.forEach(item => {
    item.addEventListener('click', () => {
      const sectorKey = item.getAttribute('data-sector');
      updateDonutHighlights(sectorKey);
      updateDetailsDisplay(sectorKey);
    });
  });

  cards.forEach(card => {
    card.addEventListener('click', () => {
      const sectorKey = card.getAttribute('data-sector');
      updateDonutHighlights(sectorKey);
      updateDetailsDisplay(sectorKey);
    });
  });
}

// ==========================================
// Auto-Play Presentation Slides System
// ==========================================
function initAutoplay() {
  const autoplayBtn = document.getElementById('btn-autoplay');
  const btnText = document.getElementById('play-btn-text');
  const circle = document.querySelector('.progress-ring-circle');
  
  circle.style.strokeDasharray = `${progressRingOffset} ${progressRingOffset}`;
  circle.style.strokeDashoffset = progressRingOffset;

  autoplayBtn.addEventListener('click', () => {
    isAutoplayActive = !isAutoplayActive;

    if (isAutoplayActive) {
      autoplayBtn.classList.add('active-autoplay');
      btnText.innerText = 'Pause Auto-Play';
      
      const playIcon = autoplayBtn.querySelector('.play-icon-svg');
      playIcon.innerHTML = `<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>`;
      
      startAutoplayLoop();
    } else {
      autoplayBtn.classList.remove('active-autoplay');
      btnText.innerText = 'Auto-Play Presentation';
      
      const playIcon = autoplayBtn.querySelector('.play-icon-svg');
      playIcon.innerHTML = `<path d="M8 5v14l11-7z"/>`;
      
      stopAutoplayLoop();
    }
  });
}

function startAutoplayLoop() {
  const circle = document.querySelector('.progress-ring-circle');
  let startTime = Date.now();

  circle.style.strokeDashoffset = progressRingOffset;

  autoplayInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / slideDuration, 1);
    
    circle.style.strokeDashoffset = progressRingOffset - (progress * progressRingOffset);
    
    if (progress >= 1) {
      nextSlide();
      startTime = Date.now();
    }
  }, 30);
}

function pauseAutoplayExplicitly() {
  if (isAutoplayActive) {
    const autoplayBtn = document.getElementById('btn-autoplay');
    const btnText = document.getElementById('play-btn-text');
    
    isAutoplayActive = false;
    autoplayBtn.classList.remove('active-autoplay');
    btnText.innerText = 'Auto-Play Presentation';
    
    const playIcon = autoplayBtn.querySelector('.play-icon-svg');
    playIcon.innerHTML = `<path d="M8 5v14l11-7z"/>`;
    
    stopAutoplayLoop();
  }
}

function stopAutoplayLoop() {
  clearInterval(autoplayInterval);
  resetAutoplayProgress();
}

function resetAutoplayProgress() {
  const circle = document.querySelector('.progress-ring-circle');
  if (circle) {
    circle.style.strokeDashoffset = progressRingOffset;
  }
}

// ==========================================
// Theme Toggling (Dark / Light Glass)
// ==========================================
function initThemeToggler() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  
  toggleBtn.addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark-glass-mode');
    
    if (isDark) {
      document.body.classList.remove('dark-glass-mode');
      document.body.classList.add('light-glass-mode');
      toggleBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2zM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0zM5.9 4.5a1 1 0 1 0-1.4 1.4l1.4 1.4A1 1 0 0 0 7.3 5.9L5.9 4.5zm10.8 10.8a1 1 0 1 0-1.4 1.4l1.4 1.4a1 1 0 0 0 1.4-1.4l-1.4-1.4zM5.9 19.5l1.4-1.4a1 1 0 0 0-1.4-1.4l-1.4 1.4a1 1 0 0 0 1.4 1.4zm12.2-15a1 1 0 0 0-1.4 0l-1.4 1.4a1 1 0 0 0 1.4 1.4l1.4-1.4a1 1 0 0 0 0-1.4z"/>
        </svg>
      `;
    } else {
      document.body.classList.remove('light-glass-mode');
      document.body.classList.add('dark-glass-mode');
      toggleBtn.innerHTML = `
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
          <path d="M12 3a9 9 0 1 0 9 9 9.75 9.75 0 0 0-.67-3.4A6.75 6.75 0 0 1 12.4 3.4a10.2 10.2 0 0 0-.4-.4z"/>
        </svg>
      `;
    }
  });
}

// ==========================================
// Personal Detail Screen Overlays (Next Screen)
// ==========================================
function initPersonalPanes() {
  const cards = document.querySelectorAll('.interactive-card');
  const closeBtns = document.querySelectorAll('.pane-back-btn');
  const compBars = document.querySelectorAll('.comp-bar');

  compBars.forEach(bar => {
    const originalWidth = bar.style.width || '0%';
    bar.setAttribute('data-target-width', originalWidth);
    bar.style.width = '0%';
  });

  cards.forEach(card => {
    card.addEventListener('click', () => {
      pauseAutoplayExplicitly();

      const paneKey = card.getAttribute('data-detail-pane');
      const pane = document.getElementById(`pane-detail-${paneKey}`);
      if (pane) {
        pane.classList.add('active-pane');
        
        const paneBars = pane.querySelectorAll('.comp-bar');
        paneBars.forEach(bar => {
          bar.style.width = '0%';
          const targetWidth = bar.getAttribute('data-target-width');
          setTimeout(() => {
            bar.style.width = targetWidth;
          }, 150);
        });
      }
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const paneKey = btn.getAttribute('data-close-pane');
      const pane = document.getElementById(`pane-detail-${paneKey}`);
      if (pane) {
        pane.classList.remove('active-pane');
        
        const paneBars = pane.querySelectorAll('.comp-bar');
        paneBars.forEach(bar => {
          bar.style.width = '0%';
        });
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const activePane = document.querySelector('.personal-pane.active-pane');
      if (activePane) {
        activePane.classList.remove('active-pane');
        
        const paneBars = activePane.querySelectorAll('.comp-bar');
        paneBars.forEach(bar => {
          bar.style.width = '0%';
        });
      }
    }
  });
}

// ==========================================
// Presentation Method Switcher Controllers
// ==========================================
function initViewModeSwitcher() {
  const btns = document.querySelectorAll('.view-mode-btn');
  
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active states
      btns.forEach(b => b.classList.remove('active-view'));
      btn.classList.add('active-view');

      const targetView = btn.getAttribute('data-view');
      
      // Update body classes
      document.body.classList.remove('view-slides-mode', 'view-dashboard-mode', 'view-table-mode', 'view-teleprompter-mode');
      document.body.classList.add(`view-${targetView}-mode`);

      // Handle specific mode initialization
      if (targetView === 'dashboard') {
        pauseAutoplayExplicitly();
        // Trigger all slide chart animations together
        triggerSlideAnimations('overview');
        triggerSlideAnimations('growth-curve');
        triggerSlideAnimations('deceleration');
      } else if (targetView === 'slides' || targetView === 'teleprompter') {
        // Restore slide transition view
        goToSlide(currentSlideIndex);
      } else if (targetView === 'table') {
        pauseAutoplayExplicitly();
      }
    });
  });
}

// ==========================================
// Creator Teleprompter Synchronization
// ==========================================
function syncTeleprompterToActiveSlide(slideId) {
  const teleCards = document.querySelectorAll('.tele-card');
  const scrollContainer = document.getElementById('teleprompter-scroll');
  
  if (!scrollContainer) return;

  teleCards.forEach(card => {
    card.classList.remove('active-tele-card');
    
    if (card.getAttribute('data-script-slide') === slideId) {
      card.classList.add('active-tele-card');
      
      // Smoothly scroll to active cue card
      setTimeout(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      }, 100);
    }
  });
}

// ==========================================
// Initialization Core
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Navigation mapping
  const tabs = document.querySelectorAll('.nav-tab, .nav-slide');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      const slideId = tab.getAttribute('data-slide');
      const sIndex = slideIds.indexOf(slideId);
      if (sIndex > -1) {
        goToSlide(sIndex);
      }
    });
  });

  // Slide Toolbar Controls
  document.getElementById('btn-prev').addEventListener('click', prevSlide);
  document.getElementById('btn-next').addEventListener('click', nextSlide);

  // App Initializations
  initChartTooltips();
  initSectorCards();
  initAutoplay();
  initThemeToggler();
  initPersonalPanes();
  initViewModeSwitcher();

  // Run start animations on page load
  triggerSlideAnimations('overview');
});
