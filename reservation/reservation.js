const API = "http://localhost:3000/orders";

const lookupForm = document.getElementById("lookupForm");
const phoneInput = document.getElementById("phoneInput");
const ordersEl = document.getElementById("orders");
const statusEl = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso || "";
  }
}

function renderOrders(list) {
  ordersEl.innerHTML = "";

  if (!list.length) {
    ordersEl.innerHTML = "";
    statusEl.textContent = "No orders found for this phone number.";
    return;
  }

  statusEl.textContent = `${list.length} order(s) found.`;

  list
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .forEach((order) => {
      const div = document.createElement("div");
      div.className = "order";

      const itemsHtml = (order.items || [])
        .map(
          (i) =>
            `<li>${i.name} — x${i.qty} — $${(i.price * i.qty).toFixed(2)}</li>`
        )
        .join("");

      div.innerHTML = `
        <div class="order-head">
          <div>
            <span class="badge">#${order.id}</span>
            <span class="badge">${order.status || "pending"}</span>
          </div>
          <div class="meta">${formatDate(order.createdAt)}</div>
        </div>

        <div class="meta"><b>Name:</b> ${order.customerName || "-"}</div>
        <div class="meta"><b>Phone:</b> ${order.customerPhone || "-"}</div>

        <ul class="items">${itemsHtml}</ul>

        <div class="total">Total: $${Number(order.total || 0).toFixed(2)}</div>
      `;

      ordersEl.appendChild(div);
    });
}

async function loadMyOrders(phone) {
  statusEl.textContent = "Loading...";
  ordersEl.innerHTML = "";

  try {
    // JSON Server supports query filtering like ?customerPhone=...
    const res = await fetch(
      `${API}?customerPhone=${encodeURIComponent(phone)}`
    );
    if (!res.ok) throw new Error("Fetch failed");

    const data = await res.json();
    renderOrders(data);
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Failed to load orders. Is JSON Server running?";
  }
}

// init: load saved phone
const savedPhone = localStorage.getItem("customerPhone");
if (savedPhone) {
  phoneInput.value = savedPhone;
  loadMyOrders(savedPhone);
  statusEl.textContent = "Loading your saved phone orders...";
}

lookupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = phoneInput.value.trim();
  if (!phone) return;

  localStorage.setItem("customerPhone", phone);
  loadMyOrders(phone);
});

refreshBtn.addEventListener("click", () => {
  const phone =
    phoneInput.value.trim() || localStorage.getItem("customerPhone");
  if (!phone) {
    statusEl.textContent = "Enter phone to refresh.";
    return;
  }
  loadMyOrders(phone);
});
