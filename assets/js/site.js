(function () {
  const data = window.UNIKK_DATA || {};
  const brand = data.brand || {};
  const defaultProducts = data.products || [];
  const adminStorageKey = "unikk-admin-products";

  function getAdminProducts() {
    try {
      const stored = localStorage.getItem(adminStorageKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  const products = [...defaultProducts, ...getAdminProducts()];
  const faqs = data.faqs || [];

  const STORAGE_KEY = "unikk-cart-v2";
  const routes = [
    ["home", "Home", "index.html"],
    ["about", "About", "about.html"],
    ["products", "Products", "products.html"],
    ["services", "Services", "services.html"],
    ["foundation", "Foundation", "foundation.html"],
    ["contact", "Contact", "contact.html"]
  ];

  function money(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(value);
  }

  function readState(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeState(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function getCart() {
    return readState(STORAGE_KEY, []);
  }

  function saveCart(cart) {
    writeState(STORAGE_KEY, cart);
  }

  function findProduct(productId) {
    return products.find((product) => product.id === productId);
  }

  function cartCount() {
    return getCart().reduce((total, item) => total + item.quantity, 0);
  }

  function cartSubtotal() {
    return getCart().reduce((total, item) => {
      const product = findProduct(item.id);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  }

  function addToCart(productId, quantity) {
    const cart = getCart();
    const nextQuantity = Number(quantity) || 1;
    const existing = cart.find((item) => item.id === productId);

    if (existing) {
      existing.quantity += nextQuantity;
    } else {
      cart.push({ id: productId, quantity: nextQuantity });
    }

    saveCart(cart);
    syncCartCount();
    renderCart();
  }

  function updateCart(productId, quantity) {
    const next = getCart()
      .map((item) => item.id === productId ? { ...item, quantity: Math.max(0, quantity) } : item)
      .filter((item) => item.quantity > 0);

    saveCart(next);
    syncCartCount();
    renderCart();
  }

  function buildHeader() {
    const page = document.body.dataset.page || "home";
    const links = routes.map(([id, label, href]) => `
      <a class="nav-link ${page === id ? "is-active" : ""}" href="${href}">${label}</a>
    `).join("");

    return `
      <a class="skip-link" href="#main-content">Skip to content</a>
      <header class="site-header" data-site-header>
        <div class="shell header-shell">
          <a class="wordmark" href="index.html" aria-label="${brand.name} home">
            <img src="images/logo1.png" alt="THE UNIKK GROUP" />
          </a>
          <nav class="desktop-nav" aria-label="Primary">
            ${links}
          </nav>
          <div class="header-actions">
            <a class="button button-shop desktop-shop" href="products.html">Shop Now</a>
            <button class="icon-button cart-toggle" type="button" data-cart-toggle aria-expanded="false" aria-controls="cart-drawer">
              <span class="sr-only">Open cart</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h15l-1.6 7.2a1.7 1.7 0 01-1.7 1.3H10a1.8 1.8 0 01-1.8-1.4L6 3H3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="19" r="1.4" fill="currentColor"/><circle cx="18" cy="19" r="1.4" fill="currentColor"/></svg>
              <span class="cart-badge" data-cart-count>0</span>
            </button>
            <button class="icon-button mobile-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="mobile-menu">
              <span class="sr-only">Toggle menu</span>
              <svg class="icon-hamburger" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              <svg class="icon-close" viewBox="0 0 24 24" aria-hidden="true" style="display:none"><path d="M6 6l12 12M6 18L18 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
        <div class="mobile-menu" id="mobile-menu" hidden>
          <div class="shell mobile-menu-inner">
            <nav class="mobile-nav" aria-label="Mobile">
              ${links}
            </nav>
            <a class="button button-shop mobile-shop" href="products.html">Shop Now</a>
          </div>
        </div>
      </header>
    `;
  }

  function buildFooter() {
    return `
      <footer class="site-footer">
        <div class="shell footer-grid">
          <section>
            <div class="footer-wordmark">
              <span class="wordmark-main">THE UNIKK GROUP</span>
              <span class="wordmark-underline"></span>
            </div>
            <p>Premium Nigerian Foods, Products and Services.</p>
          </section>
          
          <section>
            <h2>Newsletter</h2>
            <form class="newsletter-form" data-demo-form>
              <input type="email" name="email" placeholder="Your email address" required />
              <button class="button button-shop" type="submit">Join</button>
              <p class="form-status" aria-live="polite"></p>
            </form>
            <div class="social-row" aria-label="Social">
              <a href="#" aria-label="Instagram">IG</a>
              <a href="#" aria-label="LinkedIn">IN</a>
              <a href="#" aria-label="Facebook">FB</a>
              <a href="#" aria-label="Twitter">X</a>
            </div>
          </section>
        </div>
        <div class="footer-bar">
          <div class="shell footer-bar-inner">
            <span>&copy; 2025 The UNIKK Group</span>
            <div class="footer-legal">
              <a href="privacy.html">Privacy Policy</a>
              <a href="terms.html">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  function buildCart() {
    return `
      <aside class="cart-drawer" id="cart-drawer" hidden>
        <div class="cart-overlay" data-cart-close></div>
        <div class="cart-panel">
          <div class="cart-panel-head">
            <div>
              <p class="eyebrow">Cart</p>
              <h2>Your Basket</h2>
            </div>
            <button class="cart-close" type="button" data-cart-close aria-label="Close cart">×</button>
          </div>
          <div class="cart-items" data-cart-items></div>
          <div class="cart-summary">
            <div class="summary-row">
              <span>Subtotal</span>
              <strong data-cart-subtotal>${money(0)}</strong>
            </div>
            <button class="button button-primary" type="button">Proceed to Checkout</button>
            <button class="cart-link" type="button" data-cart-close>Continue Shopping</button>
          </div>
        </div>
      </aside>
    `;
  }

  function buildModal() {
    return `
      <div class="product-modal" id="product-modal" hidden aria-hidden="true">
        <div class="modal-overlay" data-modal-close></div>
        <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
          <button class="modal-close" type="button" data-modal-close aria-label="Close product">×</button>
          <div data-modal-body></div>
        </div>
      </div>
    `;
  }

  function injectShell() {
    const headerRoot = document.querySelector("[data-site-header-root]");
    const footerRoot = document.querySelector("[data-site-footer-root]");

    if (headerRoot) {
      headerRoot.innerHTML = buildHeader();
    }
    if (footerRoot) {
      footerRoot.innerHTML = buildFooter();
    }
    if (!document.querySelector("#cart-drawer")) {
      document.body.insertAdjacentHTML("beforeend", buildCart());
    }
    if (!document.querySelector("#product-modal")) {
      document.body.insertAdjacentHTML("beforeend", buildModal());
    }
  }

  function syncCartCount() {
    const count = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach((node) => {
      node.textContent = String(count);
      node.hidden = count === 0;
    });
  }

  function renderCart() {
    const root = document.querySelector("[data-cart-items]");
    const subtotal = document.querySelector("[data-cart-subtotal]");
    if (!root || !subtotal) {
      return;
    }

    const cart = getCart();
    if (!cart.length) {
      root.innerHTML = `
        <div class="empty-state">
          <h3>No items yet</h3>
          <p>Start with premium Nigerian pantry staples and export-grade products.</p>
        </div>
      `;
    } else {
      root.innerHTML = cart.map((item) => {
        const product = findProduct(item.id);
        if (!product) {
          return "";
        }

        return `
          <article class="cart-item">
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
            <div class="cart-item-copy">
              <h3>${product.name}</h3>
              <p>${money(product.price)}</p>
              <div class="quantity-control">
                <button type="button" data-cart-step="${product.id}" data-step="-1">−</button>
                <span>${item.quantity}</span>
                <button type="button" data-cart-step="${product.id}" data-step="1">+</button>
              </div>
            </div>
          </article>
        `;
      }).join("");
    }

    subtotal.textContent = money(cartSubtotal());
  }

  function productCard(product) {
    const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : [{name: "Default", price: product.price}];
    const defaultSize = sizes[0];
    
    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-image-button">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
        </div>
        <div class="product-card-copy">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="size-selector">
            ${sizes.map((size, i) => `
              <button type="button" class="size-btn ${i === 0 ? 'is-active' : ''}" data-size-index="${i}">
                ${size.name}
              </button>
            `).join('')}
            <div class="quantity-control product-qty qty-inline">
              <button type="button" class="qty-btn qty-minus">−</button>
              <span class="qty-value" data-qty="1">1</span>
              <button type="button" class="qty-btn qty-plus">+</button>
            </div>
          </div>
          <div class="product-card-bottom">
            <strong class="product-price" data-base-price="${defaultSize.price}">${money(defaultSize.price)}</strong>
            <button class="button button-shop add-to-cart-btn" type="button" data-product-id="${product.id}">ADD</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderFeaturedProducts() {
    const root = document.querySelector("[data-featured-products]");
    if (!root) {
      return;
    }
    root.innerHTML = products.slice(0, 6).map(productCard).join("");
  }

  function renderProducts(filter) {
    const root = document.querySelector("[data-products-grid]");
    if (!root) {
      return;
    }
    const nextFilter = filter || root.dataset.activeFilter || "All Products";
    root.dataset.activeFilter = nextFilter;

    document.querySelectorAll("[data-product-filter]").forEach((button) => {
      const active = button.dataset.productFilter === nextFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });

    const visible = nextFilter === "All Products"
      ? products
      : products.filter((product) => product.category === nextFilter);

    root.innerHTML = visible.map(productCard).join("");
  }

  function relatedProducts(productId) {
    return products.filter((item) => item.id !== productId).slice(0, 3).map((item) => `
      <button class="related-item" type="button" data-open-product="${item.id}">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <span>${item.name}</span>
      </button>
    `).join("");
  }

  function modalMarkup(product, image, quantity) {
    return `
      <div class="modal-grid">
        <div>
          <img class="modal-main-image" src="${image}" alt="${product.name}" />
          <div class="thumbnail-row">
            ${product.gallery.map((item) => `
              <button class="thumbnail-button ${item === image ? "is-active" : ""}" type="button" data-modal-image="${item}">
                <img src="${item}" alt="${product.name}" loading="lazy" />
              </button>
            `).join("")}
          </div>
        </div>
        <div class="modal-copy">
          <span class="origin-badge">${product.origin}</span>
          <h2 id="product-modal-title">${product.name}</h2>
          <p>${product.details}</p>
          <div class="badge-row">
            ${product.badges.map((badge) => `<span class="quality-badge">${badge}</span>`).join("")}
          </div>
          <div class="modal-info-grid">
            <div>
              <h3>Origin Story</h3>
              <p>${product.originStory}</p>
            </div>
            <div>
              <h3>Nutritional Info</h3>
              <p>${product.nutrition}</p>
            </div>
          </div>
          <p class="shipping-note">Shipping estimate: 3 to 5 business days from Houston for U.S. orders.</p>
          <div class="modal-buy-row">
            <strong>${money(product.price)}</strong>
            <div class="quantity-control">
              <button type="button" data-modal-qty="-1">−</button>
              <span data-modal-quantity>${quantity}</span>
              <button type="button" data-modal-qty="1">+</button>
            </div>
            <button class="button button-primary" type="button" data-modal-add="${product.id}">Add to Cart</button>
          </div>
          <section class="modal-section">
            <h3>You may also like</h3>
            <div class="related-row">
              ${relatedProducts(product.id)}
            </div>
          </section>
          <section class="modal-section">
            <h3>Reviews</h3>
            <div class="review-list">
              ${product.reviews.map((review) => `
                <blockquote class="review-card">
                  <p>"${review.quote}"</p>
                  <footer>${review.author}</footer>
                </blockquote>
              `).join("")}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function openModal(productId) {
    const modal = document.querySelector("#product-modal");
    const body = document.querySelector("[data-modal-body]");
    const product = findProduct(productId);
    if (!modal || !body || !product) {
      return;
    }

    modal.dataset.productId = product.id;
    modal.dataset.modalImage = product.gallery[0];
    modal.dataset.modalQty = "1";
    body.innerHTML = modalMarkup(product, product.gallery[0], 1);
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
  }

  function refreshModal() {
    const modal = document.querySelector("#product-modal");
    const body = document.querySelector("[data-modal-body]");
    const product = findProduct(modal.dataset.productId);
    if (!modal || !body || !product) {
      return;
    }

    body.innerHTML = modalMarkup(
      product,
      modal.dataset.modalImage || product.gallery[0],
      Number(modal.dataset.modalQty) || 1
    );
  }

  function closeModal() {
    const modal = document.querySelector("#product-modal");
    if (!modal) {
      return;
    }
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
  }

  function renderFaqs() {
    const root = document.querySelector("[data-faq-list]");
    if (!root) {
      return;
    }
    root.innerHTML = faqs.map((faq, index) => `
      <article class="faq-item">
        <button class="faq-trigger" type="button" aria-expanded="false" aria-controls="faq-${index}" id="faq-trigger-${index}">
          <span>${faq.question}</span>
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-panel" id="faq-${index}" role="region" aria-labelledby="faq-trigger-${index}" hidden>
          <p>${faq.answer}</p>
        </div>
      </article>
    `).join("");
  }

  function bindServiceSelector() {
    const tabs = document.querySelectorAll("[data-selector-tab]");
    const panels = document.querySelectorAll("[data-selector-panel]");
    if (!tabs.length || !panels.length) {
      return;
    }

    function activate(target) {
      tabs.forEach((tab) => {
        const active = tab.dataset.selectorTab === target;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.selectorPanel !== target;
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => activate(tab.dataset.selectorTab));
    });

    activate(tabs[0].dataset.selectorTab);
  }

  function bindMapToggle() {
    const buttons = document.querySelectorAll("[data-map-toggle]");
    const frames = document.querySelectorAll("[data-map-panel]");
    if (!buttons.length || !frames.length) {
      return;
    }

    function show(target) {
      buttons.forEach((button) => {
        const active = button.dataset.mapToggle === target;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      frames.forEach((frame) => {
        frame.hidden = frame.dataset.mapPanel !== target;
      });
    }

    buttons.forEach((button) => {
      button.addEventListener("click", () => show(button.dataset.mapToggle));
    });

    show(buttons[0].dataset.mapToggle);
  }

  function bindCounters() {
    const counters = document.querySelectorAll("[data-counter]");
    if (!counters.length) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        const node = entry.target;
        const target = Number(node.dataset.counter);
        const suffix = node.dataset.suffix || "";
        let value = 0;
        const step = Math.max(1, Math.ceil(target / 36));

        const timer = window.setInterval(() => {
          value += step;
          if (value >= target) {
            node.textContent = `${target}${suffix}`;
            window.clearInterval(timer);
          } else {
            node.textContent = `${value}${suffix}`;
          }
        }, 28);

        observer.unobserve(node);
      });
    }, { threshold: 0.35 });

    counters.forEach((counter) => observer.observe(counter));
  }

  function bindReveals() {
    const items = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    items.forEach((item, index) => {
      item.style.setProperty("--delay", `${(index % 4) * 80}ms`);
      observer.observe(item);
    });
  }

  function bindHeaderState() {
    const header = document.querySelector("[data-site-header]");
    if (!header) {
      return;
    }

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
      document.querySelectorAll("[data-parallax]").forEach((node) => {
        const speed = Number(node.dataset.parallaxSpeed || "0.12");
        node.style.setProperty("--offset", `${window.scrollY * speed}px`);
      });
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const navToggle = event.target.closest("[data-nav-toggle]");
      if (navToggle) {
        const menu = document.querySelector("#mobile-menu");
        const hamburger = navToggle.querySelector(".icon-hamburger");
        const close = navToggle.querySelector(".icon-close");
        const expanded = navToggle.getAttribute("aria-expanded") === "true";
        navToggle.setAttribute("aria-expanded", String(!expanded));
        menu.hidden = expanded;
        document.body.classList.toggle("menu-open", !expanded);
        if (hamburger && close) {
          hamburger.style.display = expanded ? "block" : "none";
          close.style.display = expanded ? "none" : "block";
        }
      }

      const isClickInsideMenu = event.target.closest("#mobile-menu");
      const isClickOnToggle = event.target.closest("[data-nav-toggle]");
      const menu = document.querySelector("#mobile-menu");
      const toggle = document.querySelector("[data-nav-toggle]");
      const hamburger = toggle?.querySelector(".icon-hamburger");
      const close = toggle?.querySelector(".icon-close");
      
      if (!isClickInsideMenu && !isClickOnToggle && menu && !menu.hidden && toggle) {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
        if (hamburger && close) {
          hamburger.style.display = "block";
          close.style.display = "none";
        }
      }

      if (event.target.closest(".mobile-nav a")) {
        const menu = document.querySelector("#mobile-menu");
        const toggle = document.querySelector("[data-nav-toggle]");
        const hamburger = toggle?.querySelector(".icon-hamburger");
        const close = toggle?.querySelector(".icon-close");
        if (menu && toggle) {
          menu.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
          document.body.classList.remove("menu-open");
          if (hamburger && close) {
            hamburger.style.display = "block";
            close.style.display = "none";
          }
        }
      }

      if (event.target.closest("[data-cart-toggle]")) {
        const drawer = document.querySelector("#cart-drawer");
        drawer.hidden = false;
        document.body.classList.add("is-cart-open");
      }

      if (event.target.closest("[data-cart-close]")) {
        const drawer = document.querySelector("#cart-drawer");
        drawer.hidden = true;
        document.body.classList.remove("is-cart-open");
      }

      const sizeBtn = event.target.closest(".size-btn");
      if (sizeBtn) {
        const card = sizeBtn.closest(".product-card");
        const sizeIndex = parseInt(sizeBtn.dataset.sizeIndex);
        const productId = card.dataset.productId;
        const product = findProduct(productId);
        
        if (product && product.sizes) {
          const sizes = product.sizes;
          const selectedSize = sizes[sizeIndex];
          
          card.querySelectorAll(".size-btn").forEach((btn, i) => {
            btn.classList.toggle("is-active", i === sizeIndex);
          });
          
          const priceEl = card.querySelector(".product-price");
          const qty = parseInt(card.querySelector(".qty-value").textContent);
          priceEl.textContent = money(selectedSize.price * qty);
          priceEl.dataset.basePrice = selectedSize.price;
        }
      }

      const qtyMinus = event.target.closest(".qty-minus");
      const qtyPlus = event.target.closest(".qty-plus");
      
      if (qtyMinus || qtyPlus) {
        const card = (qtyMinus || qtyPlus).closest(".product-card");
        const qtyEl = card.querySelector(".qty-value");
        const priceEl = card.querySelector(".product-price");
        let qty = parseInt(qtyEl.textContent);
        
        if (qtyPlus) qty++;
        if (qtyMinus && qty > 1) qty--;
        
        qtyEl.textContent = qty;
        
        const basePrice = parseFloat(priceEl.dataset.basePrice) || 0;
        priceEl.textContent = money(basePrice * qty);
      }

      const addToCartBtn = event.target.closest(".add-to-cart-btn");
      if (addToCartBtn) {
        const card = addToCartBtn.closest(".product-card");
        const productId = card.dataset.productId;
        const qty = parseInt(card.querySelector(".qty-value").textContent);
        addToCart(productId, qty);
        
        const qtyEl = card.querySelector(".qty-value");
        qtyEl.textContent = 1;
        const priceEl = card.querySelector(".product-price");
        priceEl.textContent = money(parseFloat(priceEl.dataset.basePrice) || 0);
      }

      const step = event.target.closest("[data-cart-step]");
      if (step) {
        const item = getCart().find((entry) => entry.id === step.dataset.cartStep);
        if (item) {
          updateCart(step.dataset.cartStep, item.quantity + Number(step.dataset.step));
        }
      }

      const filter = event.target.closest("[data-product-filter]");
      if (filter) {
        renderProducts(filter.dataset.productFilter);
      }

      const open = event.target.closest("[data-open-product]");
      if (open) {
        openModal(open.dataset.openProduct);
      }

      if (event.target.closest("[data-modal-close]")) {
        closeModal();
      }

      const modalImage = event.target.closest("[data-modal-image]");
      if (modalImage) {
        const modal = document.querySelector("#product-modal");
        modal.dataset.modalImage = modalImage.dataset.modalImage;
        refreshModal();
      }

      const modalQty = event.target.closest("[data-modal-qty]");
      if (modalQty) {
        const modal = document.querySelector("#product-modal");
        const next = Math.max(1, (Number(modal.dataset.modalQty) || 1) + Number(modalQty.dataset.modalQty));
        modal.dataset.modalQty = String(next);
        refreshModal();
      }

      const modalAdd = event.target.closest("[data-modal-add]");
      if (modalAdd) {
        const modal = document.querySelector("#product-modal");
        addToCart(modalAdd.dataset.modalAdd, Number(modal.dataset.modalQty) || 1);
        closeModal();
      }

      const faqTrigger = event.target.closest(".faq-trigger");
      if (faqTrigger) {
        const expanded = faqTrigger.getAttribute("aria-expanded") === "true";
        const panel = document.getElementById(faqTrigger.getAttribute("aria-controls"));
        faqTrigger.setAttribute("aria-expanded", String(!expanded));
        faqTrigger.querySelector(".faq-icon").textContent = expanded ? "+" : "×";
        if (panel) {
          panel.hidden = expanded;
        }
      }
    });

    document.addEventListener("submit", (event) => {
      const form = event.target.closest("[data-demo-form]");
      if (!form) {
        return;
      }
      event.preventDefault();
      const status = form.querySelector(".form-status");
      if (status) {
        status.textContent = "Thank you. We will be in touch shortly.";
      }
      form.reset();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const drawer = document.querySelector("#cart-drawer");
        if (drawer) {
          drawer.hidden = true;
        }
        closeModal();
        document.body.classList.remove("is-cart-open", "menu-open");
        const menu = document.querySelector("#mobile-menu");
        const toggle = document.querySelector("[data-nav-toggle]");
        if (menu && toggle) {
          menu.hidden = true;
          toggle.setAttribute("aria-expanded", "false");
        }
      }
    });
  }

  function init() {
    injectShell();
    syncCartCount();
    renderCart();
    renderFeaturedProducts();
    renderProducts("All Products");
    renderFaqs();
    bindEvents();
    bindServiceSelector();
    bindMapToggle();
    bindCounters();
    bindReveals();
    bindHeaderState();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
