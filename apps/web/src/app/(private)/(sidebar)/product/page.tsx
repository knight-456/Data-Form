"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  Package,
  Plus,
  Search,
  DollarSign,
  Boxes,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  X,
  Tag,
  ShoppingBag,
  Trash2,
  Download,
  Minus,
} from "lucide-react";
import { IProduct, TProductStatus } from "@repo/db";
import { btlApiFetch } from "@/lib/btl-api";

export default function ProductsPage() {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("SaaS Suite");
  const [price, setPrice] = useState(499);
  const [stock, setStock] = useState(50);
  const [status, setStatus] = useState<TProductStatus>("IN_STOCK");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await btlApiFetch<{ success: true; products: IProduct[] }>("/products");
      setProducts(data.products);
    } catch (err) {
      console.error("[BTL Products Error]:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;

    try {
      const data = await btlApiFetch<{ success: true; product: IProduct }>("/products", {
        method: "POST",
        body: JSON.stringify({
          name,
          sku,
          category,
          price: Number(price),
          stock: Number(stock),
          status,
        }),
      });

      setProducts((prev) => [data.product, ...prev]);
      setName("");
      setSku("");
      setModalOpen(false);
      toast.success("Product added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add product.");
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const previous = products;
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    try {
      await btlApiFetch(`/products/${productId}`, { method: "DELETE" });
      toast.success("Product deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete product.");
      setProducts(previous);
    }
  };

  const handleAdjustStock = async (product: IProduct, delta: number) => {
    const nextStock = Math.max(0, product.stock + delta);
    try {
      const data = await btlApiFetch<{ success: true; product: IProduct }>(
        `/products/${product.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ stock: nextStock }),
        }
      );
      setProducts((prev) => prev.map((p) => (p.id === product.id ? data.product : p)));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update stock.");
    }
  };

  const handleExportCsv = () => {
    const header = ["ID", "Name", "SKU", "Category", "Price", "Stock", "Status"];
    const rows = filteredProducts.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      p.sku,
      `"${p.category.replace(/"/g, '""')}"`,
      p.price,
      p.stock,
      p.status,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `btl-products-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "ALL" || p.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (s: TProductStatus) => {
    switch (s) {
      case "IN_STOCK":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "LOW_STOCK":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default:
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }
  };

  const totalRevenue = products.reduce((acc, p) => acc + p.price * p.stock, 0);
  const lowStockCount = products.filter((p) => p.status === "LOW_STOCK").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-[28px] bg-gradient-to-r from-brand/10 via-muted/40 to-indigo-950/20 border border-border/60 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-brand text-primary-foreground flex items-center justify-center font-black shadow-lg shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              BTL Products
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-brand/20 text-brand border border-brand/30">
                Inventory Suite
              </span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground mt-0.5">
              SaaS product catalog, inventory tracking, license management & revenue analytics
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-card hover:bg-muted text-foreground border border-border/60 font-bold text-xs transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-brand text-primary-foreground font-bold text-xs shadow-lg hover:scale-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Inventory Metric Scorecards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Total Catalog Value</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-foreground">${totalRevenue.toLocaleString()}</div>
          <p className="text-[11px] text-muted-foreground font-medium">Combined license & hardware valuation</p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Active Products</span>
            <Boxes className="w-4 h-4 text-brand" />
          </div>
          <div className="text-2xl font-black text-foreground">{products.length} Products</div>
          <p className="text-[11px] text-muted-foreground font-medium">Shipped SaaS & enterprise connectors</p>
        </div>

        <div className="p-5 rounded-[22px] bg-card border border-border/40 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span>Low Stock Warnings</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{lowStockCount} Products</div>
          <p className="text-[11px] text-muted-foreground font-medium">Licenses requiring restock</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {["ALL", "IN_STOCK", "LOW_STOCK"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedStatus(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedStatus === st
                  ? "bg-brand text-primary-foreground shadow-md"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted border border-border/40"
              }`}
            >
              {st === "ALL" ? "All Products" : st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search SKU or Product..."
            className="pl-9 pr-4 py-2 rounded-xl bg-card border border-border/50 text-xs font-medium text-foreground focus:outline-none focus:border-brand w-64"
          />
        </div>
      </div>

      {/* Products Inventory Table */}
      <div className="rounded-[22px] bg-card border border-border/40 overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs font-medium">
          <thead className="bg-muted/40 border-b border-border/40 text-muted-foreground font-bold">
            <tr>
              <th className="p-4">Product Name</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs font-bold text-muted-foreground animate-pulse">
                  Loading Products Inventory...
                </td>
              </tr>
            ) : filteredProducts.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-bold text-foreground flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-brand/10 text-brand">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <span>{p.name}</span>
                </td>
                <td className="p-4 text-muted-foreground font-mono">{p.sku}</td>
                <td className="p-4 text-muted-foreground">{p.category}</td>
                <td className="p-4 font-bold text-foreground">${p.price}</td>
                <td className="p-4">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(p, -1)}
                      className="p-1 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Decrease stock"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-foreground min-w-[3.5rem] text-center">
                      {p.stock} units
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAdjustStock(p, 1)}
                      className="p-1 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Increase stock"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </td>
                <td className="p-4">
                  <span className={`text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${getStatusBadge(p.status)}`}>
                    {p.status.replace("_", " ")}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Delete product"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADD PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-card border border-border/80 rounded-[28px] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Package className="w-4 h-4 text-brand" /> Add Product to BTL Inventory
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="space-y-3 text-xs font-medium">
              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">Product Name:</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Winish Trends E-Commerce License"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div>
                <label className="block text-muted-foreground uppercase font-bold mb-1">SKU Code:</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="SKU-WT-TRENDS"
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Price ($):</label>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-muted-foreground uppercase font-bold mb-1">Initial Stock:</label>
                  <input
                    type="number"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border/50 text-foreground focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-brand text-primary-foreground font-bold hover:bg-brand/90 transition-all cursor-pointer shadow-md mt-2"
              >
                Save Product
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}