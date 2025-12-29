// =====================
// CART STATE
// =====================
let cart = [];

// =====================
// DOM ELEMENTS
// =====================
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const cartCountEl = document.getElementById("cart-count");
const closeCartBtn = document.getElementById("close-cart");
const cartBtn = document.getElementById("cart-btn");

// =====================
// OPEN / CLOSE CART
// =====================
function openCart() {
  cartDrawer?.classList.add("open");
  cartOverlay?.classList.add("show");
}

function closeCart() {
  cartDrawer?.classList.remove("open");
  cartOverlay?.classList.remove("show");
}

closeCartBtn?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);
cartBtn?.addEventListener("click", openCart);

// =====================
// ADD TO CART
// =====================
document.querySelectorAll(".add-cart").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(
      ".food-card, .drink-card, .dessert-card, .happy-hour-card"
    );
    if (!card) return;

    const name = card.querySelector("h3")?.innerText.trim();
    const priceText = card.querySelector(".price")?.innerText || "$0";
    const price = Number(priceText.replace(/[^0-9.]/g, ""));

    if (!name || isNaN(price)) return;

    const existing = cart.find((item) => item.name === name);

    if (existing) {
      existing.qty++;
    } else {
      cart.push({ name, price, qty: 1 });
    }

    renderCart();
    openCart();
  });
});

// =====================
// RENDER CART
// =====================
function renderCart() {
  cartItemsEl.innerHTML = "";
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    cartItemsEl.insertAdjacentHTML(
      "beforeend",
      `
      <li>
        <div class="cart-item">
          <span class="item-name">${item.name}</span>

          <div class="qty-control">
            <button class="qty-btn minus" data-index="${index}">−</button>
            <span class="qty">${item.qty}</span>
            <button class="qty-btn plus" data-index="${index}">+</button>
          </div>

          <span class="item-price">$${(item.price * item.qty).toFixed(2)}</span>
          <button class="remove" data-index="${index}">✕</button>
        </div>
      </li>
      `
    );
  });

  cartTotalEl.innerText = total.toFixed(2);
  updateCartCount();
}

// =====================
// EVENT DELEGATION ( + − ✕ )
// =====================
cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const index = Number(btn.dataset.index);
  if (isNaN(index)) return;

  if (btn.classList.contains("plus")) {
    cart[index].qty++;
  }

  if (btn.classList.contains("minus")) {
    cart[index].qty > 1 ? cart[index].qty-- : cart.splice(index, 1);
  }

  if (btn.classList.contains("remove")) {
    cart.splice(index, 1);
  }

  renderCart();
});

// =====================
// CART COUNT (BADGE)
// =====================
function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl && (cartCountEl.innerText = count);
}

// =====================
// BUILD ORDER
// =====================
function buildOrder() {
  return {
    id: Date.now(),
    items: cart,
    total: cart.reduce((sum, i) => sum + i.price * i.qty, 0),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
}

// =====================
// SEND TO JSON SERVER
// =====================
async function sendOrderToServer(order) {
  try {
    const res = await fetch("http://localhost:3000/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });

    if (!res.ok) throw new Error("Server error");
    return await res.json();
  } catch (err) {
    console.error("❌ JSON Server error:", err);
    alert("Order илгээж чадсангүй");
    return null;
  }
}

// =====================
// CHECKOUT BUTTON
// =====================
document.querySelectorAll(".checkout").forEach((btn) => {
  btn.addEventListener("click", async () => {
    if (cart.length === 0) {
      alert("🛒 Cart хоосон байна");
      return;
    }

    btn.disabled = true;
    const originalText = btn.innerText;
    btn.innerText = "Sending...";

    const order = buildOrder();
    const result = await sendOrderToServer(order);

    if (result) {
      alert("🎉 Order амжилттай илгээгдлээ");
      cart = [];
      renderCart();
      closeCart();
    }

    btn.disabled = false;
    btn.innerText = originalText;
  });
});

// =====================
// INIT
// =====================
updateCartCount();
