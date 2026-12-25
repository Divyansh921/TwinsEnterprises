const response = await fetch("./products/new/catalog.json");
if (!response.ok) {
  throw new Error(`Unable to load the product catalogue (${response.status}).`);
}

const catalogue = await response.json();

const formatDimensions = (value) => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return /inch(es)?/i.test(trimmed) ? trimmed : `${trimmed} inch`;
};

export const products = Object.entries(catalogue).map(([sku, item]) => ({
  id: sku.toLowerCase(),
  name: item.title,
  category: item.category,
  image: sku === "SKU-037" ? "product-(37).png" : item.image_file,
  description: item.description,
  wholesalePrice: item["Wholesale price"] && item["Wholesale price"].toUpperCase() !== "NA"
    ? item["Wholesale price"]
    : null,
  dimensions: formatDimensions(item["dimensions(l x b x h) or Diameter"]),
  material: item.material || null,
  minimumOrderQuantity: 50
}));
