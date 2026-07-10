// ==========================================
// Product Configurator States & Pricing Data
// ==========================================

const productStates = {
  macbook: {
    color: 'space-black',
    colorName: 'Space Black',
    colorHex: '#2c2d30',
    chip: 'm3-pro',
    chipName: 'Apple M3 Pro Chip',
    memory: '18gb',
    memoryName: '18GB Unified Memory',
    basePrice: 1999,
    price: 1999
  },
  iphone: {
    color: 'desert',
    colorName: 'Desert Titanium',
    colorHex: '#e2d4c9',
    storage: '128gb',
    storageName: '128GB Storage',
    basePrice: 999,
    price: 999
  },
  ipad: {
    color: 'space-black',
    colorName: 'Space Black',
    colorHex: '#2a2b2e',
    size: '11-inch',
    sizeName: '11-inch Display',
    basePrice: 999,
    price: 999
  },
  watch: {
    color: 'satin-black',
    colorName: 'Satin Black Titanium',
    colorHex: '#252629',
    band: 'trail',
    bandName: 'Orange/Black Trail Loop',
    bandColor: '#f4633a',
    basePrice: 799,
    price: 799
  }
};

// ==========================================
// E-Commerce Shopping Cart State
// ==========================================
let cart = [];

function initCart() {
  const cartToggle = document.getElementById('cart-toggle');
  const cartClose = document.getElementById('cart-close-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const checkoutBtn = document.getElementById('checkout-action');
  const addToBagBtns = document.querySelectorAll('.add-to-bag-action');

  // Toggle drawer open
  cartToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    cartDrawer.classList.toggle('closed');
  });

  // Toggle drawer closed
  cartClose.addEventListener('click', () => {
    cartDrawer.classList.add('closed');
  });

  // Close cart when clicking outside
  document.addEventListener('click', (e) => {
    if (!cartDrawer.contains(e.target) && !cartToggle.contains(e.target) && !e.target.closest('#cart-toggle')) {
      cartDrawer.classList.add('closed');
    }
  });

  // Add to Bag action mapping
  addToBagBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.getAttribute('data-type');
      addItemToCart(type);
    });
  });

  // Checkout Pay trigger
  checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Your Bag is empty!');
      return;
    }
    alert('Thank you for your purchase! Simulated payment checkout complete.');
    cart = [];
    updateCartUI();
    cartDrawer.classList.add('closed');
  });
}

function addItemToCart(productType) {
  const state = productStates[productType];
  let itemName = '';
  let itemDesc = '';
  
  if (productType === 'macbook') {
    itemName = 'MacBook Pro 14"';
    itemDesc = `${state.colorName}, ${state.chipName}, ${state.memoryName}`;
  } else if (productType === 'iphone') {
    itemName = 'iPhone 16 Pro';
    itemDesc = `${state.colorName}, ${state.storageName}`;
  } else if (productType === 'ipad') {
    itemName = 'iPad Pro M4';
    itemDesc = `${state.colorName}, ${state.sizeName}`;
  } else if (productType === 'watch') {
    itemName = 'Apple Watch Ultra 2';
    itemDesc = `${state.colorName}, ${state.bandName}`;
  }

  const cartItem = {
    id: Date.now() + Math.random(),
    productType,
    name: itemName,
    desc: itemDesc,
    price: state.price,
    icon: productType === 'macbook' ? '💻' : productType === 'iphone' ? '📱' : productType === 'ipad' ? '平板' : '⌚'
  };

  // Convert ipad logo emoji to tablet icon
  if (productType === 'ipad') cartItem.icon = '📟';

  cart.push(cartItem);
  updateCartUI();

  // Highlight cart icon visually
  const cartIcon = document.getElementById('cart-toggle');
  cartIcon.style.transform = 'scale(1.2)';
  setTimeout(() => {
    cartIcon.style.transform = 'scale(1)';
  }, 300);

  // Auto open cart drawer to verify
  document.getElementById('cart-drawer').classList.remove('closed');
}

function removeItemFromCart(itemId) {
  cart = cart.filter(item => item.id !== itemId);
  updateCartUI();
}

function updateCartUI() {
  const countBadge = document.getElementById('cart-count');
  const itemsContainer = document.getElementById('cart-items-container');
  const subtotalEl = document.getElementById('cart-subtotal');

  countBadge.innerText = cart.length;
  itemsContainer.innerHTML = '';

  if (cart.length === 0) {
    itemsContainer.innerHTML = `<div class="empty-cart-message">Your Bag is empty.</div>`;
    subtotalEl.innerText = '$0.00';
    return;
  }

  let subtotal = 0;
  
  cart.forEach(item => {
    subtotal += item.price;
    
    const itemRow = document.createElement('div');
    itemRow.className = 'cart-item';
    itemRow.innerHTML = `
      <div class="cart-item-logo">${item.icon}</div>
      <div class="cart-item-info">
        <span class="cart-item-name">${item.name}</span>
        <span class="cart-item-desc">${item.desc}</span>
        <span class="cart-item-price">$${item.price.toLocaleString()}.00</span>
        <button class="cart-item-remove" data-id="${item.id}">Remove</button>
      </div>
    `;

    // Bind remove action
    itemRow.querySelector('.cart-item-remove').addEventListener('click', () => {
      removeItemFromCart(item.id);
    });

    itemsContainer.appendChild(itemRow);
  });

  subtotalEl.innerText = `$${subtotal.toLocaleString()}.00`;
}

// ==========================================
// Product Switching Navigation Tabs
// ==========================================
function initProductTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      tabs.forEach(t => t.classList.remove('active-tab'));
      tab.classList.add('active-tab');

      const product = tab.getAttribute('data-product');
      const targetPane = document.getElementById(`pane-${product}`);
      
      const panes = document.querySelectorAll('.product-showcase-pane');
      panes.forEach(pane => {
        pane.classList.remove('active-pane');
      });

      if (targetPane) {
        targetPane.classList.add('active-pane');
        // Update ambient glow main accent based on current product view
        updateAmbientBlobColors(product);
      }
    });
  });
}

function updateAmbientBlobColors(product) {
  const root = document.documentElement;
  if (product === 'macbook') {
    root.style.setProperty('--product-glow', '#a259ff');
  } else if (product === 'iphone') {
    root.style.setProperty('--product-glow', '#e2d4c9');
  } else if (product === 'ipad') {
    root.style.setProperty('--product-glow', '#00f2fe');
  } else if (product === 'watch') {
    root.style.setProperty('--product-glow', '#ff453a');
  }
}

// ==========================================
// Product Spec Configurators Logic
// ==========================================

// --- MACBOOK PRO CONFIG ---
function initMacbookConfig() {
  const colors = document.querySelectorAll('#macbook-colors .swatch');
  const chips = document.querySelectorAll('#macbook-chips .option-row');
  const memories = document.querySelectorAll('#macbook-memory .grid-option');
  
  colors.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colors.forEach(c => c.classList.remove('active-swatch'));
      swatch.classList.add('active-swatch');
      
      const val = swatch.getAttribute('data-color');
      const hex = swatch.getAttribute('data-hex');
      const name = swatch.getAttribute('title');

      productStates.macbook.color = val;
      productStates.macbook.colorName = name;
      productStates.macbook.colorHex = hex;

      // Update color text in layout
      const textLabel = swatch.closest('.config-card').previousElementSibling.querySelector('.color-info-text');
      textLabel.innerText = `Finish: ${name}`;

      // Update screen SVG wallpaper gradient stop colors based on finish selection
      const wpStop1 = document.querySelector('#mac-wp stop:nth-child(1)');
      const wpStop3 = document.querySelector('#mac-wp stop:nth-child(3)');
      if (val === 'silver') {
        wpStop1.setAttribute('stop-color', '#dedede');
        wpStop3.setAttribute('stop-color', '#8e8e93');
      } else {
        wpStop1.setAttribute('stop-color', '#ff377f');
        wpStop3.setAttribute('stop-color', '#007aff');
      }
    });
  });

  chips.forEach(row => {
    row.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active-option'));
      row.classList.add('active-option');

      const chip = row.getAttribute('data-chip');
      const name = row.querySelector('.option-name').innerText;
      
      productStates.macbook.chip = chip;
      productStates.macbook.chipName = name;

      recalculateMacbookPrice();
    });
  });

  memories.forEach(opt => {
    opt.addEventListener('click', () => {
      memories.forEach(m => m.classList.remove('active-option'));
      opt.classList.add('active-option');

      const size = opt.getAttribute('data-memory');
      productStates.macbook.memory = size;
      productStates.macbook.memoryName = `${size.toUpperCase()} Unified Memory`;

      recalculateMacbookPrice();
    });
  });
}

function recalculateMacbookPrice() {
  const state = productStates.macbook;
  const chipRow = document.querySelector('#macbook-chips .active-option');
  const memOpt = document.querySelector('#macbook-memory .active-option');

  const chipPrice = parseInt(chipRow.getAttribute('data-price') || 0);
  const memPrice = parseInt(memOpt.getAttribute('data-price') || 0);

  state.price = state.basePrice + chipPrice + memPrice;
  
  document.getElementById('macbook-price').innerText = `$${state.price.toLocaleString()}.00`;
}

// --- IPHONE 16 PRO CONFIG ---
function initIphoneConfig() {
  const colors = document.querySelectorAll('#iphone-colors .swatch');
  const storages = document.querySelectorAll('#iphone-storage .option-row');

  colors.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colors.forEach(c => c.classList.remove('active-swatch'));
      swatch.classList.add('active-swatch');

      const val = swatch.getAttribute('data-color');
      const name = swatch.getAttribute('title');
      const hex = swatch.getAttribute('data-hex');

      productStates.iphone.color = val;
      productStates.iphone.colorName = name;
      productStates.iphone.colorHex = hex;

      // Update text in layout
      document.getElementById('iphone-color-title').innerText = `Finish: ${name}`;

      // Update screen background color stop and chassis color on SVG phone representation
      const screenGrad1 = document.querySelector('#iphone-wp stop:nth-child(1)');
      const screenGrad3 = document.querySelector('#iphone-wp stop:nth-child(3)');
      const chassisBorder = document.querySelector('.iphone-outer-border');

      if (val === 'desert') {
        screenGrad1.setAttribute('stop-color', '#e2d4c9');
        screenGrad3.setAttribute('stop-color', '#322b27');
        chassisBorder.setAttribute('stroke', '#e2d4c9');
      } else if (val === 'natural') {
        screenGrad1.setAttribute('stop-color', '#b1b2b5');
        screenGrad3.setAttribute('stop-color', '#222325');
        chassisBorder.setAttribute('stroke', '#b1b2b5');
      } else if (val === 'white') {
        screenGrad1.setAttribute('stop-color', '#f2f3f5');
        screenGrad3.setAttribute('stop-color', '#333436');
        chassisBorder.setAttribute('stroke', '#dedee0');
      } else if (val === 'black') {
        screenGrad1.setAttribute('stop-color', '#3c3d42');
        screenGrad3.setAttribute('stop-color', '#090a0c');
        chassisBorder.setAttribute('stroke', '#3c3d42');
      }
    });
  });

  storages.forEach(row => {
    row.addEventListener('click', () => {
      storages.forEach(s => s.classList.remove('active-option'));
      row.classList.add('active-option');

      const storage = row.getAttribute('data-storage');
      const name = row.querySelector('.option-name').innerText;

      productStates.iphone.storage = storage;
      productStates.iphone.storageName = name;

      recalculateIphonePrice();
    });
  });
}

function recalculateIphonePrice() {
  const state = productStates.iphone;
  const storageRow = document.querySelector('#iphone-storage .active-option');
  const storagePrice = parseInt(storageRow.getAttribute('data-price') || 0);

  state.price = state.basePrice + storagePrice;
  document.getElementById('iphone-price').innerText = `$${state.price.toLocaleString()}.00`;
}

// --- IPAD PRO CONFIG ---
function initIpadConfig() {
  const colors = document.querySelectorAll('#ipad-colors .swatch');
  const sizes = document.querySelectorAll('#ipad-screen-size .option-row');

  colors.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colors.forEach(c => c.classList.remove('active-swatch'));
      swatch.classList.add('active-swatch');

      const val = swatch.getAttribute('data-color');
      const name = swatch.getAttribute('title');

      productStates.ipad.color = val;
      productStates.ipad.colorName = name;

      // Update text in layout
      const textLabel = swatch.closest('.config-card').previousElementSibling.querySelector('.color-info-text');
      textLabel.innerText = `Finish: ${name}`;

      // Update SVG wallpaper gradient stops
      const wpStop1 = document.querySelector('#ipad-wp stop:nth-child(1)');
      if (val === 'silver') {
        wpStop1.setAttribute('stop-color', '#dedede');
      } else {
        wpStop1.setAttribute('stop-color', '#00f2fe');
      }
    });
  });

  sizes.forEach(row => {
    row.addEventListener('click', () => {
      sizes.forEach(s => s.classList.remove('active-option'));
      row.classList.add('active-option');

      const size = row.getAttribute('data-size');
      const name = row.querySelector('.option-name').innerText;

      productStates.ipad.size = size;
      productStates.ipad.sizeName = name;

      recalculateIpadPrice();
    });
  });
}

function recalculateIpadPrice() {
  const state = productStates.ipad;
  const sizeRow = document.querySelector('#ipad-screen-size .active-option');
  const sizePrice = parseInt(sizeRow.getAttribute('data-price') || 0);

  state.price = state.basePrice + sizePrice;
  document.getElementById('ipad-price').innerText = `$${state.price.toLocaleString()}.00`;
}

// --- APPLE WATCH ULTRA CONFIG ---
function initWatchConfig() {
  const colors = document.querySelectorAll('#watch-colors .swatch');
  const bands = document.querySelectorAll('#watch-bands .option-row');

  colors.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colors.forEach(c => c.classList.remove('active-swatch'));
      swatch.classList.add('active-swatch');

      const val = swatch.getAttribute('data-color');
      const name = swatch.getAttribute('title');
      const hex = swatch.getAttribute('data-hex');

      productStates.watch.color = val;
      productStates.watch.colorName = name;
      productStates.watch.colorHex = hex;

      updateWatchDisplayLabel();

      // Update watch body bezel stroke on SVG
      const borderEl = document.querySelector('.watch-body-border');
      borderEl.setAttribute('stroke', val === 'natural' ? '#cac3ba' : '#555');
    });
  });

  bands.forEach(row => {
    row.addEventListener('click', () => {
      bands.forEach(b => b.classList.remove('active-option'));
      row.classList.add('active-option');

      const band = row.getAttribute('data-band');
      const name = row.querySelector('.option-name').innerText;
      const color = row.getAttribute('data-bandcolor');

      productStates.watch.band = band;
      productStates.watch.bandName = name;
      productStates.watch.bandColor = color;

      updateWatchDisplayLabel();

      // Update band fill color on SVG watch representation
      const bandsSvg = document.querySelectorAll('.watch-band');
      bandsSvg.forEach(b => b.setAttribute('fill', color));

      recalculateWatchPrice();
    });
  });
}

function updateWatchDisplayLabel() {
  const state = productStates.watch;
  document.getElementById('watch-color-title').innerText = `Finish: ${state.colorName} (${state.bandName.split(' ')[0]})`;
}

function recalculateWatchPrice() {
  const state = productStates.watch;
  const bandRow = document.querySelector('#watch-bands .active-option');
  const bandPrice = parseInt(bandRow.getAttribute('data-price') || 0);

  state.price = state.basePrice + bandPrice;
  document.getElementById('watch-price').innerText = `$${state.price.toLocaleString()}.00`;
}

// ==========================================
// Control Center Logic & Brightness/Blur Adjustments
// ==========================================
function initControlCenter() {
  const ccToggle = document.getElementById('cc-toggle');
  const ccPanel = document.getElementById('control-center-panel');
  const lightBtn = document.getElementById('theme-light-btn');
  const darkBtn = document.getElementById('theme-dark-btn');
  const blurSlider = document.getElementById('blur-slider');
  const blurValue = document.getElementById('blur-value');
  const brightnessSlider = document.getElementById('brightness-slider');

  // Toggle open
  ccToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    ccPanel.classList.toggle('hidden-cc');
  });

  // Close click outside
  document.addEventListener('click', (e) => {
    if (!ccPanel.contains(e.target) && !ccToggle.contains(e.target) && !e.target.closest('#cc-toggle')) {
      ccPanel.classList.add('hidden-cc');
    }
  });

  // Theme controls
  lightBtn.addEventListener('click', () => {
    document.body.classList.remove('dark-glass-mode');
    document.body.classList.add('light-glass-mode');
    darkBtn.classList.remove('active');
    lightBtn.classList.add('active');
  });

  darkBtn.addEventListener('click', () => {
    document.body.classList.remove('light-glass-mode');
    document.body.classList.add('dark-glass-mode');
    lightBtn.classList.remove('active');
    darkBtn.classList.add('active');
  });

  // Blur scale
  blurSlider.addEventListener('input', () => {
    const val = blurSlider.value;
    blurValue.innerText = `${val}px`;
    document.documentElement.style.setProperty('--glass-blur', `blur(${val}px)`);
  });

  // Ambient Glow opacity brightness slider
  brightnessSlider.addEventListener('input', () => {
    const val = brightnessSlider.value;
    const glow = document.querySelector('.ambient-glow');
    glow.style.opacity = val / 100;
  });
}

// ==========================================
// Initialization Core
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  initProductTabs();
  initCart();
  
  // App Configs
  initMacbookConfig();
  initIphoneConfig();
  initIpadConfig();
  initWatchConfig();

  // Control Center Setup
  initControlCenter();
});
