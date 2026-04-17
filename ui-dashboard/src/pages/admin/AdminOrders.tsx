import { useCallback, useEffect, useState } from 'react';
import { apiUrl } from '../../lib/apiBase';
import type { AdminOrder } from './adminTypes';
import { getErrorMessage, toMoney, formatDate, statusBadge } from './adminHelpers';

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editing, setEditing] = useState<AdminOrder | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('shop/orders'));
      if (res.ok) setOrders(await res.json());
      else if (res.status === 404) setOrders([]);
    } catch { setErrorMsg('Không tải được đơn hàng.'); }
  }, []);

  useEffect(() => {
    (async () => { setLoading(true); await fetchOrders(); setLoading(false); })();
  }, [fetchOrders]);

  const showErr = (e: unknown) => { setErrorMsg(e instanceof Error ? e.message : String(e)); setTimeout(() => setErrorMsg(''), 5000); };
  const showOk = (m: string) => { setSuccessMsg(m); setTimeout(() => setSuccessMsg(''), 3000); };

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(apiUrl(`shop/orders/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchOrders();
      setEditing(null);
      showOk('Đã cập nhật trạng thái.');
    } catch (e) { showErr(e); }
  };

  const deleteOrder = async (id: number) => {
    if (!confirm('Xóa đơn này?')) return;
    try {
      const res = await fetch(apiUrl(`shop/orders/${id}`), { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchOrders();
      showOk('Đã xóa đơn.');
    } catch (e) { showErr(e); }
  };

  const filtered = orders.filter(o => !filterStatus || o.status === filterStatus);
  const totalRevenue = orders.filter(o => o.status === 'PAID').reduce((s, o) => s + (Number(o.total) || 0), 0);
  const paidCount = orders.filter(o => o.status === 'PAID').length;
  const pendingCount = orders.filter(o => o.status === 'PAYMENT_EXPECTED').length;

  const statuses = ['', ...new Set(orders.map(o => o.status))];

  return (
    <div className="animateFadeIn adminPage">
      {errorMsg && <div className="adminAlert adminAlertDanger">{errorMsg}</div>}
      {successMsg && <div className="adminAlert adminAlertSuccess">{successMsg}</div>}

      <div className="adminStatsRow">
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconPrimary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
          </div>
          <div><div className="adminStatValue">{orders.length}</div><div className="adminStatLabel">Tổng đơn</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconSuccess">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div><div className="adminStatValue adminStatValueSm">{toMoney(totalRevenue)}</div><div className="adminStatLabel">Doanh thu (PAID)</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconWarning">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          </div>
          <div><div className="adminStatValue">{pendingCount}</div><div className="adminStatLabel">Chờ thanh toán</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconInfo">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div><div className="adminStatValue">{paidCount}</div><div className="adminStatLabel">Đã thanh toán</div></div>
        </div>
      </div>

      <div className="adminCard">
        <div className="adminCardHeader">
          <div>
            <h2 className="adminCardTitle">Danh sách đơn hàng</h2>
            <p className="adminCardSubtitle">{orders.length} đơn &middot; Bấm vào đơn để xem chi tiết sản phẩm</p>
          </div>
          <div className="adminCardActions">
            <select className="adminSelect adminSelectSm" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Tất cả trạng thái</option>
              {statuses.filter(Boolean).map(s => <option key={s} value={s}>{statusBadge(s).label}</option>)}
            </select>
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
                    <th style={{ width: 32 }} />
                    <th>Mã đơn</th>
                    <th>Khách hàng</th>
                    <th>Ngày đặt</th>
                    <th>Sản phẩm</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(o => {
                    const isExpanded = expandedId === o.id;
                    const items = o.items || [];
                    const st = statusBadge(o.status);
                    return (
                      <>
                        <tr key={o.id} className={`adminOrderRow${isExpanded ? ' adminRowExpanded' : ''}`} onClick={() => setExpandedId(isExpanded ? null : o.id)} style={{ cursor: 'pointer' }}>
                          <td>
                            <svg className={`adminExpandIcon${isExpanded ? ' adminExpandIconOpen' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
                          </td>
                          <td><span className="adminCellMono">#{o.id}</span></td>
                          <td>
                            <div className="adminCellTitle">{o.user?.userName || '-'}</div>
                            <div className="adminCellMuted">ID: {o.user?.id ?? '-'}</div>
                          </td>
                          <td>{formatDate(o.orderedDate)}</td>
                          <td><span className="adminBadge adminBadgeMuted">{items.length} SP</span></td>
                          <td className="adminCellMono adminCellBold">{toMoney(o.total)}</td>
                          <td><span className={`adminBadge ${st.cls}`}>{st.label}</span></td>
                          <td className="text-right cellActions" onClick={e => e.stopPropagation()}>
                            <button type="button" className="adminIconBtn" title="Sửa trạng thái" onClick={() => setEditing(o)}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                            </button>
                            <button type="button" className="adminIconBtn adminIconBtnDanger" title="Xóa" onClick={() => deleteOrder(o.id)}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6m5 0V4a2 2 0 012-2h0a2 2 0 012 2v2"/></svg>
                            </button>
                          </td>
                        </tr>
                        {isExpanded && items.length > 0 && (
                          <tr key={`${o.id}-items`} className="adminExpandedRow">
                            <td colSpan={8}>
                              <div className="adminSubTable">
                                <table className="adminDataTable adminDataTableSub">
                                  <thead>
                                    <tr>
                                      <th>Sản phẩm</th>
                                      <th>Đơn giá</th>
                                      <th>SL</th>
                                      <th>Thành tiền</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {items.map((it, i) => (
                                      <tr key={it.id ?? i}>
                                        <td>
                                          <div className="adminCellTitle">{it.product?.productName || `Product #${it.product?.id ?? '?'}`}</div>
                                        </td>
                                        <td className="adminCellMono">{toMoney(it.product?.price)}</td>
                                        <td>{it.quantity}</td>
                                        <td className="adminCellMono">{toMoney(it.subTotal)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={8} className="adminEmptyRow">Không có đơn hàng nào</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div className="adminModalOverlay" onClick={() => setEditing(null)}>
          <div className="adminModal adminModalSm animateFadeIn" onClick={e => e.stopPropagation()}>
            <div className="adminModalHeader">
              <h3 className="adminModalTitle">Đơn hàng #{editing.id}</h3>
              <button type="button" className="adminModalClose" onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="adminModalBody">
              <div className="adminOrderDetail">
                <div className="adminDetailRow">
                  <span className="adminDetailLabel">Khách hàng</span>
                  <span>{editing.user?.userName || '-'}</span>
                </div>
                <div className="adminDetailRow">
                  <span className="adminDetailLabel">Ngày đặt</span>
                  <span>{formatDate(editing.orderedDate)}</span>
                </div>
                <div className="adminDetailRow">
                  <span className="adminDetailLabel">Tổng tiền</span>
                  <span className="adminCellBold">{toMoney(editing.total)}</span>
                </div>
                <div className="adminDetailRow">
                  <span className="adminDetailLabel">Số sản phẩm</span>
                  <span>{(editing.items || []).length}</span>
                </div>
              </div>
              <div className="adminFormGroup" style={{ marginTop: '1rem' }}>
                <label className="adminLabel">Trạng thái</label>
                <select className="adminSelect" value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  <option value="PAYMENT_EXPECTED">Chờ thanh toán</option>
                  <option value="PAID">Đã thanh toán</option>
                  <option value="CANCELLED">Đã huỷ</option>
                </select>
              </div>
            </div>
            <div className="adminModalFooter">
              <button type="button" className="btn btnGhost" onClick={() => setEditing(null)}>Hủy</button>
              <button type="button" className="btn btnPrimary" onClick={() => updateStatus(editing.id, editing.status)}>Cập nhật</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
