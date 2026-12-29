import Link from "next/link";
import { apiBaseUrl, type Product } from "../lib/api";
import { Badge, Check, Price } from "./ui";

export function ProductCard({ product, selected, onToggleCompare }: { product: Product; selected?: boolean; onToggleCompare?: () => void }) {
  return <article className="product-card">
    <div className="product-image">{product.primaryMediaId ? <img src={`${apiBaseUrl}/api/v1/media/${product.primaryMediaId}`} alt={product.nameFa} /> : <span>PV</span>}</div>
    <div className="product-card-body"><span className="product-meta">{product.brandNameFa || "برند ثبت نشده"} · {product.categoryTitle || "دسته‌بندی نشده"}</span><h3><Link href={`/products/${product.slug}`}>{product.nameFa}</Link></h3><p>{product.shortDescription}</p><div className="product-footer"><Price value={product.priceMinor} currency={product.currency} /><Badge tone={product.stockStatus === "out_of_stock" ? "danger" : product.stockStatus === "low_stock" ? "warning" : "success"}>{product.stockStatus === "out_of_stock" ? "ناموجود" : product.stockStatus === "low_stock" ? "موجودی کم" : "موجود"}</Badge></div>{onToggleCompare && <Check label="مقایسه" checked={Boolean(selected)} onChange={onToggleCompare} />}</div>
  </article>;
}
