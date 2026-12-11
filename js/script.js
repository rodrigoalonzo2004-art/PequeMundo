// Lista de productos de ejemplo de la tienda.
// En una siguiente etapa, esta información puede guardarse en un archivo JSON.
const products = [
  { id: 1, name: "Polo Mini Explorer", category: "Polos", price: 29.90, label: "Más vendido", image: "images/polo-mini-explorer.jpg" },
  { id: 2, name: "Polo Blue Sky", category: "Polos", price: 32.90, label: "Nuevo", image: "images/polo-blue-sky.jpg" },
  { id: 3, name: "Conjunto Little Star", category: "Conjuntos", price: 59.90, label: "Favorito", image: "images/conjunto-little-star.jpg" },
  { id: 4, name: "Conjunto Adventure", category: "Conjuntos", price: 64.90, label: "Nuevo", image: "images/conjunto-adventure.jpg" },
  { id: 5, name: "Gorra Sunny", category: "Accesorios", price: 24.90, label: "Oferta", image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=700&q=80" },
  { id: 6, name: "Mochila Peque", category: "Accesorios", price: 39.90, label: "Nuevo", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80" },
  { id: 7, name: "Polo Play Day", category: "Polos", price: 27.90, label: "Cómodo", image: "images/polo-play-day.jpg" },
  { id: 8, name: "Conjunto Blue Mood", category: "Conjuntos", price: 69.90, label: "Especial", image: "images/conjunto-blue-mood.jpg" }
];

// Variables principales de la página.
let cart = [];
let activeFilter = "Todos";

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const emptyMessage = document.getElementById("emptyMessage");
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

// Convierte el texto a minúsculas y elimina las tildes para facilitar la búsqueda.
function normalizeText(text) {
  return text
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Muestra los productos que coinciden con la categoría y la búsqueda.
function renderProducts() {
  const search = normalizeText(searchInput.value.trim());

  const filteredProducts = products.filter(function (product) {
    const matchesCategory = activeFilter === "Todos" || product.category === activeFilter;
    const productInformation = normalizeText(
      product.name + " " + product.category + " " + product.label
    );
    const matchesSearch = productInformation.includes(search);

    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = filteredProducts.map(function (product) {
    return `
      <article class="product-card">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          <span class="product-label">${product.label}</span>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <h3>${product.name}</h3>
          <div class="product-bottom">
            <span class="product-price">S/ ${product.price.toFixed(2)}</span>
            <button class="add-button" data-add="${product.id}" type="button">+ Agregar</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  emptyMessage.hidden = filteredProducts.length > 0;
  if (filteredProducts.length === 0 && search !== "") {
    emptyMessage.textContent = `No encontramos productos para "${searchInput.value}". Prueba con otro nombre o categoría.`;
  } else {
    emptyMessage.textContent = "No hay productos en esta categoría por el momento.";
  }
}

// Actualiza la cantidad, el total y los productos del carrito.
function updateCart() {
  let totalProducts = 0;
  let totalPrice = 0;

  cart.forEach(function (item) {
    totalProducts += item.quantity;
    totalPrice += item.price * item.quantity;
  });

  document.getElementById("cartCount").textContent = totalProducts;
  document.getElementById("cartTotal").textContent = `S/ ${totalPrice.toFixed(2)}`;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Tu carrito está esperando una aventura 💙</p>';
    return;
  }

  cartItems.innerHTML = cart.map(function (item) {
    return `
      <div class="cart-item">
        <div class="cart-product-info">
          <strong>${item.name}</strong>
          <small>${item.quantity} × S/ ${item.price.toFixed(2)}</small>
          <div class="quantity-controls">
            <button class="quantity-button" data-decrease="${item.id}" type="button" aria-label="Disminuir cantidad de ${item.name}">−</button>
            <span>${item.quantity}</span>
            <button class="quantity-button" data-increase="${item.id}" type="button" aria-label="Aumentar cantidad de ${item.name}">+</button>
          </div>
        </div>
        <button class="remove-item" data-remove="${item.id}" type="button">Quitar</button>
      </div>
    `;
  }).join("");
}

// Agrega un producto o aumenta su cantidad si ya está en el carrito.
function addToCart(id) {
  const product = products.find(function (item) {
    return item.id === id;
  });

  if (!product) {
    return;
  }

  const existingProduct = cart.find(function (item) {
    return item.id === id;
  });

  if (existingProduct) {
    existingProduct.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
}

// Abre y cierra el panel del carrito.
function openCart() {
  cartOverlay.classList.add("open");
  cartOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-is-open");
  document.getElementById("closeCart").focus();
}

function closeCart() {
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-is-open");
  document.getElementById("cartButton").focus();
}

// Cambia la categoría cuando se selecciona uno de los filtros.
document.getElementById("filterButtons").addEventListener("click", function (event) {
  const button = event.target.closest("[data-filter]");

  if (!button) {
    return;
  }

  activeFilter = button.dataset.filter;
  searchInput.value = "";

  document.querySelectorAll(".filter-btn").forEach(function (filterButton) {
    filterButton.classList.toggle("active", filterButton === button);
  });

  renderProducts();
});

// Las tarjetas de categorías llevan al catálogo con el filtro correspondiente.
document.querySelectorAll(".category-card").forEach(function (button) {
  button.addEventListener("click", function () {
    activeFilter = button.dataset.category;
    searchInput.value = "";

    document.querySelectorAll(".filter-btn").forEach(function (filterButton) {
      filterButton.classList.toggle("active", filterButton.dataset.filter === activeFilter);
    });

    renderProducts();
    document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
  });
});

// Detecta los clics en los botones Agregar del catálogo.
productGrid.addEventListener("click", function (event) {
  const button = event.target.closest("[data-add]");

  if (button) {
    addToCart(Number(button.dataset.add));
  }
});

// Controla las cantidades y permite quitar productos del carrito.
cartItems.addEventListener("click", function (event) {
  const increaseButton = event.target.closest("[data-increase]");
  const decreaseButton = event.target.closest("[data-decrease]");
  const removeButton = event.target.closest("[data-remove]");

  if (increaseButton) {
    addToCart(Number(increaseButton.dataset.increase));
    return;
  }

  if (decreaseButton) {
    const productId = Number(decreaseButton.dataset.decrease);
    const product = cart.find(function (item) {
      return item.id === productId;
    });

    if (product) {
      product.quantity -= 1;

      if (product.quantity === 0) {
        cart = cart.filter(function (item) {
          return item.id !== productId;
        });
      }

      updateCart();
    }
    return;
  }

  if (removeButton) {
    const productId = Number(removeButton.dataset.remove);
    cart = cart.filter(function (item) {
      return item.id !== productId;
    });
    updateCart();
  }
});

// El buscador revisa todos los productos mientras se escribe.
searchInput.addEventListener("input", function () {
  activeFilter = "Todos";

  document.querySelectorAll(".filter-btn").forEach(function (button) {
    button.classList.toggle("active", button.dataset.filter === "Todos");
  });

  renderProducts();
});

// Eventos para abrir, cerrar y consultar el carrito.
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);

cartOverlay.addEventListener("click", function (event) {
  if (event.target === cartOverlay) {
    closeCart();
  }
});

document.getElementById("checkoutButton").addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Agrega al menos un producto antes de continuar.");
    return;
  }

  let detail = "";
  let total = 0;

  cart.forEach(function (item) {
    detail += `${item.name} x${item.quantity}, `;
    total += item.price * item.quantity;
  });

  detail = detail.slice(0, -2);
  const message = encodeURIComponent(
    `Hola PequeMundo, deseo consultar por: ${detail}. Total referencial: S/ ${total.toFixed(2)}`
  );

  window.open(`https://wa.me/51902500081?text=${message}`, "_blank", "noopener");
});

// Menú desplegable para celulares.
menuToggle.addEventListener("click", function () {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
});

mainNav.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  });
});

// Permite cerrar el carrito con la tecla Escape.
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && cartOverlay.classList.contains("open")) {
    closeCart();
  }
});

// Carga inicial del catálogo y del carrito vacío.
renderProducts();
updateCart();
