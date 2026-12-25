import { products } from "./products.js";

const imagePath = (filename) => encodeURIComponent(`products/${filename}`).replaceAll("%2F", "/");
const optimizedImageSet = (filename) => {
  const image = `products/optimized/${encodeURIComponent(filename.replace(/\.[^.]+$/, ""))}`;
  const fullWidth = filename.endsWith(".jpg") ? 1024 : 1200;
  return `${image}-480.webp 480w, ${image}-${fullWidth}.webp ${fullWidth}w`;
};
const cardImageSizes = "(max-width: 640px) calc((100vw - 50px) / 2), (max-width: 900px) min(370px, calc((100vw - 76px) / 2)), min(386px, calc((100vw - 132px) / 3))";
const displayWholesalePrice = (product) => product.wholesalePrice
  ? `₹${product.wholesalePrice.replace(/\/$/, "")} per piece`
  : "Custom quote";
const whatsappUrl = (product, quantity) => {
  const message = `Hello Twins Enterprise,

I am interested in placing an enquiry for the following product:

Product Name: ${product.name}
Wholesale Price: ${displayWholesalePrice(product)}
Quantity Required: ${quantity} Pieces

Please share further details regarding availability and ordering.

Thank you.`;
  return `https://wa.me/919015763074?text=${encodeURIComponent(message)}`;
};
const categories = [...new Set(products.map((product) => product.category))];

const grid = document.querySelector("#product-grid");
const filters = document.querySelector("#category-filters");
const search = document.querySelector("#product-search");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const loadMore = document.querySelector("#load-more-products");
const homeView = document.querySelector("#home-view");
const detailView = document.querySelector("#product-view");
const categoryOverview = document.querySelector("#category-overview");
let activeCategory = "All products";
let query = "";
let visibleLimit = 12;

function productCard(product) {
  const image = imagePath(product.image);
  return `
    <article class="product-card">
      <a class="product-card-image" href="?product=${encodeURIComponent(product.id)}" aria-label="View ${product.name} details">
        <picture>
          <source type="image/webp" srcset="${optimizedImageSet(product.image)}" sizes="${cardImageSizes}">
          <img src="${image}" alt="${product.name}" width="1200" height="1200" loading="lazy" decoding="async">
        </picture>
        <span class="card-view">View product <span aria-hidden="true">↗</span></span>
      </a>
      <div class="product-card-info">
        <div class="product-card-meta"><span>${product.category}</span><span aria-hidden="true">·</span><span>${product.material ?? "Details not listed"}</span></div>
        <h3><a href="?product=${encodeURIComponent(product.id)}">${product.name}</a></h3>
        <p class="product-card-description">${product.description}</p>
        <p class="product-card-price"><span>Wholesale Price:</span> ${displayWholesalePrice(product)}</p>
        <form class="product-enquiry card-enquiry" data-product-id="${product.id}">
          <label class="quantity-control">Enter Quantity (Pieces)<input type="number" min="${product.minimumOrderQuantity}" step="1" value="${product.minimumOrderQuantity}" required inputmode="numeric" aria-describedby="quantity-error-card-${product.id}"></label>
          <p class="quantity-error" id="quantity-error-card-${product.id}" role="alert" hidden>Please enter a whole quantity of at least ${product.minimumOrderQuantity} pieces.</p>
          <button class="card-inquiry" type="submit">Enquire Now <span aria-hidden="true">↗</span></button>
        </form>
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
  grid.innerHTML = visibleProducts.slice(0, visibleLimit).map(productCard).join("");
  resultCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "product" : "products"}`;
  emptyState.hidden = visibleProducts.length !== 0;
  grid.hidden = visibleProducts.length === 0;
  loadMore.hidden = visibleProducts.length === 0 || visibleLimit >= visibleProducts.length;
}

const SITE_ORIGIN = "https://twinsenterprises.com.cv";

function setMetaTag(selector, attr, name, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function updatePageMeta({ title, description, url, image, imageAlt, type = "website", robots = "index, follow" }) {
  document.title = title;
  setMetaTag('meta[name="description"]', "name", "description", description);
  setMetaTag('meta[name="robots"]', "name", "robots", robots);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    document.head.appendChild(canonical);
  }
  canonical.setAttribute("href", url);
  setMetaTag('meta[property="og:type"]', "property", "og:type", type);
  setMetaTag('meta[property="og:url"]', "property", "og:url", url);
  setMetaTag('meta[property="og:title"]', "property", "og:title", title);
  setMetaTag('meta[property="og:description"]', "property", "og:description", description);
  setMetaTag('meta[property="og:image"]', "property", "og:image", image);
  setMetaTag('meta[property="og:image:alt"]', "property", "og:image:alt", imageAlt);
  setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
  setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", description);
  setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", image);
  setMetaTag('meta[name="twitter:image:alt"]', "name", "twitter:image:alt", imageAlt);
  document.head.querySelector('meta[property="og:image:width"]')?.remove();
  document.head.querySelector('meta[property="og:image:height"]')?.remove();
}

function injectProductSchema(product, productUrl, productImageUrl) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.id.toUpperCase(),
    category: product.category,
    description: product.description,
    image: productImageUrl,
    url: productUrl,
    brand: {
      "@type": "Brand",
      name: "Twins Enterprises"
    }
  };
  if (product.material) {
    schema.material = product.material;
  }
  if (product.wholesalePrice) {
    schema.offers = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: product.wholesalePrice.replace(/\/$/, ""),
      availability: "https://schema.org/InStock",
      seller: {
        "@id": `${SITE_ORIGIN}/#organization`
      }
    };
  }
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "product-jsonld";
  script.textContent = JSON.stringify(schema);
  document.head.querySelector("#product-jsonld")?.remove();
  document.head.appendChild(script);
}

function renderDetail(product) {
  const productUrl = `${SITE_ORIGIN}/?product=${encodeURIComponent(product.id)}`;
  const productImageUrl = `${SITE_ORIGIN}/${imagePath(product.image)}`;
  const metaDescription = `${product.name} (${product.category}${product.material ? `, ${product.material}` : ""}). ${product.description} Wholesale: ${displayWholesalePrice(product)}.`;
  updatePageMeta({
    title: `${product.name} | Twins Enterprises`,
    description: metaDescription,
    url: productUrl,
    image: productImageUrl,
    imageAlt: product.name,
    type: "product"
  });
  injectProductSchema(product, productUrl, productImageUrl);
  homeView.hidden = true;
  detailView.hidden = false;
  const price = displayWholesalePrice(product);
  const dimensions = product.dimensions
    ? `<div class="detail-spec"><dt>Dimensions (in.)</dt><dd>${product.dimensions}<small>All values are in inches</small></dd></div>`
    : "";
  const material = product.material
    ? `<div class="detail-spec"><dt>Material</dt><dd>${product.material}</dd></div>`
    : "";

  detailView.innerHTML = `
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span><a href="./#collection">Collection</a><span aria-hidden="true">/</span><span aria-current="page">${product.name}</span></nav>
    <div class="detail-grid">
      <div class="detail-image"><picture><source type="image/webp" srcset="${optimizedImageSet(product.image)}" sizes="(max-width: 640px) calc(100vw - 54px), (max-width: 900px) min(370px, calc((100vw - 96px) / 2)), 560px"><img src="${imagePath(product.image)}" alt="${product.name}" width="1200" height="1200" loading="eager" decoding="async" fetchpriority="high"></picture></div>
      <div class="detail-content">
        <p class="eyebrow">${product.category}</p>
        <h1>${product.name}</h1>
        <p class="detail-description">${product.description}</p>
        <dl class="detail-specs">
          <div class="detail-spec"><dt>Wholesale Price</dt><dd>${price}</dd></div>
          ${dimensions}${material}
        </dl>
        <form class="product-enquiry detail-enquiry" data-product-id="${product.id}">
          <label class="quantity-control">Enter Quantity (Pieces)<input type="number" min="${product.minimumOrderQuantity}" step="1" value="${product.minimumOrderQuantity}" required inputmode="numeric" aria-describedby="quantity-error-detail-${product.id}"></label>
          <p class="quantity-error" id="quantity-error-detail-${product.id}" role="alert" hidden>Please enter a whole quantity of at least ${product.minimumOrderQuantity} pieces.</p>
          <button class="button button-dark detail-cta" type="submit">Enquire Now on WhatsApp <span aria-hidden="true">↗</span></button>
        </form>
        <p class="detail-contact-note">Ask us about this product and ordering.</p>
        <a class="back-link" href="./#collection">← Back to the collection</a>
      </div>
    </div>`;
}

function handleProductEnquiry(event) {
  const form = event.target.closest("form[data-product-id]");
  if (!form) return;
  event.preventDefault();

  const product = products.find((entry) => entry.id === form.dataset.productId);
  if (!product) {
    throw new Error(`Product not found for enquiry: ${form.dataset.productId}`);
  }
  const input = form.querySelector('input[type="number"]');
  const error = form.querySelector(".quantity-error");
  const quantity = Number(input.value);
  const isValid = isValidQuantity(product, quantity);
  input.setCustomValidity(isValid ? "" : quantityErrorMessage(product));
  error.hidden = isValid;
  input.setAttribute("aria-invalid", String(!isValid));
  if (!isValid) {
    input.reportValidity();
    return;
  }

  window.open(whatsappUrl(product, quantity), "_blank", "noopener,noreferrer");
}

function isValidQuantity(product, quantity) {
  return Number.isFinite(quantity) && Number.isInteger(quantity) && quantity >= product.minimumOrderQuantity;
}

function quantityErrorMessage(product) {
  return `Please enter a whole quantity of at least ${product.minimumOrderQuantity} pieces.`;
}

function handleInvalidQuantity(event) {
  const input = event.target;
  if (!input.matches('input[type="number"]')) return;
  const form = input.closest("form[data-product-id]");
  if (!form) return;
  const product = products.find((entry) => entry.id === form.dataset.productId);
  if (!product) {
    throw new Error(`Product not found for enquiry: ${form.dataset.productId}`);
  }
  form.querySelector(".quantity-error").hidden = false;
  input.setAttribute("aria-invalid", "true");
  input.setCustomValidity(quantityErrorMessage(product));
}

function clearQuantityError(event) {
  const input = event.target;
  if (!input.matches('input[type="number"]')) return;
  const form = input.closest("form[data-product-id]");
  if (!form) return;
  const product = products.find((entry) => entry.id === form.dataset.productId);
  if (!product) {
    throw new Error(`Product not found for enquiry: ${form.dataset.productId}`);
  }
  const quantity = Number(input.value);
  if (!isValidQuantity(product, quantity)) return;
  input.setCustomValidity("");
  input.setAttribute("aria-invalid", "false");
  form.querySelector(".quantity-error").hidden = true;
}

grid.addEventListener("submit", handleProductEnquiry);
detailView.addEventListener("submit", handleProductEnquiry);
grid.addEventListener("invalid", handleInvalidQuantity, true);
detailView.addEventListener("invalid", handleInvalidQuantity, true);
grid.addEventListener("input", clearQuantityError);
detailView.addEventListener("input", clearQuantityError);

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  visibleLimit = 12;
  renderFilters();
  renderProducts();
});

search.addEventListener("input", () => {
  query = search.value;
  visibleLimit = 12;
  renderProducts();
});

categoryOverview.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-category-link]");
  if (!link) return;
  activeCategory = link.dataset.categoryLink;
  visibleLimit = 12;
  renderFilters();
  renderProducts();
});

loadMore.addEventListener("click", () => {
  visibleLimit += 12;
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
    updatePageMeta({
      title: "Product Not Found | Twins Enterprises",
      description: "This product isn’t in the Twins Enterprises collection. Browse our CNC-crafted décor catalogue instead.",
      url: `${SITE_ORIGIN}/`,
      image: `${SITE_ORIGIN}/logo/logo%201.jpeg`,
      imageAlt: "Twins Enterprises logo",
      robots: "noindex, follow"
    });
    homeView.hidden = true;
    detailView.hidden = false;
    detailView.innerHTML = `<div class="not-found"><p class="eyebrow">PRODUCT NOT FOUND</p><h1>This product isn’t in the collection.</h1><a class="button button-dark" href="./#collection">Browse the collection <span aria-hidden="true">↗</span></a></div>`;
  }
}
