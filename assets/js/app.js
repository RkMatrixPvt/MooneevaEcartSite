// Mooneeva - basic app: products, cart (localStorage), modal and navigation
const products = [
    { id: 1, title: 'Silk Evening Shirt', price: 129.99, img: 'assets/images/p1.jpg', desc: 'Elegant silk shirt for special evenings.' },
    { id: 2, title: 'Tailored Blazer', price: 249.00, img: 'assets/images/p2.jpg', desc: 'Sharp tailoring with a comfortable fit.' },
    { id: 3, title: 'Classic Tee', price: 49.50, img: 'assets/images/p3.jpg', desc: 'Essential tee with premium cotton.' },
    { id: 4, title: 'Luxe Hoodie', price: 99.00, img: 'assets/images/p4.jpg', desc: 'Soft, warm and subtly branded.' },
    { id: 5, title: 'Summer Trousers', price: 89.00, img: 'assets/images/p5.jpg', desc: 'Lightweight and breathable.' },
    { id: 6, title: 'Statement Coat', price: 329.00, img: 'assets/images/p6.jpg', desc: 'A coat that defines presence.' }
];

// init
document.addEventListener('DOMContentLoaded', () => {
    // set year
    ['year', 'year2', 'year3', 'year4'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = new Date().getFullYear(); });

    // render preview grid on home
    const previewGrid = document.getElementById('previewGrid');
    if (previewGrid) {
        products.slice(0, 3).forEach(p => {
            const d = document.createElement('div'); d.className = 'product-card';
            d.innerHTML = `<div class="product-img" style="background-image:url('${p.img}')"></div>
                     <div class="product-title">${p.title}</div>
                     <div class="product-desc" style="color:var(--muted)">${p.desc}</div>
                     <div class="price">$${p.price.toFixed(2)}</div>`;
            d.addEventListener('click', () => openProductModal(p));
            previewGrid.appendChild(d);
        });
    }

    // Shop grid
    const productGrid = document.getElementById('productGrid');
    if (productGrid) { renderShopGrid(products); const search = document.getElementById('searchShop'); if (search) { search.addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); renderShopGrid(products.filter(p => (p.title + p.desc).toLowerCase().includes(q))); }) } }

    // cart init
    window.cart = JSON.parse(localStorage.getItem('mooneva_cart') || '{}'); updateBadge();

    // cart openers
    const openers = [document.getElementById('openCart'), document.getElementById('openCart2'), document.getElementById('openCart3')];
    openers.forEach(el => { if (el) el.addEventListener('click', toggleCart) });

    // close cart
    document.getElementById('closeCart')?.addEventListener('click', toggleCart);

    // checkout (demo)
    document.getElementById('checkoutBtn')?.addEventListener('click', () => alert('Checkout is a demo. Integrate payments to complete orders.'))

    // contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) { contactForm.addEventListener('submit', (e) => { e.preventDefault(); alert('Thanks — message sent (demo).'); contactForm.reset(); }) }
});

function renderShopGrid(list) {
    const grid = document.getElementById('productGrid'); if (!grid) return; grid.innerHTML = '';
    list.forEach(p => {
        const card = document.createElement('div'); card.className = 'product-card';
        card.innerHTML = `<div class="product-img" style="background-image:url('${p.img}')"></div>
                      <div class="product-title">${p.title}</div>
                      <div class="product-desc" style="color:var(--muted)">${p.desc}</div>
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
                        <div class="price">$${p.price.toFixed(2)}</div>
                        <div style="display:flex;gap:8px">
                          <button class="btn btn-outline" data-view="${p.id}">View</button>
                          <button class="btn btn-primary" data-add="${p.id}">Add</button>
                        </div>
                      </div>`;
        grid.appendChild(card);
    })
}

// open product modal
function openProductModal(p) {
    const modal = document.getElementById('productModal'); if (!modal) return; modal.classList.add('open');
    document.getElementById('modalImgShop').src = p.img;
    document.getElementById('modalTitleShop').textContent = p.title;
    document.getElementById('modalDescShop').textContent = p.desc;
    document.getElementById('modalPriceShop').textContent = '$' + p.price.toFixed(2);
    document.getElementById('modalAddShop').onclick = () => { const qty = Math.max(1, parseInt(document.getElementById('modalQtyShop').value) || 1); addToCart(p.id, qty); modal.classList.remove('open'); }
    document.getElementById('modalCloseShop').onclick = () => modal.classList.remove('open');
}

// click handlers for add/view buttons (delegation)
document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]'); if (add) { addToCart(parseInt(add.getAttribute('data-add')), 1); }
    const view = e.target.closest('[data-view]'); if (view) { const p = products.find(x => x.id == parseInt(view.getAttribute('data-view'))); if (p) openProductModal(p); }
});

function addToCart(id, qty) { window.cart[id] = (window.cart[id] || 0) + qty; localStorage.setItem('mooneva_cart', JSON.stringify(window.cart)); updateBadge(); renderCartItems(); }

function updateBadge() { const total = Object.values(window.cart).reduce((s, n) => s + n, 0); const b = document.getElementById('badge') || document.getElementById('badge2') || document.getElementById('badge3'); if (!b) return; if (total > 0) { b.style.display = 'inline-block'; b.textContent = total } else b.style.display = 'none'; }

function toggleCart() { const drawer = document.getElementById('cartDrawer'); if (!drawer) return; drawer.classList.toggle('open'); drawer.style.display = drawer.classList.contains('open') ? 'block' : 'none'; renderCartItems(); }

function renderCartItems() {
    const container = document.getElementById('cartItems'); const empty = document.getElementById('cartEmpty'); const subtotalEl = document.getElementById('cartSubtotal'); const subtotalAmt = document.getElementById('subtotalAmt'); if (!container) return; container.innerHTML = ''; const ids = Object.keys(window.cart); if (ids.length === 0) { empty.style.display = 'block'; subtotalEl.style.display = 'none'; document.getElementById('checkoutBtn').style.display = 'none'; return; } empty.style.display = 'none'; subtotalEl.style.display = 'block'; document.getElementById('checkoutBtn').style.display = 'block'; let sub = 0; ids.forEach(id => { const p = products.find(x => x.id == id); const q = window.cart[id]; const div = document.createElement('div'); div.className = 'cart-item'; div.innerHTML = `<img src='${p.img}' style='width:64px;height:64px;object-fit:cover;border-radius:8px'><div style='flex:1'><div style='font-weight:800'>${p.title}</div><div style='color:var(--muted)'>$${p.price.toFixed(2)}</div><div style='margin-top:8px;display:flex;gap:8px;align-items:center'><button data-dec='${p.id}' class='btn btn-outline'>-</button><div style='padding:6px 10px;background:rgba(255,255,255,0.02);border-radius:8px'>${q}</div><button data-inc='${p.id}' class='btn btn-outline'>+</button><button data-rem='${p.id}' class='btn btn-outline'>Remove</button></div></div>`; container.appendChild(div); sub += p.price * q; }); subtotalAmt.textContent = '$' + sub.toFixed(2);
}

// cart item controls
document.addEventListener('click', (e) => {
    const dec = e.target.closest('[data-dec]'); if (dec) { const id = dec.getAttribute('data-dec'); window.cart[id] = Math.max(0, window.cart[id] - 1); if (window.cart[id] === 0) delete window.cart[id]; localStorage.setItem('mooneva_cart', JSON.stringify(window.cart)); renderCartItems(); updateBadge(); }
    const inc = e.target.closest('[data-inc]'); if (inc) { const id = inc.getAttribute('data-inc'); window.cart[id] = (window.cart[id] || 0) + 1; localStorage.setItem('mooneva_cart', JSON.stringify(window.cart)); renderCartItems(); updateBadge(); }
    const rem = e.target.closest('[data-rem]'); if (rem) { const id = rem.getAttribute('data-rem'); delete window.cart[id]; localStorage.setItem('mooneva_cart', JSON.stringify(window.cart)); renderCartItems(); updateBadge(); }
});


// =========================
// Responsive Menu Toggle
// =========================
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('open');
            // Optional: animate icon to X
            menuToggle.classList.toggle('active');
        });

        // Close nav on link click (mobile)
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('open');
                menuToggle.classList.remove('active');
            });
        });
    }
});

// Highlight active page menu item
document.addEventListener("DOMContentLoaded", () => {
    const currentPage = window.location.pathname.split("/").pop();
    const menuLinks = document.querySelectorAll(".main-nav a");

    menuLinks.forEach(link => {
        const href = link.getAttribute("href");

        // Match link to current page (default index.html)
        if (
            (href === currentPage) ||
            (currentPage === "" && href === "index.html")
        ) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });
});

