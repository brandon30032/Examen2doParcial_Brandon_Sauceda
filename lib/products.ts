import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

type ProductRow = {
  "category.code": string;
  "brand.code": string;
  value: string;
};

export type CategoryAverage = {
  category: string;
  averageValue: number;
};

export type BrandCount = {
  brand: string;
  quantity: number;
};

export type Analytics = {
  totalProducts: number;
  categoryAverages: CategoryAverage[];
  brandCounts: BrandCount[];
};

export function getProductAnalytics(): Analytics {
  const csvPath = path.join(process.cwd(), "data", "products.csv");
  const csvContent = fs.readFileSync(csvPath, "utf8");

  const products = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    trim: true,
  }) as ProductRow[];

  const categoryTotals = new Map<string, { total: number; count: number }>();
  const brandTotals = new Map<string, number>();

  for (const product of products) {
    const category = product["category.code"]?.trim() || "Sin categoría";
    const brand = product["brand.code"]?.trim() || "Sin marca";
    const value = Number(product.value);

    if (!Number.isFinite(value)) continue;

    const categoryData = categoryTotals.get(category) ?? { total: 0, count: 0 };
    categoryData.total += value;
    categoryData.count += 1;
    categoryTotals.set(category, categoryData);

    brandTotals.set(brand, (brandTotals.get(brand) ?? 0) + 1);
  }

  const categoryAverages = Array.from(categoryTotals.entries())
    .map(([category, data]) => ({
      category,
      averageValue: Number((data.total / data.count).toFixed(2)),
    }))
    .sort((a, b) => a.category.localeCompare(b.category, "es"));

  const brandCounts = Array.from(brandTotals.entries())
    .map(([brand, quantity]) => ({ brand, quantity }))
    .sort((a, b) => b.quantity - a.quantity);

  return {
    totalProducts: products.length,
    categoryAverages,
    brandCounts,
  };
}
