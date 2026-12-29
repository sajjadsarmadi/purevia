import Link from "next/link";
import { apiBaseUrl, type Product } from "../lib/api";

export function ProductCard({ product, selected, onToggleCompare }: { product: Product; selected?: boolean; onToggleCompare?: () => void }) {
  return <article className="product-card">
    <div className="product-image">{product.primaryMediaId ? <img src={`${apiBaseUrl}/api/v1/media/${product.primaryMediaId}`} alt={product.nameFa} /> : <span>PV</span>}</div>
    <div className="product-card-body"><span className="product-meta">{product.brandNameFa || "برند ثبت نشده"} · {product.categoryTitle || "دسته‌بندی نشده"}</span><h3><Link href={`/products/${product.slug}`}>{product.nameFa}</Link></h3><p>{product.shortDescription}</p><div className="product-footer"><strong>{product.priceMinor.toLocaleString("fa-IR")} {product.currency}</strong><span className={`stock stock-${product.stockStatus}`}>{product.stockStatus === "out_of_stock" ? "ناموجود" : product.stockStatus === "low_stock" ? "موجودی کم" : "موجود"}</span></div>{onToggleCompare && <label className="compare-check"><input type="checkbox" checked={Boolean(selected)} onChange={onToggleCompare} /> مقایسه</label>}</div>
  </article>;
}
