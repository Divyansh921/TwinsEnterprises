import { products } from "./products.js";

const imagePath = (filename) => encodeURIComponent(`products/${filename}`).replaceAll("%2F", "/");
const whatsappUrl = (product) => {
  const wholesalePrice = product.wholesalePrice ?? "Not listed in supplied catalogue; please confirm";
  const message = `Hello Twins Enterprise,

I am interested in the following product:

Product Name: ${product.name}
Wholesale Price: ${wholesalePrice}
Minimum Order Quantity: 50 pieces

Please share more details regarding availability and ordering.

Thank you.`;
  return `https://wa.me/919015763074?text=${encodeURIComponent(message)}`;
};
const categories = [...new Set(products.map((product) => product.category))];

const grid = document.querySelector("#product-grid");
const filters = document.querySelector("#category-filters");
const search = document.querySelector("#product-search");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const homeView = document.querySelector("#home-view");
const detailView = document.querySelector("#product-view");
const categoryOverview = document.querySelector("#category-overview");
let activeCategory = "All products";
let query = "";

function productCard(product) {
  const image = imagePath(product.image);
  const price = product.wholesalePrice ?? "Not listed in supplied catalogue";
  return `
    <article class="product-card">
      <a class="product-card-image" href="?product=${encodeURIComponent(product.id)}" aria-label="View ${product.name} details">
        <img src="${image}" alt="${product.name}" loading="lazy">
        <span class="card-view">View product <span aria-hidden="true">↗</span></span>
      </a>
      <div class="product-card-info">
        <div class="product-card-meta"><span>${product.category}</span><span aria-hidden="true">·</span><span>${product.material ?? "Details not listed"}</span></div>
        <h3><a href="?product=${encodeURIComponent(product.id)}">${product.name}</a></h3>
        <p class="product-card-description">${product.description}</p>
        <p class="product-card-price"><span>Wholesale price:</span> ${price}</p>
        <p class="product-card-moq">Minimum order: ${product.minimumOrderQuantity} pieces</p>
        <a class="card-inquiry" href="${whatsappUrl(product)}" target="_blank" rel="noopener noreferrer">Enquire Now <span aria-hidden="true">↗</span></a>
      </div>
    </article>`;
}

function renderCategoryOverview() {
  categoryOverview.innerHTML = categories.map((category, index) => `
    <a class="category-tile" href="#collection" data-category-link="${category}">
      <span class="category-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="category-name">${category}</span>
      <span class="category-arrow" aria-hidden="true">↗</span>
    </a>
  `).join("");
}

function renderFilters() {
  const filterCategories = ["All products", ...categories];
  filters.innerHTML = filterCategories.map((category) => `
    <button class="filter-button${category === activeCategory ? " is-active" : ""}" type="button" aria-pressed="${category === activeCategory}" data-category="${category}">${category}</button>
  `).join("");
}

function renderProducts() {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All products" || product.category === activeCategory;
    const searchable = `${product.name} ${product.category} ${product.description} ${product.material ?? ""} ${product.dimensions ?? ""}`.toLocaleLowerCase();
    return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
  grid.innerHTML = visibleProducts.map(productCard).join("");
  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`;
  emptyState.hidden = visibleProducts.length !== 0;
  grid.hidden = visibleProducts.length === 0;
}

function renderDetail(product) {
  document.title = `${product.name} | Twins Enterprises`;
  homeView.hidden = true;
  detailView.hidden = false;
  const price = product.wholesalePrice ?? "Not listed in supplied catalogue";
  const dimensions = product.dimensions
    ? `<div class="detail-spec"><dt>Dimensions</dt><dd>${product.dimensions}</dd></div>`
    : "";
  const material = product.material
    ? `<div class="detail-spec"><dt>Material</dt><dd>${product.material}</dd></div>`
    : "";

  detailView.innerHTML = `
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span><a href="./#collection">Collection</a><span aria-hidden="true">/</span><span aria-current="page">${product.name}</span></nav>
    <div class="detail-grid">
      <div class="detail-image"><img src="${imagePath(product.image)}" alt="${product.name}"></div>
      <div class="detail-content">
        <p class="eyebrow">${product.category}</p>
        <h1>${product.name}</h1>
        <p class="detail-description">${product.description}</p>
        <dl class="detail-specs">
          <div class="detail-spec"><dt>Wholesale price</dt><dd>${price}</dd></div>
          <div class="detail-spec"><dt>Minimum order</dt><dd>${product.minimumOrderQuantity} pieces</dd></div>
          ${dimensions}${material}
        </dl>
        <a class="button button-dark detail-cta" href="${whatsappUrl(product)}" target="_blank" rel="noopener noreferrer">Enquire Now on WhatsApp <span aria-hidden="true">↗</span></a>
        <p class="detail-contact-note">Ask us about this product and ordering.</p>
        <a class="back-link" href="./#collection">← Back to the collection</a>
      </div>
    </div>`;
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters();
  renderProducts();
});

search.addEventListener("input", () => {
  query = search.value;
  renderProducts();
});

categoryOverview.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-category-link]");
  if (!link) return;
  activeCategory = link.dataset.categoryLink;
  renderFilters();
  renderProducts();
});

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");
menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

renderCategoryOverview();
renderFilters();
renderProducts();
document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const productId = new URLSearchParams(window.location.search).get("product");
if (productId) {
  const product = products.find((entry) => entry.id === productId);
  if (product) {
    renderDetail(product);
  } else {
    document.title = "Product not found | Twins Enterprises";
    homeView.hidden = true;
    detailView.hidden = false;
    detailView.innerHTML = `<div class="not-found"><p class="eyebrow">PRODUCT NOT FOUND</p><h1>This product isn’t in the collection.</h1><a class="button button-dark" href="./#collection">Browse the collection <span aria-hidden="true">↗</span></a></div>`;
  }
}
