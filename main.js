
const defaultConfig = {
    brand_name: 'Furni',
    hero_title: 'Modern Interior Design Studio',
    hero_subtitle: 'Donec vitae odio quis nisl dapibus malesuada. Nullam ac aliquet velit. Aliquam vulputate velit imperdiet dolor tempor tristique.',
    primary_color: '#3b5d50',
    secondary_color: '#f5f0e8',
    text_color: '#1f2937',
    accent_color: '#eab308',
    surface_color: '#f9fafb'
};

let config = { ...defaultConfig };
let cart = [];
let currentPage = 'home';

const products = [
    { id: 1, name: 'Nordic Chair', price: 50.00, category: 'chair', icon: 'fa-chair' },
    { id: 2, name: 'Kruzo Aero Chair', price: 78.00, category: 'chair', icon: 'fa-chair' },
    { id: 3, name: 'Ergonomic Chair', price: 43.00, category: 'chair', icon: 'fa-chair' },
    { id: 4, name: 'Modern Sofa', price: 299.00, category: 'sofa', icon: 'fa-couch' },
    { id: 5, name: 'L-Shape Sofa', price: 450.00, category: 'sofa', icon: 'fa-couch' },
    { id: 6, name: 'Coffee Table', price: 120.00, category: 'table', icon: 'fa-table' },
    { id: 7, name: 'Dining Table', price: 350.00, category: 'table', icon: 'fa-table' },
    { id: 8, name: 'Floor Lamp', price: 85.00, category: 'lamp', icon: 'fa-lightbulb' },
];

if (window.elementSdk) {
    window.elementSdk.init({
        defaultConfig,
        onConfigChange: async (newConfig) => {
            config = { ...config, ...newConfig };
            updateUI();
        },
        mapToCapabilities: (cfg) => ({
            recolorables: [
                {
                    get: () => cfg.primary_color || defaultConfig.primary_color,
                    set: (v) => { cfg.primary_color = v; window.elementSdk.setConfig({ primary_color: v }); }
                },
                {
                    get: () => cfg.surface_color || defaultConfig.surface_color,
                    set: (v) => { cfg.surface_color = v; window.elementSdk.setConfig({ surface_color: v }); }
                },
                {
                    get: () => cfg.text_color || defaultConfig.text_color,
                    set: (v) => { cfg.text_color = v; window.elementSdk.setConfig({ text_color: v }); }
                },
                {
                    get: () => cfg.accent_color || defaultConfig.accent_color,
                    set: (v) => { cfg.accent_color = v; window.elementSdk.setConfig({ accent_color: v }); }
                }
            ],
            borderables: [],
            fontEditable: undefined,
            fontSizeable: undefined
        }),
        mapToEditPanelValues: (cfg) => new Map([
            ['brand_name', cfg.brand_name || defaultConfig.brand_name],
            ['hero_title', cfg.hero_title || defaultConfig.hero_title],
            ['hero_subtitle', cfg.hero_subtitle || defaultConfig.hero_subtitle]
        ])
    });
    config = window.elementSdk.config || config;
}


function updateUI() {
    const brandEl = document.getElementById('brand-name');
    if (brandEl) brandEl.innerHTML = `${config.brand_name || defaultConfig.brand_name}<span class="opacity-40">.</span>`;

    const heroTitle = document.getElementById('hero-title');
    if (heroTitle) heroTitle.textContent = config.hero_title || defaultConfig.hero_title;

    const heroSubtitle = document.getElementById('hero-subtitle');
    if (heroSubtitle) heroSubtitle.textContent = config.hero_subtitle || defaultConfig.hero_subtitle;


    const primaryColor = config.primary_color || defaultConfig.primary_color;
    document.querySelectorAll('[style*="background-color: #3b5d50"]').forEach(el => {
        el.style.backgroundColor = primaryColor;
    });
    document.querySelectorAll('[style*="color: #3b5d50"]').forEach(el => {
        el.style.color = primaryColor;
    });
}


function navigateTo(page) {
    currentPage = page;


    document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));


    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) targetPage.classList.remove('hidden');


    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        link.style.opacity = '0.6';
    });
    document.querySelectorAll(`[data-page="${page}"]`).forEach(link => {
        link.classList.add('active');
        link.style.opacity = '1';
    });


    document.getElementById('mobile-menu').classList.remove('open');
    document.getElementById('mobile-menu-btn').classList.remove('menu-open');


    window.scrollTo(0, 0);
}


function renderProducts(containerId, productList, showAddToCart = true) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = productList.map(product => `
        <div class="product-card bg-white rounded-2xl overflow-hidden shadow-md" data-category="${product.category}">
          <div class="h-48 flex items-center justify-center" style="background-color: ${config.secondary_color || defaultConfig.secondary_color};">
            <i class="fas ${product.icon} text-5xl" style="color: ${config.primary_color || defaultConfig.primary_color};"></i>
          </div>
          <div class="p-6">
            <h3 class="font-semibold text-gray-900 mb-2">${product.name}</h3>
            <div class="flex items-center justify-between">
              <span class="text-lg font-bold" style="color: ${config.primary_color || defaultConfig.primary_color};">$${product.price.toFixed(2)}</span>
              ${showAddToCart ? `
                <button onclick="addToCart(${product.id})" class="w-10 h-10 rounded-full flex items-center justify-center text-white transition-all hover:scale-110" style="background-color: ${config.primary_color || defaultConfig.primary_color};">
                  <i class="fas fa-plus"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `).join('');
}


function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    showToast(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
        }
    }
}

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    const cartEmpty = document.getElementById('cart-empty');
    const cartContent = document.getElementById('cart-content');
    const cartItems = document.getElementById('cart-items');

    if (cart.length === 0) {
        cartEmpty.classList.remove('hidden');
        cartContent.classList.add('hidden');
    } else {
        cartEmpty.classList.add('hidden');
        cartContent.classList.remove('hidden');

        cartItems.innerHTML = cart.map(item => `
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 items-center">
            <div class="col-span-2 flex items-center gap-4">
              <div class="w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0" style="background-color: ${config.secondary_color || defaultConfig.secondary_color};">
                <i class="fas ${item.icon} text-2xl" style="color: ${config.primary_color || defaultConfig.primary_color};"></i>
              </div>
              <div>
                <h4 class="font-medium text-gray-900">${item.name}</h4>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 text-sm hover:underline">Remove</button>
              </div>
            </div>
            <div class="text-center text-gray-600">$${item.price.toFixed(2)}</div>
            <div class="flex items-center justify-center gap-2">
              <button onclick="updateQuantity(${item.id}, -1)" class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors">
                <i class="fas fa-minus text-sm"></i>
              </button>
              <span class="w-8 text-center font-medium">${item.quantity}</span>
              <button onclick="updateQuantity(${item.id}, 1)" class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300 transition-colors">
                <i class="fas fa-plus text-sm"></i>
              </button>
            </div>
            <div class="text-right font-semibold" style="color: ${config.primary_color || defaultConfig.primary_color};">$${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        `).join('');

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('cart-total').textContent = `$${subtotal.toFixed(2)}`;
    }
}


function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 px-6 py-3 bg-gray-900 text-white rounded-lg shadow-lg z-50 animate-fade-in-up';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}


function filterProducts(category) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        btn.style.backgroundColor = '';
        btn.style.color = '';
    });

    const activeBtn = document.querySelector(`[data-filter="${category}"]`);
    activeBtn.classList.add('active');
    activeBtn.style.backgroundColor = config.primary_color || defaultConfig.primary_color;
    activeBtn.style.color = 'white';

    const filtered = category === 'all' ? products : products.filter(p => p.category === category);
    renderProducts('shop-products-grid', filtered);
}

document.addEventListener('DOMContentLoaded', () => {

    renderProducts('products-grid', products.slice(0, 3));
    renderProducts('shop-products-grid', products);

    document.querySelectorAll('[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            navigateTo(page);
        });
    });

    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.toggle('open');
        document.getElementById('mobile-menu-btn').classList.toggle('menu-open');
    });


    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            filterProducts(btn.getAttribute('data-filter'));
        });
    });


    document.getElementById('contact-form').addEventListener('submit', (e) => {
        e.preventDefault();
        document.getElementById('form-success').classList.remove('hidden');
        e.target.reset();
        setTimeout(() => {
            document.getElementById('form-success').classList.add('hidden');
        }, 5000);
    });


    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thank you for subscribing!');
        e.target.reset();
    });

    document.getElementById('checkout-btn').addEventListener('click', () => {
        showToast('Checkout functionality - Demo only');
    });

    updateUI();
});


(function () { function c() { var b = a.contentDocument || a.contentWindow.document; if (b) { var d = b.createElement('script'); d.innerHTML = "window.__CF$cv$params={r:'9d64700964189e89',t:'MTc3MjQ5NjgzMS4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);"; b.getElementsByTagName('head')[0].appendChild(d) } } if (document.body) { var a = document.createElement('iframe'); a.height = 1; a.width = 1; a.style.position = 'absolute'; a.style.top = 0; a.style.left = 0; a.style.border = 'none'; a.style.visibility = 'hidden'; document.body.appendChild(a); if ('loading' !== document.readyState) c(); else if (window.addEventListener) document.addEventListener('DOMContentLoaded', c); else { var e = document.onreadystatechange || function () { }; document.onreadystatechange = function (b) { e(b); 'loading' !== document.readyState && (document.onreadystatechange = e, c()) } } } })();