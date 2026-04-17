import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { apiUrl } from '../../lib/apiBase';
import type { AdminProduct } from './adminTypes';
import { getErrorMessage, svgPlaceholder, toMoney } from './adminHelpers';

export function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [localPreviews, setLocalPreviews] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [search, setSearch] = useState('');
  const fileInputsRef = useRef<Record<number, HTMLInputElement | null>>({});

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('catalog/products'));
      if (res.ok) setProducts(await res.json());
      else if (res.status === 404) setProducts([]);
    } catch { setErrorMsg('Không tải được sản phẩm.'); }
  }, []);

  useEffect(() => {
    (async () => { setLoading(true); await fetchProducts(); setLoading(false); })();
  }, [fetchProducts]);

  const setPreview = (id: number, file: File) => {
    const url = URL.createObjectURL(file);
    setLocalPreviews(prev => { if (prev[id]) URL.revokeObjectURL(prev[id]); return { ...prev, [id]: url }; });
  };
  const clearPreview = (id: number) => {
    setLocalPreviews(prev => { if (prev[id]) URL.revokeObjectURL(prev[id]); const { [id]: _, ...rest } = prev; return rest; });
  };

  const showErr = (e: unknown) => { setErrorMsg(e instanceof Error ? e.message : String(e)); setTimeout(() => setErrorMsg(''), 5000); };
  const showOk = (m: string) => { setSuccessMsg(m); setTimeout(() => setSuccessMsg(''), 3000); };

  const saveProduct = async (p: AdminProduct) => {
    try {
      const isEdit = !!p.id;
      const res = await fetch(isEdit ? apiUrl(`catalog/admin/products/${p.id}`) : apiUrl('catalog/admin/products'), {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(p),
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      setEditing(null);
      showOk(isEdit ? 'Đã cập nhật sản phẩm.' : 'Đã thêm sản phẩm mới.');
    } catch (e) { showErr(e); }
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Xóa sản phẩm này?')) return;
    try {
      const res = await fetch(apiUrl(`catalog/admin/products/${id}`), { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      showOk('Đã xóa sản phẩm.');
    } catch (e) { showErr(e); }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>, productId: number) => {
    const file = e.target.files?.[0];
    if (!file || !productId) return;
    try {
      setPreview(productId, file);
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(apiUrl(`catalog/admin/products/${productId}/image`), { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchProducts();
      clearPreview(productId);
      showOk('Đã upload ảnh.');
    } catch (err) { showErr(err); } finally { e.target.value = ''; }
  };

  const filtered = products.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return p.productName?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q);
  });

  const totalValue = products.reduce((s, p) => s + (p.price || 0) * (p.availability || 0), 0);
  const outOfStock = products.filter(p => (p.availability ?? 0) <= 0).length;

  return (
    <div className="animateFadeIn adminPage">
      {errorMsg && <div className="adminAlert adminAlertDanger">{errorMsg}</div>}
      {successMsg && <div className="adminAlert adminAlertSuccess">{successMsg}</div>}

      <div className="adminStatsRow">
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconPrimary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          </div>
          <div><div className="adminStatValue">{products.length}</div><div className="adminStatLabel">Tổng SP</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconSuccess">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div><div className="adminStatValue adminStatValueSm">{toMoney(totalValue)}</div><div className="adminStatLabel">Giá trị kho</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconDanger">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"/></svg>
          </div>
          <div><div className="adminStatValue">{outOfStock}</div><div className="adminStatLabel">Hết hàng</div></div>
        </div>
      </div>

      <div className="adminCard">
        <div className="adminCardHeader">
          <div>
            <h2 className="adminCardTitle">Catalog sản phẩm</h2>
            <p className="adminCardSubtitle">{products.length} sản phẩm &middot; {[...new Set(products.map(p => p.category))].filter(Boolean).length} danh mục</p>
          </div>
          <div className="adminCardActions">
            <div className="adminSearchWrap">
              <svg className="adminSearchIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input className="adminSearchInput" placeholder="Tìm sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button type="button" className="btn btnPrimary" onClick={() => setEditing({ productName: '', price: 0, category: '', description: '', availability: 0 })}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Thêm SP
            </button>
          </div>
        </div>
        <div className="adminCardBody">
          {loading ? (
            <div className="adminTableSkeleton"><div className="adminSpinner" /><span>Đang tải dữ liệu…</span></div>
          ) : (
            <div className="tableScroll">
              <table className="adminDataTable">
                <thead>
                  <tr>
                    <th>Sản phẩm</th>
                    <th>Danh mục</th>
                    <th>Giá</th>
                    <th>Tồn kho</th>
                    <th>Mô tả</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div className="adminProductCell">
                          <img src={(p.id ? localPreviews[p.id] : undefined) || p.imageUrl || svgPlaceholder(p.productName)} alt="" className="adminThumb" />
                          <div>
                            <div className="adminCellTitle">{p.productName}</div>
                            <div className="adminCellMuted">ID: {p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="adminCategoryTag">{p.category || '-'}</span></td>
                      <td className="adminCellMono">{toMoney(p.price)}</td>
                      <td>
                        <span className={`adminBadge ${(p.availability ?? 0) > 0 ? 'adminBadgeSuccess' : 'adminBadgeDanger'}`}>
                          {p.availability ?? 0}
                        </span>
                      </td>
                      <td><span className="adminCellTruncate" title={p.description}>{p.description || '-'}</span></td>
                      <td className="text-right cellActions">
                        <input type="file" accept="image/*" className="visuallyHidden" ref={el => { if (p.id !== undefined) fileInputsRef.current[p.id] = el; }} onChange={e => p.id && handleImageUpload(e, p.id)} />
                        <button type="button" className="adminIconBtn adminIconBtnSuccess" title="Upload ảnh" onClick={() => p.id && fileInputsRef.current[p.id]?.click()}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                        </button>
                        <button type="button" className="adminIconBtn" title="Sửa" onClick={() => setEditing(p)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button type="button" className="adminIconBtn adminIconBtnDanger" title="Xóa" onClick={() => p.id && deleteProduct(p.id)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6m5 0V4a2 2 0 012-2h0a2 2 0 012 2v2"/></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={6} className="adminEmptyRow">Không tìm thấy sản phẩm nào</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="adminModalOverlay" onClick={() => setEditing(null)}>
          <div className="adminModal animateFadeIn" onClick={e => e.stopPropagation()}>
            <div className="adminModalHeader">
              <h3 className="adminModalTitle">{editing.id ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3>
              <button type="button" className="adminModalClose" onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="adminModalBody">
              <div className="adminFormGrid">
                <div className="adminFormGroup adminFormGroupFull">
                  <label className="adminLabel">Tên sản phẩm <span className="adminRequired">*</span></label>
                  <input className="adminInput" value={editing.productName} onChange={e => setEditing({ ...editing, productName: e.target.value })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Danh mục</label>
                  <input className="adminInput" value={editing.category || ''} onChange={e => setEditing({ ...editing, category: e.target.value })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Giá <span className="adminRequired">*</span></label>
                  <input className="adminInput" type="number" value={editing.price} onChange={e => setEditing({ ...editing, price: Number(e.target.value) })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Tồn kho</label>
                  <input className="adminInput" type="number" value={editing.availability ?? 0} onChange={e => setEditing({ ...editing, availability: Number(e.target.value) })} />
                </div>
                <div className="adminFormGroup adminFormGroupFull">
                  <label className="adminLabel">Mô tả</label>
                  <textarea className="adminTextarea" rows={3} value={editing.description || ''} onChange={e => setEditing({ ...editing, description: e.target.value })} />
                </div>
              </div>
            </div>
            <div className="adminModalFooter">
              <button type="button" className="btn btnGhost" onClick={() => setEditing(null)}>Hủy</button>
              <button type="button" className="btn btnPrimary" onClick={() => saveProduct(editing)}>
                {editing.id ? 'Cập nhật' : 'Tạo mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
