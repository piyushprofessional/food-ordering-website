"use strict";

const FOOD_KEY = "eatwithus_foods_v1";
const CART_KEY = "eatwithus_cart_v1";
const ORDERS_KEY = "eatwithus_orders_v1";
const THEME_KEY = "eatwithus_theme_v1";
const ADMIN_KEY = "eatwithus_admin_login";
const ADMIN_PASSWORD = "admin123";

const defaultFoods = [
  {
    id: makeId(),
    name: "Margherita Pizza",
    category: "Pizza",
    price: 249,
    rating: 4.8,
    emoji: "🍕",
    description: "Classic cheese pizza with fresh basil, mozzarella and tomato sauce.",
    popular: 10
  },
  {
    id: makeId(),
    name: "Cheese Burger",
    category: "Burger",
    price: 179,
    rating: 4.6,
    emoji: "🍔",
    description: "Juicy burger with cheese, lettuce, tomato and special house sauce.",
    popular: 9
  },
  {
    id: makeId(),
    name: "Chicken Biryani",
    category: "Biryani",
    price: 299,
    rating: 4.9,
    emoji: "🍗",
    description: "Aromatic basmati rice with spicy chicken and traditional masala.",
    popular: 11
  },
  {
    id: makeId(),
    name: "Paneer Tikka",
    category: "Starters",
    price: 229,
    rating: 4.7,
    emoji: "🧀",
    description: "Smoky paneer cubes marinated with spices and grilled to perfection.",
    popular: 8
  },
  {
    id: makeId(),
    name: "Masala Dosa",
    category: "South Indian",
    price: 149,
    rating: 4.5,
    emoji: "🥞",
    description: "Crispy dosa served with potato filling, chutney and sambar.",
    popular: 7
  },
  {
    id: makeId(),
    name: "Veg Fried Rice",
    category: "Chinese",
    price: 169,
    rating: 4.4,
    emoji: "🍚",
    description: "Wok tossed rice with vegetables, sauces and spring onions.",
    popular: 6
  },
  {
    id: makeId(),
    name: "Chocolate Brownie",
    category: "Dessert",
    price: 129,
    rating: 4.8,
    emoji: "🍫",
    description: "Warm chocolate brownie with soft center and rich cocoa taste.",
    popular: 8
  },
  {
    id: makeId(),
    name: "Cold Coffee",
    category: "Drinks",
    price: 99,
    rating: 4.3,
    emoji: "🥤",
    description: "Chilled creamy coffee topped with chocolate syrup.",
    popular: 5
  }
];

let foods = loadFoods();
let cart = loadCart();
let orders = loadOrders();
let activeCategory = "";
let couponApplied = false;
let lastOrder = null;

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll("[data-page-link]");
const pageButtons = document.querySelectorAll("[data-page-button]");
const nav = document.getElementById("nav");
const menuToggle = document.getElementById("menuToggle");
const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");

const cartCount = document.getElementById("cartCount");
const foodGrid = document.getElementById("foodGrid");
const menuEmpty = document.getElementById("menuEmpty");
const categoryFilter = document.getElementById("categoryFilter");
const sortFilter = document.getElementById("sortFilter");
const searchInput = document.getElementById("searchInput");
const categoryPills = document.getElementById("categoryPills");
const resetMenuBtn = document.getElementById("resetMenuBtn");

const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const clearCartBtn = document.getElementById("clearCartBtn");
const couponInput = document.getElementById("couponInput");
const applyCouponBtn = document.getElementById("applyCouponBtn");
const subtotalAmount = document.getElementById("subtotalAmount");
const deliveryAmount = document.getElementById("deliveryAmount");
const discountAmount = document.getElementById("discountAmount");
const totalAmount = document.getElementById("totalAmount");
const checkoutBtn = document.getElementById("checkoutBtn");

const checkoutForm = document.getElementById("checkoutForm");
const checkoutSummary = document.getElementById("checkoutSummary");
const confirmationDetails = document.getElementById("confirmationDetails");
const printBillBtn = document.getElementById("printBillBtn");

const ordersList = document.getElementById("ordersList");
const ordersEmpty = document.getElementById("ordersEmpty");
const clearOrdersBtn = document.getElementById("clearOrdersBtn");

const adminLoginCard = document.getElementById("adminLoginCard");
const adminPanel = document.getElementById("adminPanel");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminPassword = document.getElementById("adminPassword");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

const foodForm = document.getElementById("foodForm");
const foodId = document.getElementById("foodId");
const foodName = document.getElementById("foodName");
const foodCategory = document.getElementById("foodCategory");
const foodPrice = document.getElementById("foodPrice");
const foodRating = document.getElementById("foodRating");
const foodEmoji = document.getElementById("foodEmoji");
const foodDescription = document.getElementById("foodDescription");
const saveFoodBtn = document.getElementById("saveFoodBtn");
const resetFoodFormBtn = document.getElementById("resetFoodFormBtn");
const adminFoodList = document.getElementById("adminFoodList");

function makeId() {
  return "id_" + Date.now() + "_" + Math.random().toString(16).slice(2);
}

function loadFoods() {
  const saved = localStorage.getItem(FOOD_KEY);
  if (!saved) {
    localStorage.setItem(FOOD_KEY, JSON.stringify(defaultFoods));
    return [...defaultFoods];
  }

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length ? parsed : [...defaultFoods];
  } catch {
    return [...defaultFoods];
  }
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function loadOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
}

function saveFoods() {
  localStorage.setItem(FOOD_KEY, JSON.stringify(foods));
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function saveOrders() {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function setPage(pageId) {
  pages.forEach(page => page.classList.toggle("active", page.id === pageId));
  document.querySelectorAll(".nav a").forEach(link => {
    link.classList.toggle("active", link.dataset.pageLink === pageId);
  });

  window.location.hash = pageId;
  nav.classList.remove("open");

  if (pageId === "cart") renderCart();
  if (pageId === "checkout") renderCheckoutSummary();
  if (pageId === "orders") renderOrders();
  if (pageId === "admin") renderAdminState();
}

function formatCurrency(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderCategories() {
  const categories = [...new Set(foods.map(food => food.category))].sort();

  categoryFilter.innerHTML = `<option value="">All Categories</option>` +
    categories.map(category => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join("");

  categoryPills.innerHTML = `<button class="pill ${activeCategory === "" ? "active" : ""}" data-category="">All</button>` +
    categories.map(category => `
      <button class="pill ${activeCategory === category ? "active" : ""}" data-category="${escapeHtml(category)}">
        ${escapeHtml(category)}
      </button>
    `).join("");

  document.querySelectorAll(".pill").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      categoryFilter.value = activeCategory;
      renderMenu();
    });
  });
}

function getFilteredFoods() {
  const query = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value || activeCategory;
  const sort = sortFilter.value;

  let filtered = foods.filter(food => {
    const matchesQuery =
      food.name.toLowerCase().includes(query) ||
      food.category.toLowerCase().includes(query) ||
      food.description.toLowerCase().includes(query);

    const matchesCategory = !category || food.category === category;
    return matchesQuery && matchesCategory;
  });

  if (sort === "low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "high") filtered.sort((a, b) => b.price - a.price);
  if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
  if (sort === "popular") filtered.sort((a, b) => b.popular - a.popular);

  return filtered;
}

function renderMenu() {
  renderCategories();
  document.getElementById("totalFoodItems").textContent = `${foods.length}+`;

  const filtered = getFilteredFoods();
  menuEmpty.style.display = filtered.length ? "none" : "block";

  foodGrid.innerHTML = filtered.map(food => `
    <article class="food-card">
      <div class="food-image">
        <span>${escapeHtml(food.emoji)}</span>
        <div class="rating">⭐ ${food.rating}</div>
      </div>
      <h3>${escapeHtml(food.name)}</h3>
      <p>${escapeHtml(food.description)}</p>
      <div class="food-meta">
        <span class="price">${formatCurrency(food.price)}</span>
        <button class="primary-btn" type="button" onclick="addToCart('${food.id}')">Add</button>
      </div>
    </article>
  `).join("");
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = count;
}

function addToCart(foodId) {
  const food = foods.find(item => item.id === foodId);
  if (!food) return;

  const existing = cart.find(item => item.id === foodId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: food.id, qty: 1 });
  }

  saveCart();
  updateCartCount();
  showToast(`${food.name} added to cart.`);
}

function changeQty(foodId, change) {
  const item = cart.find(cartItem => cartItem.id === foodId);
  if (!item) return;

  item.qty += change;
  if (item.qty <= 0) {
    cart = cart.filter(cartItem => cartItem.id !== foodId);
  }

  saveCart();
  renderCart();
  updateCartCount();
}

function removeFromCart(foodId) {
  cart = cart.filter(item => item.id !== foodId);
  saveCart();
  renderCart();
  updateCartCount();
  showToast("Item removed from cart.");
}

function getCartDetails() {
  const items = cart
    .map(cartItem => {
      const food = foods.find(foodItem => foodItem.id === cartItem.id);
      if (!food) return null;
      return {
        ...food,
        qty: cartItem.qty,
        lineTotal: food.price * cartItem.qty
      };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= 499 ? 0 : 40;
  const discount = couponApplied && subtotal >= 299 ? 50 : 0;
  const total = Math.max(0, subtotal + delivery - discount);

  return { items, subtotal, delivery, discount, total };
}

function renderCart() {
  const details = getCartDetails();
  const hasItems = details.items.length > 0;

  cartEmpty.style.display = hasItems ? "none" : "block";

  cartItems.innerHTML = details.items.map(item => `
    <article class="cart-item">
      <div class="cart-emoji">${escapeHtml(item.emoji)}</div>
      <div>
        <h3>${escapeHtml(item.name)}</h3>
        <p>${formatCurrency(item.price)} × ${item.qty} = <strong>${formatCurrency(item.lineTotal)}</strong></p>
      </div>
      <div class="qty-controls">
        <button type="button" onclick="changeQty('${item.id}', -1)">−</button>
        <strong>${item.qty}</strong>
        <button type="button" onclick="changeQty('${item.id}', 1)">+</button>
        <button class="small-btn delete" type="button" onclick="removeFromCart('${item.id}')">Remove</button>
      </div>
    </article>
  `).join("");

  subtotalAmount.textContent = formatCurrency(details.subtotal);
  deliveryAmount.textContent = formatCurrency(details.delivery);
  discountAmount.textContent = "-" + formatCurrency(details.discount);
  totalAmount.textContent = formatCurrency(details.total);
}

function renderCheckoutSummary() {
  const details = getCartDetails();

  checkoutSummary.innerHTML = details.items.map(item => `
    <div class="summary-line">
      <span>${escapeHtml(item.name)} × ${item.qty}</span>
      <strong>${formatCurrency(item.lineTotal)}</strong>
    </div>
  `).join("") + `
    <div class="summary-line"><span>Subtotal</span><strong>${formatCurrency(details.subtotal)}</strong></div>
    <div class="summary-line"><span>Delivery</span><strong>${formatCurrency(details.delivery)}</strong></div>
    <div class="summary-line"><span>Discount</span><strong>-${formatCurrency(details.discount)}</strong></div>
    <div class="summary-line"><span>Total</span><strong>${formatCurrency(details.total)}</strong></div>
  `;
}

function validateCheckout() {
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();

  document.querySelectorAll(".error").forEach(el => el.textContent = "");

  let valid = true;

  if (name.length < 3) {
    document.getElementById("nameError").textContent = "Name must be at least 3 characters.";
    valid = false;
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    document.getElementById("phoneError").textContent = "Enter valid 10 digit Indian mobile number.";
    valid = false;
  }

  if (address.length < 10) {
    document.getElementById("addressError").textContent = "Address must be at least 10 characters.";
    valid = false;
  }

  return valid;
}

function placeOrder(event) {
  event.preventDefault();

  const details = getCartDetails();
  if (!details.items.length) {
    showToast("Cart is empty.");
    setPage("menu");
    return;
  }

  if (!validateCheckout()) {
    showToast("Please fix checkout errors.");
    return;
  }

  const order = {
    id: "EWU-" + Date.now().toString().slice(-6),
    customer: {
      name: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("customerPhone").value.trim(),
      email: document.getElementById("customerEmail").value.trim(),
      address: document.getElementById("customerAddress").value.trim(),
      deliveryType: document.getElementById("deliveryType").value,
      paymentMethod: document.getElementById("paymentMethod").value
    },
    items: details.items,
    subtotal: details.subtotal,
    delivery: details.delivery,
    discount: details.discount,
    total: details.total,
    status: "Confirmed",
    date: new Date().toLocaleString()
  };

  orders.unshift(order);
  saveOrders();

  lastOrder = order;
  cart = [];
  couponApplied = false;
  couponInput.value = "";
  saveCart();
  updateCartCount();
  checkoutForm.reset();
  renderConfirmation(order);
  setPage("confirmation");
}

function renderConfirmation(order) {
  confirmationDetails.innerHTML = `
    <div class="confirmation-row"><span>Order ID</span><strong>${escapeHtml(order.id)}</strong></div>
    <div class="confirmation-row"><span>Name</span><strong>${escapeHtml(order.customer.name)}</strong></div>
    <div class="confirmation-row"><span>Phone</span><strong>${escapeHtml(order.customer.phone)}</strong></div>
    <div class="confirmation-row"><span>Delivery Type</span><strong>${escapeHtml(order.customer.deliveryType)}</strong></div>
    <div class="confirmation-row"><span>Payment</span><strong>${escapeHtml(order.customer.paymentMethod)}</strong></div>
    <div class="confirmation-row"><span>Total</span><strong>${formatCurrency(order.total)}</strong></div>
    <div class="confirmation-row"><span>Status</span><strong>${escapeHtml(order.status)}</strong></div>
  `;
}

function renderOrders() {
  ordersEmpty.style.display = orders.length ? "none" : "block";

  ordersList.innerHTML = orders.map(order => `
    <article class="order-card">
      <div>
        <h3>Order ${escapeHtml(order.id)}</h3>
        <p>${escapeHtml(order.customer.name)} • ${escapeHtml(order.date)}</p>
        <p>${order.items.map(item => `${escapeHtml(item.name)} × ${item.qty}`).join(", ")}</p>
        <p><strong>Total: ${formatCurrency(order.total)}</strong></p>
      </div>
      <span class="order-status">${escapeHtml(order.status)}</span>
    </article>
  `).join("");
}

function renderAdminState() {
  const loggedIn = sessionStorage.getItem(ADMIN_KEY) === "true";
  adminLoginCard.classList.toggle("hidden", loggedIn);
  adminPanel.classList.toggle("hidden", !loggedIn);

  if (loggedIn) renderAdminFoodList();
}

function validateFoodForm() {
  document.querySelectorAll("#foodForm .error").forEach(el => el.textContent = "");

  const errors = {};
  if (foodName.value.trim().length < 3) errors.foodName = "Food name is required.";
  if (foodCategory.value.trim().length < 2) errors.foodCategory = "Category is required.";
  if (Number(foodPrice.value) <= 0) errors.foodPrice = "Price must be greater than 0.";
  if (Number(foodRating.value) < 1 || Number(foodRating.value) > 5) errors.foodRating = "Rating must be between 1 and 5.";
  if (!foodEmoji.value.trim()) errors.foodEmoji = "Emoji/icon is required.";
  if (foodDescription.value.trim().length < 10) errors.foodDescription = "Description must be at least 10 characters.";

  Object.entries(errors).forEach(([key, value]) => {
    document.getElementById(key + "Error").textContent = value;
  });

  return Object.keys(errors).length === 0;
}

function saveFood(event) {
  event.preventDefault();

  if (!validateFoodForm()) return;

  const data = {
    id: foodId.value || makeId(),
    name: foodName.value.trim(),
    category: foodCategory.value.trim(),
    price: Number(foodPrice.value),
    rating: Number(foodRating.value),
    emoji: foodEmoji.value.trim(),
    description: foodDescription.value.trim(),
    popular: foodId.value ? foods.find(item => item.id === foodId.value)?.popular || 1 : 1
  };

  if (foodId.value) {
    foods = foods.map(item => item.id === foodId.value ? data : item);
    showToast("Food item updated.");
  } else {
    foods.unshift(data);
    showToast("Food item added.");
  }

  saveFoods();
  resetFoodForm();
  renderMenu();
  renderAdminFoodList();
}

function resetFoodForm() {
  foodForm.reset();
  foodId.value = "";
  saveFoodBtn.textContent = "Save Food";
  document.querySelectorAll("#foodForm .error").forEach(el => el.textContent = "");
}

function renderAdminFoodList() {
  adminFoodList.innerHTML = foods.map(food => `
    <article class="admin-food-item">
      <div class="cart-emoji">${escapeHtml(food.emoji)}</div>
      <div>
        <h3>${escapeHtml(food.name)}</h3>
        <p>${escapeHtml(food.category)} • ${formatCurrency(food.price)} • ⭐ ${food.rating}</p>
      </div>
      <div class="qty-controls">
        <button class="small-btn edit" type="button" onclick="editFood('${food.id}')">Edit</button>
        <button class="small-btn delete" type="button" onclick="deleteFood('${food.id}')">Delete</button>
      </div>
    </article>
  `).join("");
}

function editFood(id) {
  const food = foods.find(item => item.id === id);
  if (!food) return;

  foodId.value = food.id;
  foodName.value = food.name;
  foodCategory.value = food.category;
  foodPrice.value = food.price;
  foodRating.value = food.rating;
  foodEmoji.value = food.emoji;
  foodDescription.value = food.description;
  saveFoodBtn.textContent = "Update Food";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteFood(id) {
  const food = foods.find(item => item.id === id);
  if (!food) return;

  if (!confirm(`Delete ${food.name}?`)) return;

  foods = foods.filter(item => item.id !== id);
  cart = cart.filter(item => item.id !== id);
  saveFoods();
  saveCart();
  renderMenu();
  renderAdminFoodList();
  updateCartCount();
  showToast("Food item deleted.");
}

function resetDefaultMenu() {
  if (!confirm("Reset menu to default items?")) return;

  foods = [...defaultFoods].map(food => ({ ...food, id: makeId() }));
  cart = [];
  saveFoods();
  saveCart();
  renderMenu();
  updateCartCount();
  showToast("Default menu restored.");
}

navLinks.forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    setPage(link.dataset.pageLink);
  });
});

pageButtons.forEach(button => {
  button.addEventListener("click", () => setPage(button.dataset.pageButton));
});

menuToggle.addEventListener("click", () => nav.classList.toggle("open"));

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(THEME_KEY, next);
  themeToggle.textContent = next === "dark" ? "☀️ Light" : "🌙 Dark";
});

document.addEventListener("click", event => {
  if (window.innerWidth > 760) return;
  if (!nav.contains(event.target) && !menuToggle.contains(event.target)) {
    nav.classList.remove("open");
  }
});

searchInput.addEventListener("input", renderMenu);
sortFilter.addEventListener("change", renderMenu);
categoryFilter.addEventListener("change", () => {
  activeCategory = categoryFilter.value;
  renderMenu();
});

resetMenuBtn.addEventListener("click", resetDefaultMenu);

clearCartBtn.addEventListener("click", () => {
  if (!cart.length) return;
  if (!confirm("Clear all cart items?")) return;
  cart = [];
  couponApplied = false;
  saveCart();
  renderCart();
  updateCartCount();
  showToast("Cart cleared.");
});

applyCouponBtn.addEventListener("click", () => {
  const details = getCartDetails();
  if (couponInput.value.trim().toUpperCase() === "FOOD50" && details.subtotal >= 299) {
    couponApplied = true;
    renderCart();
    showToast("Coupon applied successfully.");
  } else {
    couponApplied = false;
    renderCart();
    showToast("Invalid coupon or minimum order not reached.");
  }
});

checkoutBtn.addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty.");
    return;
  }
  setPage("checkout");
});

checkoutForm.addEventListener("submit", placeOrder);

printBillBtn.addEventListener("click", () => window.print());

clearOrdersBtn.addEventListener("click", () => {
  if (!orders.length) return;
  if (!confirm("Clear all orders?")) return;
  orders = [];
  saveOrders();
  renderOrders();
  showToast("Orders cleared.");
});

adminLoginForm.addEventListener("submit", event => {
  event.preventDefault();

  if (adminPassword.value === ADMIN_PASSWORD) {
    sessionStorage.setItem(ADMIN_KEY, "true");
    adminPassword.value = "";
    showToast("Admin login successful.");
    renderAdminState();
  } else {
    showToast("Invalid admin password.");
  }
});

adminLogoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(ADMIN_KEY);
  renderAdminState();
});

foodForm.addEventListener("submit", saveFood);
resetFoodFormBtn.addEventListener("click", resetFoodForm);

window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.editFood = editFood;
window.deleteFood = deleteFood;

const savedTheme = localStorage.getItem(THEME_KEY) || "light";
document.documentElement.setAttribute("data-theme", savedTheme);
themeToggle.textContent = savedTheme === "dark" ? "☀️ Light" : "🌙 Dark";

renderMenu();
renderCart();
renderOrders();
updateCartCount();

const initialPage = window.location.hash.replace("#", "");
if (initialPage && document.getElementById(initialPage)) {
  setPage(initialPage);
}
