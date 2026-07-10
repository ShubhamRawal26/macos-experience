// ==========================================
// Virtual File System State
// ==========================================
let currentFolder = 'desktop';

const virtualFS = {
  'desktop': [
    { name: 'Macintosh HD', type: 'folder', target: 'mac-hd' },
    { name: 'Notes.txt', type: 'file', content: "Welcome to macOS TextEdit notes!\n\nYou can edit this note in TextEdit or write new ones and save them here.\n\nEnjoy the interface experience!" },
    { name: 'Welcome.txt', type: 'file', content: "Hello! This website is an interactive desktop experience representing macOS Sequoia.\n\nBuilt by Antigravity using Vanilla HTML, CSS, and JS." }
  ],
  'documents': [
    { name: 'Resume.txt', type: 'file', content: "John Doe\nSoftware Engineer\n\nExperience:\n- Antigravity AI Assistant: Built a state-of-the-art macOS experience web application entirely from scratch." },
    { name: 'Ideas.txt', type: 'file', content: "Project ideas:\n1. SVG illustration editor.\n2. Canvas-based sound wave visualizer." }
  ],
  'downloads': [
    { name: 'read_me_first.txt', type: 'file', content: "Quick check list:\n- Double click on a text file to open in TextEdit.\n- Type commands in Terminal (try 'neofetch').\n- Change the wallpaper in System Settings." }
  ],
  'mac-hd': [
    { name: 'Applications', type: 'folder', target: 'desktop' },
    { name: 'Users', type: 'folder', target: 'desktop' },
    { name: 'System', type: 'folder', target: 'desktop' }
  ]
};

// ==========================================
// Window Focus & Drag & Resize Engine
// ==========================================
let highestZIndex = 100;
let activeWindow = null;

// Track restore states for Maximized Windows
const windowRestoreStates = {};

function initWindowSystem() {
  const windows = document.querySelectorAll('.window');
  const shortcuts = document.querySelectorAll('.desktop-shortcut');
  const dockItems = document.querySelectorAll('.dock-item');

  // Bring clicked window to front
  windows.forEach(win => {
    win.addEventListener('mousedown', () => {
      focusWindow(win);
    });

    // Make headers draggable
    const header = win.querySelector('.window-header');
    if (header) {
      makeDraggable(win, header);
    }

    // Setup window controls
    const closeBtn = win.querySelector('.win-btn.close');
    const minBtn = win.querySelector('.win-btn.minimize');
    const maxBtn = win.querySelector('.win-btn.maximize');

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeWindow(win.id);
      });
    }

    if (minBtn) {
      minBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        minimizeWindow(win.id);
      });
    }

    if (maxBtn) {
      maxBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMaximizeWindow(win);
      });
    }

    // Setup resizing
    setupResizing(win);
  });

  // Desktop shortcuts click mapping
  shortcuts.forEach(shortcut => {
    shortcut.addEventListener('dblclick', () => {
      const appName = shortcut.getAttribute('data-app');
      openApp(appName);
    });
  });

  // Dock items click mapping
  dockItems.forEach(item => {
    item.addEventListener('click', () => {
      const appName = item.getAttribute('data-app');
      if (appName) {
        toggleApp(appName);
      }
    });
  });
}

function focusWindow(win) {
  if (activeWindow === win) return;
  
  // Remove active styling from previous active window
  if (activeWindow) {
    activeWindow.classList.remove('active-window');
  }

  highestZIndex++;
  win.style.zIndex = highestZIndex;
  win.classList.add('active-window');
  activeWindow = win;

  // Update top Menu Bar app title
  const appNameMap = {
    'window-finder': 'Finder',
    'window-safari': 'Safari',
    'window-terminal': 'Terminal',
    'window-calculator': 'Calculator',
    'window-textedit': 'TextEdit',
    'window-settings': 'System Settings'
  };
  const title = appNameMap[win.id] || 'Finder';
  document.getElementById('menu-app-name').innerText = title;
}

function openApp(appName) {
  const win = document.getElementById(`window-${appName}`);
  if (win) {
    win.classList.remove('hidden');
    focusWindow(win);
    updateDockIndicator(appName, true);
  }
}

function toggleApp(appName) {
  const win = document.getElementById(`window-${appName}`);
  if (win) {
    if (win.classList.contains('hidden')) {
      openApp(appName);
    } else if (activeWindow === win) {
      minimizeWindow(`window-${appName}`);
    } else {
      focusWindow(win);
    }
  }
}

function closeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (win) {
    win.classList.add('hidden');
    const appName = windowId.replace('window-', '');
    updateDockIndicator(appName, false);
    
    // Set next window in focus if available
    const openWindows = Array.from(document.querySelectorAll('.window:not(.hidden)'))
      .sort((a, b) => parseInt(a.style.zIndex || 0) - parseInt(b.style.zIndex || 0));
    
    if (openWindows.length > 0) {
      focusWindow(openWindows[openWindows.length - 1]);
    } else {
      activeWindow = null;
      document.getElementById('menu-app-name').innerText = 'Finder';
    }
  }
}

function minimizeWindow(windowId) {
  const win = document.getElementById(windowId);
  if (win) {
    win.classList.add('hidden');
    // For visual effects, we can just hide it and keep the dock indicator active
    // This allows clicking the dock item to open/restore it.
    const appName = windowId.replace('window-', '');
    updateDockIndicator(appName, true);
  }
}

function toggleMaximizeWindow(win) {
  const isMaximized = win.classList.contains('maximized');
  
  if (!isMaximized) {
    // Save current restore state
    windowRestoreStates[win.id] = {
      top: win.style.top,
      left: win.style.left,
      width: win.style.width,
      height: win.style.height
    };

    // Apply fullscreen positioning (keeping space for the Menu Bar)
    win.style.top = '25px';
    win.style.left = '0px';
    win.style.width = '100vw';
    win.style.height = 'calc(100vh - 25px - 68px)';
    win.classList.add('maximized');
  } else {
    // Restore size
    const state = windowRestoreStates[win.id];
    if (state) {
      win.style.top = state.top;
      win.style.left = state.left;
      win.style.width = state.width;
      win.style.height = state.height;
    }
    win.classList.remove('maximized');
  }
}

function updateDockIndicator(appName, isActive) {
  const dockItem = document.getElementById(`dock-${appName}`);
  if (dockItem) {
    const indicator = dockItem.querySelector('.dock-indicator');
    if (indicator) {
      if (isActive) {
        indicator.classList.add('active-indicator');
      } else {
        indicator.classList.remove('active-indicator');
      }
    }
  }
}

// Draggable window implementation
function makeDraggable(win, header) {
  let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

  header.addEventListener('mousedown', dragMouseDown);

  function dragMouseDown(e) {
    // Only drag with left click
    if (e.button !== 0) return;
    
    // Ignore click if it is on close/minimize/maximize buttons
    if (e.target.closest('.window-controls')) return;

    e.preventDefault();
    focusWindow(win);

    pos3 = e.clientX;
    pos4 = e.clientY;

    document.addEventListener('mouseup', closeDragElement);
    document.addEventListener('mousemove', elementDrag);
  }

  function elementDrag(e) {
    if (win.classList.contains('maximized')) return; // Prevent drag if maximized

    e.preventDefault();
    pos1 = pos3 - e.clientX;
    pos2 = pos4 - e.clientY;
    pos3 = e.clientX;
    pos4 = e.clientY;

    // Calculate new position
    let newTop = win.offsetTop - pos2;
    let newLeft = win.offsetLeft - pos1;

    // Boundary constraints (prevent window header going fully off screen)
    if (newTop < 25) newTop = 25; // Stop at top menu bar
    if (newTop > window.innerHeight - 100) newTop = window.innerHeight - 100;
    
    win.style.top = newTop + "px";
    win.style.left = newLeft + "px";
  }

  function closeDragElement() {
    document.removeEventListener('mouseup', closeDragElement);
    document.removeEventListener('mousemove', elementDrag);
  }
}

// Resizable window implementation
function setupResizing(win) {
  const handles = win.querySelectorAll('.resize-handle');
  
  handles.forEach(handle => {
    handle.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const startWidth = parseFloat(getComputedStyle(win, null).getPropertyValue('width'));
      const startHeight = parseFloat(getComputedStyle(win, null).getPropertyValue('height'));
      const startX = e.clientX;
      const startY = e.clientY;
      const startLeft = win.offsetLeft;
      const startTop = win.offsetTop;
      
      const direction = handle.className.replace('resize-handle ', '');
      
      function doDrag(e) {
        if (win.classList.contains('maximized')) return;

        let width = startWidth;
        let height = startHeight;
        let left = startLeft;
        let top = startTop;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        // East / West
        if (direction.includes('e')) {
          width = startWidth + dx;
        } else if (direction.includes('w')) {
          width = startWidth - dx;
          left = startLeft + dx;
        }

        // South / North
        if (direction.includes('s')) {
          height = startHeight + dy;
        } else if (direction.includes('n')) {
          height = startHeight - dy;
          top = startTop + dy;
        }

        // Minimum sizes constraints
        const minW = 240;
        const minH = 150;

        if (width >= minW) {
          win.style.width = width + 'px';
          win.style.left = left + 'px';
        }
        if (height >= minH && top >= 25) {
          win.style.height = height + 'px';
          win.style.top = top + 'px';
        }
      }

      function stopDrag() {
        document.removeEventListener('mousemove', doDrag);
        document.removeEventListener('mouseup', stopDrag);
      }

      document.addEventListener('mousemove', doDrag);
      document.addEventListener('mouseup', stopDrag);
    });
  });
}

// ==========================================
// Clock & Date System
// ==========================================
function startClock() {
  const clockEl = document.getElementById('menu-clock');
  
  function updateTime() {
    const now = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const day = days[now.getDay()];
    const month = months[now.getMonth()];
    const date = now.getDate();
    
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    clockEl.innerText = `${day} ${month} ${date}   ${hours}:${minutes} ${ampm}`;
  }
  
  updateTime();
  setInterval(updateTime, 1000);
}

// ==========================================
// Dock Zoom (Magnification) Effect
// ==========================================
function initDockMagnification() {
  const dock = document.getElementById('dock');
  const dockItems = document.querySelectorAll('.dock-item');
  const toggle = document.getElementById('dock-magnification-toggle');

  dock.addEventListener('mousemove', (e) => {
    if (!toggle.checked) {
      resetDockItems();
      return;
    }

    const mouseX = e.clientX;
    
    dockItems.forEach(item => {
      const rect = item.getBoundingClientRect();
      const itemCenterX = rect.left + rect.width / 2;
      const distance = Math.abs(mouseX - itemCenterX);
      
      // Interpolate zoom factor based on distance from cursor
      // Max zoom is 1.35x within 80px range
      const maxDistance = 120;
      let scale = 1;
      
      if (distance < maxDistance) {
        const factor = (maxDistance - distance) / maxDistance; // 0 to 1
        scale = 1 + factor * 0.35; // scales up to 1.35
      }
      
      item.style.width = `${50 * scale}px`;
      item.style.height = `${50 * scale}px`;
    });
  });

  dock.addEventListener('mouseleave', () => {
    resetDockItems();
  });

  function resetDockItems() {
    dockItems.forEach(item => {
      item.style.width = '50px';
      item.style.height = '50px';
    });
  }
}

// ==========================================
// Control Center UI Logic
// ==========================================
function initControlCenter() {
  const btn = document.getElementById('control-center-toggle');
  const panel = document.getElementById('control-center-panel');
  const wifiBtn = document.getElementById('cc-wifi-btn');
  const bluetoothBtn = document.getElementById('cc-bluetooth-btn');
  const themeToggle = document.getElementById('cc-theme-toggle');
  const brightnessSlider = document.getElementById('brightness-slider');
  const volumeSlider = document.getElementById('volume-slider');
  const musicPlayBtn = document.getElementById('music-play-btn');

  // Toggle Control Center Open/Close
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('hidden-panel');
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
      panel.classList.add('hidden-panel');
    }
  });

  // Wi-Fi Button Toggle
  wifiBtn.addEventListener('click', () => {
    const icon = wifiBtn.querySelector('.cc-icon');
    const desc = wifiBtn.querySelector('.cc-desc');
    icon.classList.toggle('active');
    
    if (icon.classList.contains('active')) {
      desc.innerText = 'HomeNetwork';
      document.getElementById('menu-wifi').style.opacity = '1';
    } else {
      desc.innerText = 'Off';
      document.getElementById('menu-wifi').style.opacity = '0.4';
    }
  });

  // Bluetooth Button Toggle
  bluetoothBtn.addEventListener('click', () => {
    const icon = bluetoothBtn.querySelector('.cc-icon');
    const desc = bluetoothBtn.querySelector('.cc-desc');
    icon.classList.toggle('active');
    desc.innerText = icon.classList.contains('active') ? 'On' : 'Off';
  });

  // Dark/Light Theme Switching
  themeToggle.addEventListener('click', () => {
    toggleTheme();
  });

  // Brightness Control (updates body background brightness filter)
  brightnessSlider.addEventListener('input', () => {
    const val = brightnessSlider.value;
    document.getElementById('desktop-area').style.filter = `brightness(${val}%)`;
  });

  // Volume Control
  volumeSlider.addEventListener('input', () => {
    // Simply print console/visual feedback
    console.log(`Volume changed to ${volumeSlider.value}%`);
  });

  // Music Play button toggle
  let isPlaying = false;
  musicPlayBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    musicPlayBtn.innerHTML = isPlaying 
      ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`
      : `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
  });
}

function toggleTheme() {
  const isLight = document.body.classList.contains('light-mode');
  
  if (isLight) {
    document.body.classList.remove('light-mode');
    document.body.classList.add('dark-mode');
    document.getElementById('theme-light-select').classList.remove('active');
    document.getElementById('theme-dark-select').classList.add('active');
  } else {
    document.body.classList.remove('dark-mode');
    document.body.classList.add('light-mode');
    document.getElementById('theme-dark-select').classList.remove('active');
    document.getElementById('theme-light-select').classList.add('active');
  }
}

// ==========================================
// Finder App Interactivity
// ==========================================
function initFinder() {
  const sidebarItems = document.querySelectorAll('.finder-sidebar .sidebar-item');
  const pathLabel = document.querySelector('.finder-toolbar .current-path');

  sidebarItems.forEach(item => {
    item.addEventListener('click', () => {
      sidebarItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      const folderKey = item.getAttribute('data-folder');
      currentFolder = folderKey;
      pathLabel.innerText = item.innerText.replace(/[^\w\s]/g, '').trim();
      renderFinderFiles(folderKey);
    });
  });

  // Render desktop files on startup
  renderFinderFiles('desktop');
}

function renderFinderFiles(folderKey) {
  const grid = document.getElementById('finder-file-grid');
  grid.innerHTML = '';

  const files = virtualFS[folderKey] || [];

  if (files.length === 0) {
    grid.innerHTML = `<div class="empty-folder-msg" style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); font-size: 13px; padding-top: 40px;">This folder is empty</div>`;
    return;
  }

  files.forEach(file => {
    const item = document.createElement('div');
    item.className = 'file-item';
    
    let icon = '📄';
    if (file.type === 'folder') icon = '📁';

    item.innerHTML = `
      <div class="file-icon">${icon}</div>
      <div class="file-name">${file.name}</div>
    `;

    item.addEventListener('dblclick', () => {
      if (file.type === 'folder') {
        // Navigate inside folder
        currentFolder = file.target || 'desktop';
        document.querySelector('.finder-toolbar .current-path').innerText = file.name;
        renderFinderFiles(currentFolder);
      } else if (file.type === 'file') {
        // Open file in TextEdit
        openTextEditWithFile(file.name, file.content);
      }
    });

    grid.appendChild(item);
  });
}

// ==========================================
// Safari App Interactivity
// ==========================================
function initSafari() {
  const searchInput = document.getElementById('safari-url');
  const viewport = document.getElementById('safari-content');
  const backBtn = document.getElementById('safari-back');
  const forwardBtn = document.getElementById('safari-forward');
  const searchHomeInput = document.getElementById('safari-home-search');
  
  // Shortcut clicks
  const shortcuts = document.querySelectorAll('.safari-shortcut-item');
  shortcuts.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const url = item.getAttribute('data-url');
      loadSafariMockPage(url);
    });
  });

  // Home search bar action
  if (searchHomeInput) {
    searchHomeInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = searchHomeInput.value.trim();
        if (query) {
          loadSafariMockPage(`https://google.com/search?q=${encodeURIComponent(query)}`);
        }
      }
    });
  }

  // Address bar input action
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      let url = searchInput.value.trim();
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      loadSafariMockPage(url);
    }
  });

  backBtn.addEventListener('click', () => {
    // Simple mock back
    loadSafariHomepage();
  });
}

function loadSafariHomepage() {
  const searchInput = document.getElementById('safari-url');
  const viewport = document.getElementById('safari-content');
  
  searchInput.value = 'https://safari-welcome.html';
  viewport.innerHTML = `
    <div class="safari-homepage">
      <div class="safari-hero">
        <h1>Safari</h1>
        <p>Explore the web beautifully</p>
      </div>
      <div class="safari-shortcuts">
        <a href="#" class="safari-shortcut-item" data-url="https://google.com">
          <div class="shortcut-logo google-logo">G</div>
          <span>Google</span>
        </a>
        <a href="#" class="safari-shortcut-item" data-url="https://github.com">
          <div class="shortcut-logo github-logo">Git</div>
          <span>GitHub</span>
        </a>
        <a href="#" class="safari-shortcut-item" data-url="https://wikipedia.org">
          <div class="shortcut-logo wiki-logo">W</div>
          <span>Wikipedia</span>
        </a>
        <a href="#" class="safari-shortcut-item" data-url="https://apple.com">
          <div class="shortcut-logo apple-logo"></div>
          <span>Apple</span>
        </a>
      </div>
      <div class="safari-search-box">
        <input type="text" id="safari-home-search" placeholder="Search or enter website name">
      </div>
    </div>
  `;

  // Re-bind listener since DOM recreated
  const newHomeSearch = document.getElementById('safari-home-search');
  newHomeSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const query = newHomeSearch.value.trim();
      if (query) {
        loadSafariMockPage(`https://google.com/search?q=${encodeURIComponent(query)}`);
      }
    }
  });

  // Re-bind shortcut items
  const shortcuts = viewport.querySelectorAll('.safari-shortcut-item');
  shortcuts.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const url = item.getAttribute('data-url');
      loadSafariMockPage(url);
    });
  });
}

function loadSafariMockPage(url) {
  const searchInput = document.getElementById('safari-url');
  const viewport = document.getElementById('safari-content');
  
  searchInput.value = url;
  
  // Render high quality HTML mockup based on the loaded site
  let contentHTML = '';
  
  if (url.includes('google.com/search')) {
    const urlObj = new URL(url);
    const query = urlObj.searchParams.get('q') || 'macOS Sequoia';
    contentHTML = `
      <div class="safari-rendered-web">
        <div style="display:flex; align-items:center; gap: 20px; border-bottom: 1px solid %23ddd; padding-bottom:12px;">
          <h2 style="color:%234285f4; margin:0;">G<span style="color:%23ea4335">o</span><span style="color:%23fbbc05">o</span><span style="color:%234285f4">g</span><span style="color:%2334a853">l</span><span style="color:%23ea4335">e</span></h2>
          <span style="font-weight:bold; font-size:14px; border: 1px solid %23ccc; padding:6px 12px; border-radius:20px;">${query}</span>
        </div>
        <div style="margin-top:20px; max-width:600px;">
          <span style="color:%2386868b; font-size:12px;">About 1,840,000 results (0.34 seconds)</span>
          
          <div style="margin-top:20px;">
            <a href="#" style="color:%231a0dab; text-decoration:none; font-size:18px; font-weight:500;">macOS Sequoia Experience - Draggable Windows</a>
            <div style="color:%23006621; font-size:12px; margin-top:2px;">https://antigravity.macos-experience.net</div>
            <p style="font-size:13px; color:%234d5156; margin-top:4px;">Experience a gorgeous macOS clone in your browser! Featuring glassmorphism desktop widgets, draggable/resizable windows, active dock magnification, and virtual note saving.</p>
          </div>

          <div style="margin-top:20px;">
            <a href="#" style="color:%231a0dab; text-decoration:none; font-size:18px; font-weight:500;">Google DeepMind - Advanced Agentic Coding</a>
            <div style="color:%23006621; font-size:12px; margin-top:2px;">https://deepmind.google/technologies/antigravity</div>
            <p style="font-size:13px; color:%234d5156; margin-top:4px;">Read about Antigravity, the revolutionary AI pair-programming agent capable of designing, building, and refining complex web applications seamlessly.</p>
          </div>
        </div>
      </div>
    `;
  } else if (url.includes('apple.com')) {
    contentHTML = `
      <div class="safari-rendered-web" style="background:%23000000; color:%23ffffff; text-align:center; min-height:100%; display:flex; flex-direction:column; justify-content:center;">
        <h1 style="font-size:42px; font-weight:700;">MacBook Pro</h1>
        <p style="font-size:18px; color:%2386868b; margin-top:10px;">Mind-blowing. Head-turning.</p>
        <div style="margin-top:30px;">
          <button style="background:%230071e3; color:%23fff; border:none; padding:8px 16px; border-radius:20px; font-weight:500; font-size:14px; cursor:pointer;">Learn more &gt;</button>
        </div>
        <div style="margin-top:40px;">
          <span style="font-size:160px; line-height:1; font-weight:100;">💻</span>
        </div>
      </div>
    `;
  } else if (url.includes('github.com')) {
    contentHTML = `
      <div class="safari-rendered-web" style="background:%230d1117; color:%23c9d1d9; min-height:100%;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid %2321262d; padding-bottom:12px;">
          <h2>GitHub Mock</h2>
          <button style="background:%23238636; color:%23fff; border:none; padding:6px 12px; border-radius:6px; font-weight:600; cursor:pointer;">Sign Up</button>
        </div>
        <div style="margin-top:30px; text-align:center;">
          <h1 style="color:%23fff; font-size:32px; font-weight:700;">Let's build from here.</h1>
          <p style="color:%238b949e; margin-top:10px;">The world's leading AI-powered developer platform.</p>
        </div>
      </div>
    `;
  } else if (url.includes('wikipedia.org')) {
    contentHTML = `
      <div class="safari-rendered-web" style="background:%23f8f9fa; color:%23202122; min-height:100%;">
        <h2>Wikipedia</h2>
        <h1 style="border-bottom:1px solid %23a2a9b1; padding-bottom:4px; font-size:28px;">macOS Sequoia</h1>
        <p style="margin-top:12px; font-size:14px; line-height:1.6;"><b>macOS Sequoia</b> (version 15) is the upcoming major release of macOS, Apple's operating system for Macintosh computers. It is the successor to macOS Sonoma and was announced at WWDC 2024 on June 10, 2024. It is named after Sequoia National Park located in California's Sierra Nevada region.</p>
        <p style="margin-top:12px; font-size:14px; line-height:1.6;">Key features include iPhone Mirroring, a new dedicated Passwords app, updates to Safari, window tiling capabilities similar to Microsoft Windows, and the integration of Apple Intelligence, a suite of deep learning tools.</p>
      </div>
    `;
  } else {
    // Generic fallback mock page
    contentHTML = `
      <div class="safari-rendered-web">
        <h2>Mock Web Browser Viewport</h2>
        <p style="color:%2386868b;">URL: ${url}</p>
        <hr style="margin: 16px 0; border:none; border-bottom:0.5px solid %23ddd;">
        <div style="padding: 20px; background: %23fff; border-radius: 8px; border:1px solid %23ddd; text-align:center;">
          <p style="font-size:14px; color:%23333;">This is a demonstration browser viewport designed to safely display mock interfaces for major web portals within our sandbox environment.</p>
          <button id="safari-go-home" style="margin-top:16px; background:%23007aff; color:%23fff; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">Return to Homepage</button>
        </div>
      </div>
    `;
  }
  
  // Replace HTML entity encodings that might occur
  viewport.innerHTML = decodeURIComponent(contentHTML);

  const goHomeBtn = document.getElementById('safari-go-home');
  if (goHomeBtn) {
    goHomeBtn.addEventListener('click', () => {
      loadSafariHomepage();
    });
  }
}

// ==========================================
// Terminal App Interactivity
// ==========================================
function initTerminal() {
  const terminalInput = document.getElementById('terminal-input');
  const terminalOutput = document.getElementById('terminal-output');

  terminalInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const commandLine = terminalInput.value;
      terminalInput.value = '';
      executeTerminalCommand(commandLine);
    }
  });

  // Click on terminal body focuses input
  document.querySelector('.terminal-body').addEventListener('click', () => {
    terminalInput.focus();
  });
}

function executeTerminalCommand(cmdLine) {
  const output = document.getElementById('terminal-output');
  const trimCmd = cmdLine.trim();
  
  // Append user prompt first
  const userPromptLine = document.createElement('div');
  userPromptLine.innerHTML = `<span class="terminal-prompt">macbook-pro:~ user$</span> <span>${cmdLine}</span>`;
  output.appendChild(userPromptLine);

  if (trimCmd === '') {
    scrollToBottom(output);
    return;
  }

  const tokens = trimCmd.split(' ');
  const command = tokens[0].toLowerCase();
  const args = tokens.slice(1);

  const commandResult = document.createElement('div');
  commandResult.style.marginTop = '4px';
  commandResult.style.marginBottom = '12px';

  switch (command) {
    case 'help':
      commandResult.innerHTML = `
Available commands:
  help             Display this command manual
  ls               List directory files and folders
  cat &lt;file&gt;       Print contents of a specific text file
  clear            Clear the screen console
  neofetch         Display macOS system parameters
  date             Print current systems date and time
  whoami           Reveal active user account
  theme toggle     Switch desktop theme (dark/light)`;
      break;

    case 'ls':
      const files = virtualFS[currentFolder] || [];
      if (files.length === 0) {
        commandResult.innerText = '(empty)';
      } else {
        const fileStrings = files.map(f => {
          if (f.type === 'folder') return `<span style="color:%230a84ff; font-weight:bold;">${f.name}/</span>`;
          return f.name;
        });
        commandResult.innerHTML = fileStrings.join('    ');
      }
      break;

    case 'cat':
      if (args.length === 0) {
        commandResult.innerText = 'Usage: cat <filename>';
      } else {
        const targetFilename = args.join(' ');
        const folderFiles = virtualFS[currentFolder] || [];
        const targetFile = folderFiles.find(f => f.name.toLowerCase() === targetFilename.toLowerCase());
        
        if (targetFile) {
          if (targetFile.type === 'folder') {
            commandResult.innerText = `cat: ${targetFile.name}: Is a directory`;
          } else {
            commandResult.innerText = targetFile.content;
          }
        } else {
          commandResult.innerText = `cat: ${targetFilename}: No such file or directory`;
        }
      }
      break;

    case 'clear':
      output.innerHTML = '';
      scrollToBottom(output);
      return;

    case 'neofetch':
      commandResult.innerHTML = `
<div class="neofetch-container">
  <div class="neofetch-logo">
    <span>               ,x88888x,        </span><br>
    <span>            ,88888888888x,     </span><br>
    <span>          ,888888888888888,    </span><br>
    <span>         d88888888888888888b   </span><br>
    <span>         8888888888888888888   </span><br>
    <span>         Y88888888888888888P   </span><br>
    <span>          *888888888888888*    </span><br>
    <span>            *88888888888*      </span><br>
    <span>               *xxxxxxx*       </span>
  </div>
  <div class="neofetch-info">
    <span style="color:%230a84ff; font-weight:bold;">guest-user@macbook-pro</span><br>
    <span>---------------------</span><br>
    <span>OS: macOS Sequoia 15.0</span><br>
    <span>Host: MacBook Pro 16" (2026)</span><br>
    <span>Kernel: Darwin 24.0.0</span><br>
    <span>Shell: bash 5.2.26</span><br>
    <span>Resolution: ${window.innerWidth}x${window.innerHeight}</span><br>
    <span>DE: Aqua</span><br>
    <span>WM: Quartz Compositor</span><br>
    <span>Terminal: Antigravity-Term</span><br>
    <span>Processor: Apple M3 Max</span><br>
    <span>Memory: 32 GB RAM</span>
  </div>
</div>`;
      break;

    case 'date':
      commandResult.innerText = new Date().toString();
      break;

    case 'whoami':
      commandResult.innerText = 'guest-user';
      break;

    case 'theme':
      if (args[0] === 'toggle') {
        toggleTheme();
        commandResult.innerText = 'Toggled theme successfully.';
      } else {
        commandResult.innerText = "Usage: theme toggle";
      }
      break;

    default:
      commandResult.innerText = `-bash: ${command}: command not found. Type 'help' to see options.`;
      break;
  }

  output.appendChild(commandResult);
  scrollToBottom(output);
}

function scrollToBottom(el) {
  el.scrollTop = el.scrollHeight;
}

// ==========================================
// Calculator App Interactivity
// ==========================================
function initCalculator() {
  const calcScreen = document.getElementById('calc-screen');
  const calcKeys = document.querySelectorAll('.calc-key');
  
  let currentVal = '0';
  let prevVal = null;
  let currentOp = null;
  let nextReady = false; // flag if screen should clear on next number input

  calcKeys.forEach(key => {
    key.addEventListener('click', () => {
      const val = key.getAttribute('data-val');
      
      // If number
      if (!isNaN(val) || val === '.') {
        handleNumber(val);
      } else {
        handleAction(val);
      }
    });
  });

  function handleNumber(num) {
    if (currentVal === '0' && num !== '.') {
      currentVal = num;
    } else if (nextReady) {
      currentVal = num;
      nextReady = false;
    } else {
      // Prevent multiple decimals
      if (num === '.' && currentVal.includes('.')) return;
      currentVal += num;
    }
    updateDisplay();
  }

  function handleAction(action) {
    switch (action) {
      case 'C':
        currentVal = '0';
        prevVal = null;
        currentOp = null;
        nextReady = false;
        break;

      case '+/-':
        currentVal = (parseFloat(currentVal) * -1).toString();
        break;

      case '%':
        currentVal = (parseFloat(currentVal) / 100).toString();
        break;

      case '/':
      case '*':
      case '-':
      case '+':
        prevVal = parseFloat(currentVal);
        currentOp = action;
        nextReady = true;
        break;

      case '=':
        if (currentOp && prevVal !== null) {
          const val1 = prevVal;
          const val2 = parseFloat(currentVal);
          let result = 0;

          switch (currentOp) {
            case '+': result = val1 + val2; break;
            case '-': result = val1 - val2; break;
            case '*': result = val1 * val2; break;
            case '/': result = val2 !== 0 ? val1 / val2 : 'Error'; break;
          }
          currentVal = result.toString();
          currentOp = null;
          prevVal = null;
          nextReady = true;
        }
        break;
    }
    updateDisplay();
  }

  function updateDisplay() {
    calcScreen.innerText = currentVal;
  }
}

// ==========================================
// TextEdit App Interactivity
// ==========================================
function openTextEditWithFile(filename, content) {
  openApp('textedit');
  document.getElementById('textedit-filename').value = filename;
  document.getElementById('textedit-title').innerText = filename;
  document.getElementById('textedit-area').value = content;
}

function initTextEdit() {
  const saveBtn = document.getElementById('textedit-save');
  const filenameInput = document.getElementById('textedit-filename');
  const textArea = document.getElementById('textedit-area');
  const titleEl = document.getElementById('textedit-title');

  saveBtn.addEventListener('click', () => {
    const filename = filenameInput.value.trim() || 'Untitled.txt';
    const content = textArea.value;
    
    titleEl.innerText = filename;

    // Save or update in Virtual File System (Desktop folder)
    const desktopFiles = virtualFS.desktop;
    const existingFileIndex = desktopFiles.findIndex(f => f.name.toLowerCase() === filename.toLowerCase());
    
    if (existingFileIndex > -1) {
      desktopFiles[existingFileIndex].content = content;
    } else {
      desktopFiles.push({
        name: filename,
        type: 'file',
        content: content
      });
    }

    // Refresh Finder file view if open on desktop folder
    if (currentFolder === 'desktop') {
      renderFinderFiles('desktop');
    }

    // Visual notification in terminal style or custom alert
    alert(`File "${filename}" saved successfully to virtual Finder!`);
  });
}

// ==========================================
// System Settings App Interactivity
// ==========================================
function initSettings() {
  const sidebarItems = document.querySelectorAll('.settings-sidebar .settings-nav-item');
  const panes = document.querySelectorAll('.settings-pane');
  const wallpaperCards = document.querySelectorAll('.wallpaper-card');
  const dockSizeInput = document.getElementById('dock-size-input');
  
  // Theme picks in Settings
  const lightPick = document.getElementById('theme-light-select');
  const darkPick = document.getElementById('theme-dark-select');

  // Sidebar navigation toggling
  sidebarItems.forEach(item => {
    item.addEventListener('click', () => {
      sidebarItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const targetPaneId = `pane-${item.getAttribute('data-pane')}`;
      panes.forEach(pane => {
        if (pane.id === targetPaneId) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });
    });
  });

  // Wallpaper selection changing
  wallpaperCards.forEach(card => {
    card.addEventListener('click', () => {
      wallpaperCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      const wp = card.getAttribute('data-wp');
      changeWallpaper(wp);
    });
  });

  // Theme click listeners
  lightPick.addEventListener('click', () => {
    if (document.body.classList.contains('dark-mode')) {
      toggleTheme();
    }
  });

  darkPick.addEventListener('click', () => {
    if (document.body.classList.contains('light-mode')) {
      toggleTheme();
    }
  });

  // Dock size adjustment slider
  dockSizeInput.addEventListener('input', () => {
    const size = dockSizeInput.value;
    const dock = document.getElementById('dock');
    const items = document.querySelectorAll('.dock-item');

    dock.style.height = `${parseInt(size) + 18}px`;
    items.forEach(item => {
      item.style.width = `${size}px`;
      item.style.height = `${size}px`;
    });
  });
}

function changeWallpaper(wpClass) {
  document.body.className = document.body.className.replace(/\bwp-\S+/g, '');
  
  if (wpClass === 'wp-default') {
    document.body.classList.add('wp-default-bg');
  } else if (wpClass === 'wp-monterey') {
    document.body.classList.add('wp-monterey-bg');
  } else if (wpClass === 'wp-aurora') {
    document.body.classList.add('wp-aurora-bg');
  } else if (wpClass === 'wp-dark-abyss') {
    document.body.classList.add('wp-dark-abyss-bg');
  }
}

// ==========================================
// Menu Bar Actions
// ==========================================
function initMenuBarDropdowns() {
  const actions = document.querySelectorAll('.menu-action');
  
  actions.forEach(act => {
    act.addEventListener('click', (e) => {
      e.preventDefault();
      const action = act.getAttribute('data-action');
      
      switch (action) {
        case 'about':
          openApp('settings');
          // Navigate to "about-sys" pane in settings
          const aboutNavItem = document.querySelector('.settings-nav-item[data-pane="about-sys"]');
          if (aboutNavItem) aboutNavItem.click();
          break;

        case 'settings':
          openApp('settings');
          break;

        case 'restart':
          if (confirm('Are you sure you want to restart the virtual experience?')) {
            window.location.reload();
          }
          break;

        case 'shutdown':
          if (confirm('Shut down the virtual macOS simulation?')) {
            document.getElementById('desktop-container').style.display = 'none';
            document.body.style.background = '#000000';
            document.body.innerHTML = `<div style="color: #fff; font-family: sans-serif; display: flex; align-items:center; justify-content: center; height:100vh; font-size: 20px;">System Shut Down. Refresh page to restart.</div>`;
          }
          break;

        case 'new-file':
          openApp('textedit');
          break;

        case 'close-window':
          if (activeWindow) {
            closeWindow(activeWindow.id);
          }
          break;
      }
    });
  });
}

// ==========================================
// Initialization Core
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  // Set default body wallpaper
  document.body.classList.add('wp-default-bg');
  document.querySelector('.wallpaper-card.wp-default').classList.add('active');

  // Start processes
  startClock();
  initWindowSystem();
  initDockMagnification();
  initControlCenter();
  initMenuBarDropdowns();
  
  // App initializers
  initFinder();
  initSafari();
  initTerminal();
  initCalculator();
  initTextEdit();
  initSettings();

  // Open default apps for user to see
  setTimeout(() => {
    openApp('finder');
  }, 500);
});
