import { useEffect, useState, useCallback, useMemo } from 'react';
import { useCart } from '../../contexts/CartContext';
import { apiUrl } from '../../lib/apiBase';

type Product = {
  id?: number;
  productName: string;
  price: number;
  description?: string;
  category?: string;
  availability?: number;
  imageUrl?: string;
};

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

const svgPlaceholder = (label: string) => {
  const safe = (label || '').substring(0, 20).replace(/["&'<>]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">
    <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#e0e7ff"/><stop offset="100%" style="stop-color:#c7d2fe"/>
    </linearGradient></defs>
    <rect width="300" height="200" fill="url(#g)"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,Arial" font-size="13" fill="#6366f1">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const ITEMS_PER_PAGE = 12;

type Toast = { id: number; message: string; type: 'success' | 'error' };

export function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { addItem, items } = useCart();

  let toastId = 0;
  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500);
  }, []);

  const removeToast = (id: number) => setToasts(prev => prev.filter(t => t.id !== id));

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(apiUrl('catalog/products'));
        if (res.ok) setProducts(await res.json());
        else setProducts([]);
      } catch {
        setError('Không thể kết nối đến server. Kiểm tra backend đang chạy.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map(p => p.category).filter(Boolean))) as string[],
    [products]
  );

  const filtered = useMemo(() => products.filter(p => {
    const matchSearch = !search ||
      p.productName.toLowerCase().includes(search.toLowerCase()) ||
      (p.description || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = !selectedCategory || p.category === selectedCategory;
    return matchSearch && matchCat;
  }), [products, search, selectedCategory]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const cartProductIds = new Set(items.map(i => i.product.id));

  // Reset page when filter changes
  useEffect(() => { setPage(1); }, [search, selectedCategory]);

  const handleAddToCart = useCallback(
    (p: Product) => {
      addItem(p);
      showToast(`✓ Đã thêm "${p.productName}" vào giỏ hàng`);
    },
    [addItem, showToast]
  );

  return (
    <div className="animateFadeIn">
      {/* Toast container */}
      {toasts.length > 0 && (
        <div className="toastContainer">
          {toasts.map(t => (
            <div key={t.id} className={`toast toast${t.type === 'success' ? 'Success' : 'Error'}`}>
              <span className="toastIcon">{t.type === 'success' ? '✅' : '❌'}</span>
              <span>{t.message}</span>
              <button className="toastClose" onClick={() => removeToast(t.id)}>✕</button>
            </div>
          ))}
        </div>
      )}

      {/* Hero Banner */}
      <div className="shopHero">
        <div>
          <div className="shopHeroTitle">Chào mừng đến Rainbow Shop</div>
          <div className="shopHeroDesc">
            Khám phá bộ sưu tập sản phẩm đa dạng với giá tốt nhất. Miễn phí giao hàng cho mọi đơn hàng!
          </div>
        </div>
        <div className="shopHeroStats">
          <div className="shopHeroStat">
            <div className="shopHeroStatVal">{products.length}</div>
            <div className="shopHeroStatLabel">Sản phẩm</div>
          </div>
          <div className="shopHeroStat">
            <div className="shopHeroStatVal">{categories.length}</div>
            <div className="shopHeroStatLabel">Danh mục</div>
          </div>
          <div className="shopHeroStat">
            <div className="shopHeroStatVal">{items.length}</div>
            <div className="shopHeroStatLabel">Trong giỏ</div>
          </div>
        </div>
      </div>

      {/* Title + Toolbar */}
      <div className="shopToolbar">
        <input
          id="shop-search"
          className="shopSearchInput"
          placeholder="Tìm kiếm sản phẩm..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="shopCategoryTabs">
          <button
            id="cat-all"
            className={`catTab${!selectedCategory ? ' active' : ''}`}
            onClick={() => setSelectedCategory('')}
          >
            Tất cả
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              id={`cat-${cat}`}
              className={`catTab${selectedCategory === cat ? ' active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="errorBanner">{error}</div>}

      {/* Loading */}
      {loading && (
        <div className="shopLoadingGrid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="productCardSkeleton" />
          ))}
        </div>
      )}

      {/* Products */}
      {!loading && (
        <>
          <div className="shopResultMeta">
            Hiển thị {paginated.length} / {filtered.length} sản phẩm
            {selectedCategory ? ` trong "${selectedCategory}"` : ''}
            {search ? ` · tìm kiếm: "${search}"` : ''}
          </div>

          <div className="productsGrid">
            {paginated.map(p => {
              const inCart = p.id !== undefined && cartProductIds.has(p.id);
              const outOfStock = (p.availability ?? 1) <= 0;

              return (
                <div key={p.id} className={`productCard${inCart ? ' inCart' : ''}`}>
                  <div className="productImgWrapper">
                    <img
                      src={p.imageUrl || svgPlaceholder(p.productName)}
                      alt={p.productName}
                      className="productImg"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = svgPlaceholder(p.productName);
                      }}
                    />
                    {inCart && <div className="inCartBadge">✓ Trong giỏ</div>}
                    {outOfStock && <div className="outOfStockOverlay">Hết hàng</div>}
                  </div>

                  <div className="productInfo">
                    <div className="productName">{p.productName}</div>
                    {p.category && <div className="productCat">#{p.category}</div>}
                    {p.description && <div className="productDesc">{p.description}</div>}

                    <div className="productPriceRow">
                      <div className="productPrice">{toMoney(p.price)}</div>
                      {p.availability !== undefined && (
                        <div className={`stockLabel${outOfStock ? ' out' : ''}`}>
                          {outOfStock ? 'Hết hàng' : `Còn ${p.availability}`}
                        </div>
                      )}
                    </div>

                    <button
                      id={`add-cart-${p.id}`}
                      className={`btnAddCart${outOfStock ? ' disabled' : ''}`}
                      disabled={outOfStock}
                      onClick={() => !outOfStock && handleAddToCart(p)}
                    >
                      {inCart ? '+ Thêm nữa' : '🛒 Thêm vào giỏ'}
                    </button>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="emptyState" style={{ gridColumn: '1/-1' }}>
                <div className="emptyStateIcon">🔍</div>
                <div style={{ marginBottom: 12 }}>Không tìm thấy sản phẩm nào</div>
                <button className="btn" onClick={() => { setSearch(''); setSelectedCategory(''); }}>
                  Xem tất cả
                </button>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pageBtn"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  className={`pageBtn${page === p ? ' active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="pageBtn"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              >
                ›
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
