import { useEffect, useRef, useState } from 'react';
import './dashboard.css';

type Product = {
  id: number;
  productName: string;
  price: number;
  discription?: string;
  category?: string;
  availability?: number;
  imageUrl?: string;
};

type Page = 'dashboard' | 'products' | 'cart' | 'payment';

type CartItem = Product & { quantity: number };

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

const getErrorMessage = async (res: Response) => {
  try {
    const data = await res.json();
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    return JSON.stringify(data);
  } catch {
    return await res.text();
  }
};

const svgPlaceholder = (label: string) => {
  const safe = label
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#aa3bff" stop-opacity="0.35"/>
        <stop offset="1" stop-color="#c084fc" stop-opacity="0.15"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="240" height="180" rx="14" fill="url(#g)" stroke="#c084fc" stroke-opacity="0.6"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="16" fill="#08060d" opacity="0.9">${safe}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const NAV_ITEMS: { key: Page; label: string; icon: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: '📊' },
  { key: 'products', label: 'Products', icon: '👗' },
  { key: 'cart', label: 'Cart', icon: '🛒' },
  { key: 'payment', label: 'Payment', icon: '💳' },
];

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(false);
  const [productError, setProductError] = useState<string>('');
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      setProductError('');
      try {
        const res = await fetch(`/api/catalog/products`);
        if (!res.ok) {
          if (res.status === 404) {
            setProducts([]);
            return;
          }
          throw new Error(await getErrorMessage(res));
        }
        const data = (await res.json()) as Product[];
        setProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        setProductError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  const handleUpload = async (productId: number, file: File) => {
    setUploadingId(productId);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`/api/catalog/admin/products/${productId}/image`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const msg = await getErrorMessage(res);
        alert('Upload thất bại: ' + msg);
        return;
      }

      const updated = (await res.json()) as Product;
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, imageUrl: updated.imageUrl } : p))
      );
    } catch (e) {
      alert('Upload thất bại: ' + (e instanceof Error ? e.message : String(e)));
    } finally {
      setUploadingId(null);
    }
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // ─── Page renderers ───

  const renderDashboard = () => (
    <>
      <div className="topbar">
        <div className="title">📊 Dashboard</div>
        <div className="topMeta">{products.length} sản phẩm</div>
      </div>

      <div className="summaryRow">
        <div className="miniCard">
          <div className="miniTitle">Tổng sản phẩm</div>
          <div className="miniValue">{products.length}</div>
        </div>
        <div className="miniCard">
          <div className="miniTitle">Giỏ hàng</div>
          <div className="miniValue">{cartCount} món</div>
        </div>
        <div className="miniCard">
          <div className="miniTitle">Tổng giỏ hàng</div>
          <div className="miniValue">{toMoney(cartTotal)}</div>
        </div>
      </div>

      <section className="card">
        <h2>Sản phẩm mới nhất</h2>
        {productError ? <div className="error">{productError}</div> : null}
        <div className="products">
          {products.slice(0, 4).map((p) => (
            <div key={p.id} className="product">
              <img
                className="pimg"
                alt={p.productName}
                src={p.imageUrl || svgPlaceholder((p.productName ?? p.category ?? 'Product').trim())}
              />
              <div className="pmeta">
                <div className="pname">{p.productName}</div>
                <div className="pcat">{p.category ?? '-'}</div>
                <div className="pprice">{toMoney(p.price)}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const renderProducts = () => (
    <>
      <div className="topbar">
        <div className="title">👗 Tất cả sản phẩm</div>
        <div className="topMeta">{products.length} sản phẩm</div>
      </div>

      <section className="card">
        {productError ? <div className="error">{productError}</div> : null}
        <div className="products">
          {products.map((p) => (
            <div key={p.id} className="product">
              <img
                className="pimg"
                alt={p.productName}
                src={p.imageUrl || svgPlaceholder((p.productName ?? p.category ?? 'Product').trim())}
              />
              <div className="pmeta">
                <div className="pname">{p.productName}</div>
                <div className="pcat">{p.category ?? '-'}</div>
                <div className="pprice">{toMoney(p.price)}</div>
                <div className="pactions">
                  <button className="uploadBtn" onClick={() => addToCart(p)}>
                    🛒 Thêm giỏ
                  </button>
                  <button
                    className="uploadBtn"
                    disabled={uploadingId === p.id}
                    onClick={() => fileInputRefs.current[p.id]?.click()}
                  >
                    {uploadingId === p.id ? '⏳ Đang tải...' : '📷 Upload ảnh'}
                  </button>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  ref={(el) => { fileInputRefs.current[p.id] = el; }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(p.id, file);
                    e.target.value = '';
                  }}
                />
              </div>
            </div>
          ))}

          {!loadingProducts && products.length === 0 ? (
            <div className="empty">Không có sản phẩm.</div>
          ) : null}
        </div>
      </section>
    </>
  );

  const renderCart = () => (
    <>
      <div className="topbar">
        <div className="title">🛒 Giỏ hàng</div>
        <div className="topMeta">{cartCount} sản phẩm</div>
      </div>

      <section className="card">
        {cart.length === 0 ? (
          <div className="emptyCart">
            <div className="emptyCartIcon">🛒</div>
            <p>Giỏ hàng trống. Hãy thêm sản phẩm từ trang <strong>Products</strong>!</p>
            <button className="btn" onClick={() => setPage('products')}>Xem sản phẩm</button>
          </div>
        ) : (
          <div className="cartList">
            {cart.map((item) => (
              <div key={item.id} className="cartItem">
                <img
                  className="cartItemImg"
                  alt={item.productName}
                  src={item.imageUrl || svgPlaceholder(item.productName)}
                />
                <div className="cartItemInfo">
                  <div className="ciName">{item.productName}</div>
                  <div className="ciSub">{item.category} · {toMoney(item.price)}</div>
                </div>
                <div className="cartItemQty">
                  <button className="qtyBtn" onClick={() => updateQuantity(item.id, -1)}>−</button>
                  <span className="qtyValue">{item.quantity}</span>
                  <button className="qtyBtn" onClick={() => updateQuantity(item.id, +1)}>+</button>
                </div>
                <div className="ciPrice">{toMoney(item.price * item.quantity)}</div>
                <button className="linkBtn" onClick={() => removeFromCart(item.id)}>✕</button>
              </div>
            ))}
            <div className="cartTotal">
              <span>Tổng cộng:</span>
              <span className="cartTotalValue">{toMoney(cartTotal)}</span>
            </div>
            <button className="btn btnCheckout" onClick={() => setPage('payment')}>
              💳 Thanh toán
            </button>
          </div>
        )}
      </section>
    </>
  );

  const renderPayment = () => (
    <>
      <div className="topbar">
        <div className="title">💳 Thanh toán</div>
      </div>

      <section className="card">
        {cart.length === 0 ? (
          <div className="emptyCart">
            <div className="emptyCartIcon">💳</div>
            <p>Không có đơn hàng. Hãy thêm sản phẩm vào giỏ hàng trước!</p>
            <button className="btn" onClick={() => setPage('products')}>Xem sản phẩm</button>
          </div>
        ) : (
          <div className="paymentSection">
            <h2>Đơn hàng của bạn</h2>
            <div className="orderSummary">
              {cart.map((item) => (
                <div key={item.id} className="orderRow">
                  <span>{item.productName} × {item.quantity}</span>
                  <span>{toMoney(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="orderRow orderRowTotal">
                <span>Tổng thanh toán</span>
                <span>{toMoney(cartTotal)}</span>
              </div>
            </div>

            <h2>Thông tin thanh toán</h2>
            <div className="paymentForm">
              <label className="label">
                Họ và tên
                <input className="input" placeholder="Nguyễn Văn A" />
              </label>
              <label className="label">
                Số điện thoại
                <input className="input" placeholder="0901 234 567" />
              </label>
              <label className="label">
                Địa chỉ giao hàng
                <input className="input" placeholder="123 Đường ABC, Quận 1, TP.HCM" />
              </label>
            </div>

            <button
              className="btn btnCheckout"
              onClick={() => {
                alert('Đặt hàng thành công! Cảm ơn bạn 🎉');
                setCart([]);
                setPage('dashboard');
              }}
            >
              ✅ Xác nhận đặt hàng — {toMoney(cartTotal)}
            </button>
          </div>
        )}
      </section>
    </>
  );

  return (
    <div className="dashboardRoot">
      <aside className="sidebar">
        <div className="brand">Fashion Shop</div>
        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <div
              key={item.key}
              className={`navItem ${page === item.key ? 'active' : ''}`}
              onClick={() => setPage(item.key)}
            >
              <span className="navIcon">{item.icon}</span> {item.label}
              {item.key === 'cart' && cartCount > 0 && (
                <span className="cartBadge">{cartCount}</span>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <div className="mainArea">
        {page === 'dashboard' && renderDashboard()}
        {page === 'products' && renderProducts()}
        {page === 'cart' && renderCart()}
        {page === 'payment' && renderPayment()}
      </div>
    </div>
  );
}
