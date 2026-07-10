// ==========================================
// Slide System State
// ==========================================
const slideIds = ['overview', 'gdp', 'profit-loss', 'sectors'];
let currentSlideIndex = 0;

// Auto-Play Timer variables
let autoplayInterval = null;
let autoplayTimer = null;
const slideDuration = 8000; // 8 seconds per slide
let isAutoplayActive = false;
let progressRingOffset = 62.83; // 2 * pi * r (r=10)

// ==========================================
// Virtual Sector Details Database
// ==========================================
const sectorData = {
  services: {
    name: 'Services Sector Analysis',
    growth: '+7.9% Growth YoY',
    color: '#007aff',
    desc: 'The services sector remains India\'s primary economic driver, comprising IT services, software development, consulting, financial services, tourism, and telecommunications. It contributes 54% of India\'s total GDP output and accounts for over $340 Billion in export revenues. Urban centers like Bengaluru, Hyderabad, and Pune drive this output.'
  },
  manufacturing: {
    name: 'Manufacturing & Industry Analysis',
    growth: '+6.5% Growth YoY',
    color: '#bc00dd',
    desc: 'Manufacturing and heavy industries comprise 28% of the national GDP. Boosted by national initiatives such as "Make in India" and Production Linked Incentive (PLI) schemes, massive growth has occurred in electronics assembly, automotive parts, pharmaceuticals, and steel manufacturing. It remains a key focus area to absorb labor.'
  },
  agriculture: {
    name: 'Agriculture & Allied Sector Analysis',
    growth: '+3.2% Growth YoY',
    color: '#27c93f',
    desc: 'Agriculture remains the social and employment backbone of India, supporting over 45% of the total population despite comprising 18% of the financial GDP size. Performance is heavily influenced by monsoon cycles, and current policy focus is aimed at increasing storage infrastructure, drone-based surveying, and direct cash transfers to farmers.'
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
}

function nextSlide() {
  goToSlide(currentSlideIndex + 1);
}

function prevSlide() {
  goToSlide(currentSlideIndex - 1);
}

function triggerSlideAnimations(slideId) {
  if (slideId === 'overview') {
    // Reset and trigger stats counter numbers
    startOverviewCounters();
  } else if (slideId === 'gdp') {
    // Reset SVG Line chart stroke animation by re-assigning stroke-dashoffset
    const path = document.querySelector('.chart-line-stroke');
    if (path) {
      path.style.animation = 'none';
      path.offsetHeight; // Trigger reflow
      path.style.animation = 'draw-line 2s cubic-bezier(0.16, 1, 0.3, 1) forwards';
    }
  } else if (slideId === 'profit-loss') {
    // Animate fiscal bar chart bars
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
  animateValue('count-gdp', 0, 3.94, 1500, '$', 'T');
  animateValue('count-growth', 0, 7.2, 1200, '', '%');
  animateValue('count-deficit', 0, 5.1, 1200, '', '%');
  animateValue('count-exports', 0, 777, 1500, '$', 'B');
}

function animateValue(elementId, start, end, duration, prefix = '', suffix = '') {
  const obj = document.getElementById(elementId);
  if (!obj) return;
  
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    
    // Interpolate value
    const currentVal = progress * (end - start) + start;
    
    // Check decimal format
    if (end % 1 === 0) {
      obj.innerText = `${prefix}${Math.floor(currentVal)}${suffix}`;
    } else {
      obj.innerText = `${prefix}${currentVal.toFixed(2)}${suffix}`;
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
  const tooltip = document.getElementById('gdp-tooltip');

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
      tooltip.querySelector('.tooltip-val').innerText = `${val} GDP Growth`;

      // Position tooltip matching nodes SVG coordinates
      const chartWrapper = node.closest('.svg-wrapper');
      const rect = chartWrapper.getBoundingClientRect();
      
      // Calculate relative percentage position
      const posX = (x / 500) * rect.width;
      const posY = (y / 250) * rect.height;

      tooltip.style.left = `${posX - 70}px`;
      tooltip.style.top = `${posY - 60}px`;
      tooltip.style.opacity = '1';
    });
  });
}

// ==========================================
// Interactive Sector Cards Details Selector
// ==========================================
function initSectorCards() {
  const cards = document.querySelectorAll('.sector-card');
  
  cards.forEach(card => {
    card.addEventListener('click', () => {
      cards.forEach(c => c.classList.remove('active-sector-card'));
      card.classList.add('active-sector-card');

      const sectorKey = card.getAttribute('data-sector');
      const data = sectorData[sectorKey];

      if (data) {
        // Apply fade transition
        const pane = document.getElementById('sector-details-pane');
        pane.style.opacity = '0.3';
        pane.style.transform = 'translateY(5px)';

        setTimeout(() => {
          document.getElementById('detail-sector-name').innerText = data.name;
          document.getElementById('detail-sector-growth').innerText = data.growth;
          document.getElementById('detail-sector-desc').innerText = data.desc;
          
          const dot = pane.querySelector('.sector-detail-dot');
          dot.style.backgroundColor = data.color;

          pane.style.opacity = '1';
          pane.style.transform = 'translateY(0)';
        }, 200);
      }
    });
  });
}

// ==========================================
// Auto-Play Presentation Slides System
// ==========================================
function initAutoplay() {
  const autoplayBtn = document.getElementById('btn-autoplay');
  const circle = document.querySelector('.progress-ring-circle');
  
  // Set stroke attributes of progress ring circle
  circle.style.strokeDasharray = `${progressRingOffset} ${progressRingOffset}`;
  circle.style.strokeDashoffset = progressRingOffset;

  autoplayBtn.addEventListener('click', () => {
    isAutoplayActive = !isAutoplayActive;

    if (isAutoplayActive) {
      autoplayBtn.classList.add('active-autoplay');
      autoplayBtn.innerHTML = `<span class="play-icon">⏸</span> Pause Auto-Play`;
      startAutoplayLoop();
    } else {
      autoplayBtn.classList.remove('active-autoplay');
      autoplayBtn.innerHTML = `<span class="play-icon">▶</span> Auto-Play Presentation`;
      stopAutoplayLoop();
    }
  });
}

function startAutoplayLoop() {
  const circle = document.querySelector('.progress-ring-circle');
  let startTime = Date.now();

  // Reset offset
  circle.style.strokeDashoffset = progressRingOffset;

  // Frame based progress ring update (runs at 60fps)
  autoplayInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / slideDuration, 1);
    
    // Decrement dashoffset from max to 0
    circle.style.strokeDashoffset = progressRingOffset - (progress * progressRingOffset);
    
    if (progress >= 1) {
      nextSlide();
      startTime = Date.now(); // Reset time for next slide
    }
  }, 30);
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
// Initialization Core
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Navigation mapping
  const tabs = document.querySelectorAll('.nav-tab, .nav-slide');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      // Calculate matching slide index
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

  // Run start animations on page load
  triggerSlideAnimations('overview');
});
