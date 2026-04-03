import React, { useEffect, useRef, useState } from 'react';
import './dashboard.css';

// ─── TYPES ─────────────
type Product = {
  id?: number;
  productName: string;
  price: number;
  description?: string;
  category?: string;
  availability?: number;
  imageUrl?: string;
};

type User = {
  id?: number;
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  active?: number;
};

type OrderItem = {
  id: number;
  price: number;
  quantity: number;
  productId: number;
};

type Order = {
  id: number;
  total: number;
  orderedDate: string;
  status: string;
  user: User;
  items: OrderItem[];
};

type CartItem = Product & { quantity: number };

type Page = 'dashboard' | 'shop' | 'cart' | 'payment' | 'admin-users' | 'admin-products' | 'admin-orders';

// ─── HELPERS ───────────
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

const randId = () => Math.floor(Math.random() * 1000000000).toString();

const svgPlaceholder = (label: string) => {
  const safe = (label||'').substring(0,20).replace(/["&'<>]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180">
    <rect width="240" height="180" fill="#1e293b"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="16" fill="#94a3b8">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const NAV_ITEMS: { section: string, items: { key: Page; label: string; icon: string }[] }[] = [
  {
    section: 'Shop',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: '📊' },
      { key: 'shop', label: 'Cửa hàng', icon: '👗' },
      { key: 'cart', label: 'Giỏ hàng', icon: '🛒' },
      { key: 'payment', label: 'Thanh toán', icon: '💳' },
    ]
  },
  {
    section: 'Admin',
    items: [
      { key: 'admin-users', label: 'Users', icon: '👥' },
      { key: 'admin-products', label: 'Products', icon: '📦' },
      { key: 'admin-orders', label: 'Orders', icon: '📝' },
    ]
  }
];

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  
  // App Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Active User / Cart State
  const [currentUserId, setCurrentUserId] = useState<number | ''>('');
  const [cart, setCart] = useState<CartItem[]>([]);

  // Modal States
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  
  // Upload Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadProductId, setUploadProductId] = useState<number | null>(null);

  // ─── DATA FETCHING ───
  const fetchProducts = async () => {
    try {
      const res = await fetch(`http://localhost:8900/api/catalog/products`);
      if (res.ok) setProducts(await res.json());
      else if (res.status === 404) setProducts([]);
    } catch (e) { setErrorMsg("Lỗi tải sản phẩm"); }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/users`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
        if (data.length > 0 && currentUserId === '') {
          setCurrentUserId(data[0].id);
        }
      } else if (res.status === 404) setUsers([]);
    } catch (e) { setErrorMsg("Lỗi tải users"); }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`http://localhost:8900/api/shop/orders`);
      if (res.ok) setOrders(await res.json());
      else if (res.status === 404) setOrders([]);
    } catch (e) { setErrorMsg("Lỗi tải đơn hàng"); }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([fetchProducts(), fetchUsers(), fetchOrders()]);
    setLoading(false);
  };

  useEffect(() => { loadAllData(); }, []);

  // Display Messages
  const showErr = (e: any) => { setErrorMsg(e instanceof Error ? e.message : String(e)); setTimeout(() => setErrorMsg(''), 5000); };
  const showOk = (m: string) => { setSuccessMsg(m); setTimeout(() => setSuccessMsg(''), 3000); };

  // ─── USER ACTIONS ───
  const saveUser = async (u: User) => {
    try {
      const isEdit = !!u.id;
      const res = await fetch(isEdit ? `http://localhost:8900/api/accounts/users/${u.id}` : `http://localhost:8900/api/accounts/users`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(u)
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchUsers();
      setEditingUser(null);
      showOk("Đã lưu User!");
    } catch (e) { showErr(e); }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Xóa user này?')) return;
    try {
      const res = await fetch(`http://localhost:8900/api/accounts/users/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchUsers();
      showOk("Đã xóa User");
    } catch (e) { showErr(e); }
  };

  // ─── PRODUCT ACTIONS ───
  const saveProduct = async (p: Product) => {
    try {
      const isEdit = !!p.id;
      const res = await fetch(isEdit ? `http://localhost:8900/api/catalog/admin/products/${p.id}` : `http://localhost:8900/api/catalog/admin/products`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p)
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      setEditingProduct(null);
      showOk("Đã lưu Product!");
    } catch (e) { showErr(e); }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Xóa sản phẩm này?')) return;
    try {
      const res = await fetch(`http://localhost:8900/api/catalog/admin/products/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      showOk("Đã xóa Sản phẩm");
    } catch (e) { showErr(e); }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadProductId) return;
    
    try {
      setErrorMsg('');
      setSuccessMsg('Đang tải ảnh lên Cloudinary...');
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`http://localhost:8900/api/catalog/admin/products/${uploadProductId}/image`, {
        method: 'POST',
        body: fd
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      showOk("Đã upload ảnh thành công!");
    } catch (err) {
      showErr(err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadProductId(null);
    }
  }

  // ─── ORDER ACTIONS ───
  const updateOrderStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`http://localhost:8900/api/shop/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchOrders();
      setEditingOrder(null);
      showOk("Đã cập nhật Order!");
    } catch(e) { showErr(e); }
  }

  const deleteOrder = async (id: number) => {
    if (!confirm('Xóa order này?')) return;
    try {
      const res = await fetch(`http://localhost:8900/api/shop/orders/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchOrders();
      showOk("Đã xóa Order");
    } catch (e) { showErr(e); }
  };

  const payOrder = async (orderId: number) => {
    try {
      const res = await fetch(`http://localhost:8900/api/payments/${orderId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: 'CREDIT_CARD' })
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchOrders();
      showOk("Đã thanh toán thành công!");
    } catch (e) { showErr(e); }
  }

  // ─── CART / CHECKOUT ───
  const addToCart = (p: Product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === p.id);
      if (ex) return prev.map(i => i.id === p.id ? {...i, quantity: i.quantity + 1} : i);
      return [...prev, {...p, quantity: 1} as CartItem];
    });
    showOk(`Đã thêm ${p.productName} vào giỏ`);
  };

  const updateCartQty = (id: number, delta: number) => {
    setCart(prev => prev.map(i => i.id === id ? {...i, quantity: i.quantity + delta} : i).filter(i => i.quantity > 0));
  };

  const doCheckout = async () => {
    if (!currentUserId) { showErr("Vui lòng chọn User góc trái dưới để đặt hàng!"); return; }
    if (cart.length === 0) return;

    try {
      setLoading(true);
      const cartId = randId();
      
      // 1. Add all items to backend cart
      for (const item of cart) {
        const res = await fetch(`http://localhost:8900/api/shop/cart?productId=${item.id}&quantity=${item.quantity}`, {
          method: 'POST',
          headers: { 'X-Cart-Id': cartId }
        });
        if (!res.ok) throw new Error("Lỗi cập nhật giỏ hàng: " + await getErrorMessage(res));
      }

      // 2. Checkout order using that cart
      const req = await fetch(`http://localhost:8900/api/shop/order/${currentUserId}`, {
        method: 'POST',
        headers: { 'X-Cart-Id': cartId }
      });
      if (!req.ok) throw new Error("Lỗi tạo Đơn hàng: " + await getErrorMessage(req));
      
      // Success
      setCart([]);
      await fetchOrders();
      showOk("Đặt hàng thành công!");
      setPage('payment');
    } catch (e) {
      showErr(e);
    } finally {
      setLoading(false);
    }
  }

  // ─── RENDERERS ───
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const DashboardWidget = () => (
    <div className="animateFadeIn">
      <div className="topbar">
        <div className="title">📊 Tổng quan hệ thống</div>
      </div>
      <div className="productsGrid" style={{gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '2rem'}}>
        <div className="card text-center"><h2>{users.length}</h2><p className="topMeta">Người dùng</p></div>
        <div className="card text-center"><h2>{products.length}</h2><p className="topMeta">Sản phẩm</p></div>
        <div className="card text-center"><h2>{orders.length}</h2><p className="topMeta">Đơn hàng</p></div>
        <div className="card text-center"><h2>{toMoney(orders.reduce((s,o)=>s+o.total,0))}</h2><p className="topMeta">Doanh thu</p></div>
      </div>
    </div>
  );

  const AdminUsers = () => (
    <div className="animateFadeIn tableContainer">
      <div className="tableHeader">
        <div className="title">👥 Quản lý Người Dùng</div>
        <button className="btn" onClick={() => setEditingUser({ firstName:'', lastName:'', userName:'', email:'', active: 1})}>+ Thêm User</button>
      </div>
      <table className="dataTable">
        <thead><tr><th>ID</th><th>Tên</th><th>Username</th><th>Email</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.firstName} {u.lastName}</td>
              <td>{u.userName}</td>
              <td>{u.email}</td>
              <td><span className={`statusBadge status-${u.active === 1 ? 'PAID' : 'CANCELLED'}`}>{u.active === 1 ? 'ACTIVE' : 'INACTIVE'}</span></td>
              <td className="cellActions">
                <button className="btn" onClick={() => setEditingUser(u)}>Sửa</button>
                <button className="btn btnDanger" onClick={() => deleteUser(u.id!)}>Xóa</button>
              </td>
            </tr>
          ))}
          {users.length === 0 && <tr><td colSpan={6} className="text-center p-4">Không có User nào</td></tr>}
        </tbody>
      </table>
    </div>
  );

  const AdminProducts = () => (
    <div className="animateFadeIn tableContainer">
      <input type="file" ref={fileInputRef} style={{display:'none'}} accept="image/*" onChange={handleImageUpload} />
      <div className="tableHeader">
        <div className="title">📦 Quản lý Sản Phẩm</div>
        <button className="btn" onClick={() => setEditingProduct({ productName:'', price: 0, category: '', description: ''})}>+ Thêm Sản Phẩm</button>
      </div>
      <table className="dataTable">
        <thead><tr><th>Hình ảnh</th><th>Tên/Phân loại</th><th>Giá</th><th>Hành động</th></tr></thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td><img src={p.imageUrl || svgPlaceholder(p.productName)} alt={p.productName} style={{width: 50, height: 50, objectFit:'cover', borderRadius: '4px'}}/></td>
              <td><strong>{p.productName}</strong><br/><small className="topMeta">{p.category}</small></td>
              <td>{toMoney(p.price)}</td>
              <td className="cellActions">
                <button className="btn btnSuccess" onClick={() => { setUploadProductId(p.id!); fileInputRef.current?.click(); }}>📷 Ảnh</button>
                <button className="btn" onClick={() => setEditingProduct(p)}>Sửa</button>
                <button className="btn btnDanger" onClick={() => deleteProduct(p.id!)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const AdminOrders = () => (
    <div className="animateFadeIn tableContainer">
      <div className="tableHeader">
        <div className="title">📝 Quản lý Đơn Hàng</div>
      </div>
      <table className="dataTable">
        <thead><tr><th>ID</th><th>Khách hàng</th><th>Tổng tiền</th><th>Ngày đặt</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>
          {orders.map(o => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.user?.firstName} {o.user?.lastName}<br/><small className="topMeta">{o.user?.email}</small></td>
              <td>{toMoney(o.total)}</td>
              <td>{o.orderedDate}</td>
              <td><span className={`statusBadge status-${o.status}`}>{o.status}</span></td>
              <td className="cellActions">
                <button className="btn" onClick={() => setEditingOrder(o)}>Sửa TT</button>
                <button className="btn btnDanger" onClick={() => deleteOrder(o.id)}>Xóa</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const ShopView = () => (
    <div className="animateFadeIn">
      <div className="topbar">
        <div className="title">🛍️ Shopping Explorer</div>
      </div>
      <div className="productsGrid">
        {products.map(p => (
          <div key={p.id} className="productCard">
            <img src={p.imageUrl || svgPlaceholder(p.productName)} alt={p.productName} className="productImg" />
            <div className="productInfo">
              <div className="productName">{p.productName}</div>
              <div className="productCat">{p.category || '-'}</div>
              <div className="productPrice">{toMoney(p.price)}</div>
              <button className="btn w-full mt-auto text-center" style={{width: '100%'}} onClick={() => addToCart(p)}>🛒 Thêm vào giỏ</button>
            </div>
          </div>
        ))}
        {products.length === 0 && <div className="emptyState">Chưa có sản phẩm nào</div>}
      </div>
    </div>
  );

  const CartView = () => (
    <div className="animateFadeIn card">
      <div className="tableHeader">
        <div className="title">🛒 Giỏ Hàng</div>
      </div>
      {cart.length === 0 ? <div className="emptyState"><div className="emptyStateIcon">🛒</div><p>Giỏ hàng trống.</p></div> : (
        <div className="cartList">
          {cart.map(item => (
            <div key={item.id} className="cartItem">
              <img src={item.imageUrl || svgPlaceholder(item.productName)} alt={item.productName} className="cartItemImg" />
              <div className="cartItemInfo">
                <strong>{item.productName}</strong>
                <div className="topMeta">{toMoney(item.price)}</div>
              </div>
              <div className="qtyControls">
                <button className="qtyBtn" onClick={() => updateCartQty(item.id!, -1)}>-</button>
                <span>{item.quantity}</span>
                <button className="qtyBtn" onClick={() => updateCartQty(item.id!, 1)}>+</button>
              </div>
              <div style={{fontWeight: 700, minWidth: 100, textAlign: 'right'}}>{toMoney(item.price * item.quantity)}</div>
            </div>
          ))}
          <div className="flex justify-end mt-4 items-center gap-2" style={{justifyContent: 'flex-end'}}>
            <span className="topMeta">Tổng thanh toán: </span>
            <span style={{fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)'}}>{toMoney(cartTotal)}</span>
          </div>
          <div className="flex mt-4 pt-4" style={{justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)'}}>
            <button className="btn" disabled={loading} style={{fontSize: '1.2rem', padding: '1rem 2rem'}} onClick={doCheckout}>
              {loading ? 'Đang xử lý...' : '🛍️ Đặt Hàng Ngay'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const PaymentView = () => {
    const myOrders = orders.filter(o => o.user?.id === Number(currentUserId));
    
    return (
      <div className="animateFadeIn card">
        <div className="tableHeader">
           <div className="title">💳 Cổng Thanh Toán</div>
        </div>
        {!currentUserId ? <div className="emptyState">Vui lòng chọn user!</div> : (
          <div className="cartList">
             {myOrders.length === 0 && <div className="emptyState">Bạn không có đơn hàng nào</div>}
             {myOrders.map(o => (
                <div key={o.id} className="cartItem">
                  <div className="cartItemInfo">
                    <strong>Đơn hàng #{o.id}</strong> - <span className="topMeta">{o.orderedDate}</span>
                    <div style={{fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 4}}>
                       {o.items?.map((it:any) => `Sp(ID:${it.productId}x${it.quantity})`).join(', ')}
                    </div>
                  </div>
                  <div style={{fontWeight: 700, fontSize: '1.2rem', margin: '0 2rem'}}>{toMoney(o.total)}</div>
                  <div className="qtyControls" style={{margin: 0, background: 'none'}}>
                     <span className={`statusBadge status-${o.status}`}>{o.status}</span>
                     {o.status === 'PAYMENT_EXPECTED' && (
                        <button className="btn btnSuccess" onClick={() => payOrder(o.id)}>Thanh toán Cash</button>
                     )}
                  </div>
                </div>
             ))}
          </div>
        )}
      </div>
    )
  };

  return (
    <div className="dashboardRoot">
      {/* ─── SIDEBAR ─── */}
      <aside className="sidebar">
        <div className="brand">Rainbow Shop</div>
        <nav className="nav">
          {NAV_ITEMS.map(section => (
            <React.Fragment key={section.section}>
              <div className="navSection">{section.section}</div>
              {section.items.map(item => (
                <div key={item.key} className={`navItem ${page === item.key ? 'active' : ''}`} onClick={() => setPage(item.key)}>
                  <span className="navIcon">{item.icon}</span> {item.label}
                  {item.key === 'cart' && cartCount > 0 && <span className="cartBadge">{cartCount}</span>}
                </div>
              ))}
            </React.Fragment>
          ))}
        </nav>
        
        <div className="userSwitcher">
           <div className="navSection" style={{marginBottom: 8, paddingLeft: 0}}>Mock Login User</div>
           <select value={currentUserId} onChange={e => setCurrentUserId(e.target.value ? Number(e.target.value) : '')}>
             <option value="">-- Chọn User --</option>
             {users.map(u => <option key={u.id} value={u.id}>{u.userName} ({u.firstName})</option>)}
           </select>
        </div>
      </aside>

      {/* ─── MAIN AREA ─── */}
      <div className="mainArea">
        {errorMsg && <div className="errorBanner">{errorMsg}</div>}
        {successMsg && <div className="successBanner">{successMsg}</div>}

        {page === 'dashboard' && <DashboardWidget />}
        {page === 'admin-users' && <AdminUsers />}
        {page === 'admin-products' && <AdminProducts />}
        {page === 'admin-orders' && <AdminOrders />}
        {page === 'shop' && <ShopView />}
        {page === 'cart' && <CartView />}
        {page === 'payment' && <PaymentView />}
      </div>

      {/* ─── MODALS ─── */}
      {editingUser && (
        <div className="modalOverlay">
          <div className="modalContent animateFadeIn">
            <h3 className="modalTitle">{editingUser.id ? 'Sửa' : 'Thêm'} User</h3>
            {['userName', 'firstName', 'lastName', 'email'].map(field => (
              <div className="formGroup" key={field}>
                <label>{field}</label>
                <input value={editingUser[field as keyof User] as string} onChange={e => setEditingUser({...editingUser, [field]: e.target.value})} />
              </div>
            ))}
            <div className="formGroup">
              <label>Trạng thái</label>
              <select value={editingUser.active || 0} onChange={e => setEditingUser({...editingUser, active: Number(e.target.value)})}>
                 <option value={1}>Active</option>
                 <option value={0}>Inactive</option>
              </select>
            </div>
            <div className="modalActions">
              <button className="btn" style={{background: 'transparent', border: '1px solid var(--border-light)'}} onClick={() => setEditingUser(null)}>Hủy</button>
              <button className="btn" onClick={() => saveUser(editingUser)}>Lưu</button>
            </div>
          </div>
        </div>
      )}

      {editingProduct && (
        <div className="modalOverlay">
          <div className="modalContent animateFadeIn">
            <h3 className="modalTitle">{editingProduct.id ? 'Sửa' : 'Thêm'} Sản phẩm</h3>
            <div className="formGroup"><label>Tên sản phẩm</label><input value={editingProduct.productName} onChange={e => setEditingProduct({...editingProduct, productName: e.target.value})} /></div>
            <div className="formGroup"><label>Phân loại (Category)</label><input value={editingProduct.category || ''} onChange={e => setEditingProduct({...editingProduct, category: e.target.value})} /></div>
            <div className="formGroup"><label>Giá</label><input type="number" value={editingProduct.price} onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})} /></div>
            <div className="formGroup"><label>Mô tả</label><textarea value={editingProduct.description || ''} onChange={e => setEditingProduct({...editingProduct, description: e.target.value})} /></div>
            <div className="modalActions">
              <button className="btn" style={{background: 'transparent', border: '1px solid var(--border-light)'}} onClick={() => setEditingProduct(null)}>Hủy</button>
              <button className="btn" onClick={() => saveProduct(editingProduct)}>Lưu</button>
            </div>
          </div>
        </div>
      )}

      {editingOrder && (
        <div className="modalOverlay">
          <div className="modalContent animateFadeIn">
            <h3 className="modalTitle">Cập nhật Order #{editingOrder.id}</h3>
            <div className="formGroup">
              <label>Trạng thái đơn hàng</label>
              <select value={editingOrder.status} onChange={e => setEditingOrder({...editingOrder, status: e.target.value})}>
                 <option value="PAYMENT_EXPECTED">PAYMENT_EXPECTED</option>
                 <option value="PAID">PAID</option>
                 <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <div className="modalActions">
              <button className="btn" style={{background: 'transparent', border: '1px solid var(--border-light)'}} onClick={() => setEditingOrder(null)}>Hủy</button>
              <button className="btn" onClick={() => updateOrderStatus(editingOrder.id, editingOrder.status)}>Lưu Status</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
