// A small shop page for the README demo and the store screenshots.
// scripts/record-demo.mjs builds and records it.
import React from "react";
import { createRoot } from "react-dom/client";

const h = React.createElement;

function Logo() {
	return h("strong", { className: "logo" }, "Northwind");
}

function SearchBar() {
	return h("input", { className: "search", placeholder: "Search products" });
}

function Header() {
	return h("header", null, h(Logo), h(SearchBar));
}

function PriceTag({ amount }) {
	return h("span", { className: "price" }, `$${amount}`);
}

function AddToCartButton() {
	return h("button", { className: "add" }, "Add to cart");
}

function ProductCard({ product }) {
	return h(
		"article",
		{ className: "card", "data-demo": product.id },
		h("div", { className: "thumb", style: { background: product.color } }),
		h("h3", null, product.name),
		h("div", { className: "row" }, h(PriceTag, { amount: product.price }), h(AddToCartButton)),
	);
}

function ProductGrid() {
	const products = [
		{ id: "lamp", name: "Desk lamp", price: 48, color: "#fde68a" },
		{ id: "chair", name: "Oak chair", price: 129, color: "#bbf7d0" },
		{ id: "mug", name: "Stone mug", price: 18, color: "#bfdbfe" },
	];
	return h("section", { className: "grid" }, products.map((p) => h(ProductCard, { key: p.id, product: p })));
}

function ShopPage() {
	return h("div", { className: "page" }, h(Header), h(ProductGrid));
}

createRoot(document.getElementById("root")).render(h(ShopPage));
