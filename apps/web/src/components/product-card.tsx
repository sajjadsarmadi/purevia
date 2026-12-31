import Link from "next/link";
import { apiBaseUrl, type Product } from "../lib/api";
import { Badge, Check, Price } from "./ui";

export function ProductCard({ product, selected, onToggleCompare, featured = false }: { product: Product; selected?: boolean; onToggleCompare?: () => void; featured?: boolean }) {
  const stockTone = product.stockStatus === "out_of_stock" ? "danger" : product.stockStatus === "low_stock" ? "warning" : "success";
  const stockLabel = product.stockStatus === "out_of_stock" ? "ناموجود" : product.stockStatus === "low_stock" ? "موجودی کم" : "موجود";
  return <article className={`${featured ? "featured-product-tile" : "product-card"} premium-product-card`} data-product-slug={product.slug}>
    <div className="product-image premium-product-image"><span className="product-image-index" aria-hidden="true">{product.primaryMediaId ? "01" : "PV"}</span>{product.primaryMediaId ? <img loading="lazy" src={`${apiBaseUrl}/api/v1/media/${product.primaryMediaId}`} alt={product.nameFa} /> : <span className="product-image-placeholder">PUREVIA</span>}</div>
    <div className="product-card-body"><div className="product-card-topline"><span className="product-meta">{product.brandNameFa || "برند ثبت نشده"}</span><span className="product-card-arrow" aria-hidden="true">↗</span></div><h3>{featured ? product.nameFa : <Link href={`/products/${product.slug}`}>{product.nameFa}</Link>}</h3><p>{product.shortDescription}</p><div className="product-footer"><Price value={product.priceMinor} currency={product.currency} /><Badge tone={stockTone}>{stockLabel}</Badge></div>{onToggleCompare && <Check label="مقایسه" checked={Boolean(selected)} onChange={onToggleCompare} />}</div>
  </article>;
}
