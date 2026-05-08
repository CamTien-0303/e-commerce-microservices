import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiUrl } from '../../lib/apiBase';
import { ResponsiveContainer, Line, LineChart, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import type { AdminProduct, AdminOrder } from './adminTypes';
import { toMoney, formatDate, statusBadge } from './adminHelpers';

type User = { id?: number; userName: string; userDetails?: { firstName?: string; lastName?: string; email?: string }; active?: number };

export function AdminDashboardPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  useEffect(() => {
    (async () => {
      const [p, u, o] = await Promise.all([
        fetch(apiUrl('catalog/products')).then(r => (r.ok ? r.json() : [])),
        fetch(apiUrl('accounts/users')).then(r => (r.ok ? r.json() : [])),
        fetch(apiUrl('shop/orders')).then(r => (r.ok ? r.json() : [])),
      ]);
      setProducts(p);
      setUsers(u);
      setOrders(o);
    })();
  }, []);

  const revenueByMonth = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (!o.orderedDate) continue;
      const d = new Date(o.orderedDate);
      const key = `T${d.getMonth() + 1}`;
      map.set(key, (map.get(key) ?? 0) + (Number(o.total) || 0));
    }
    return Array.from({ length: 6 }, (_, i) => ({ month: `T${i + 1}`, revenue: map.get(`T${i + 1}`) ?? 0 }));
  }, [orders]);

  const salesByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      for (const it of o.items ?? []) {
        const cat = it.product?.productName?.split(' ')[0] || 'Khác';
        map.set(cat, (map.get(cat) ?? 0) + (Number(it.quantity) || 0));
      }
    }
    return Array.from(map.entries()).slice(0, 8).map(([name, value]) => ({ name, value }));
  }, [orders]);

  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + (Number(o.total) || 0), 0), [orders]);
  const paidRevenue = useMemo(() => orders.filter(o => o.status === 'PAID').reduce((s, o) => s + (Number(o.total) || 0), 0), [orders]);
  const avgOrder = useMemo(() => (orders.length ? totalRevenue / orders.length : 0), [orders.length, totalRevenue]);
  const completionRate = useMemo(() => (orders.length ? orders.filter(o => o.status === 'PAID').length / orders.length : 0), [orders]);

  const recentOrders = useMemo(() => [...orders].sort((a, b) => b.id - a.id).slice(0, 8), [orders]);

  return (
    <div className="animateFadeIn adminPage">
      {/* KPI widgets */}
      <div className="adminWidgetRow">
        <div className="adminWidget adminWidgetAccent" style={{ '--widget-accent': '#321fdb' } as React.CSSProperties}>
          <div className="adminWidgetTop">
            <div>
              <div className="adminWidgetValue">{users.length}</div>
              <div className="adminWidgetLabel">Người dùng</div>
            </div>
            <div className="adminWidgetIconWrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M9 20H4v-2a3 3 0 015.356-1.857M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            </div>
          </div>
          <div className="adminWidgetBar"><div className="adminWidgetBarFill" style={{ width: '100%', background: '#321fdb' }} /></div>
        </div>

        <div className="adminWidget adminWidgetAccent" style={{ '--widget-accent': '#39f' } as React.CSSProperties}>
          <div className="adminWidgetTop">
            <div>
              <div className="adminWidgetValue">{products.length}</div>
              <div className="adminWidgetLabel">Sản phẩm</div>
            </div>
            <div className="adminWidgetIconWrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
            </div>
          </div>
          <div className="adminWidgetBar"><div className="adminWidgetBarFill" style={{ width: '100%', background: '#39f' }} /></div>
        </div>

        <div className="adminWidget adminWidgetAccent" style={{ '--widget-accent': '#f9b115' } as React.CSSProperties}>
          <div className="adminWidgetTop">
            <div>
              <div className="adminWidgetValue">{orders.length}</div>
              <div className="adminWidgetLabel">Đơn hàng</div>
            </div>
            <div className="adminWidgetIconWrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            </div>
          </div>
          <div className="adminWidgetBar"><div className="adminWidgetBarFill" style={{ width: `${completionRate * 100}%`, background: '#f9b115' }} /></div>
        </div>

        <div className="adminWidget adminWidgetAccent" style={{ '--widget-accent': '#2eb85c' } as React.CSSProperties}>
          <div className="adminWidgetTop">
            <div>
              <div className="adminWidgetValue adminWidgetValueSm">{toMoney(paidRevenue)}</div>
              <div className="adminWidgetLabel">Doanh thu (PAID)</div>
            </div>
            <div className="adminWidgetIconWrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
          </div>
          <div className="adminWidgetBar"><div className="adminWidgetBarFill" style={{ width: '100%', background: '#2eb85c' }} /></div>
        </div>
      </div>

      {/* Secondary stats */}
      <div className="adminStatsRow" style={{ marginBottom: '1.25rem' }}>
        <div className="adminStatCard adminStatCardCompact">
          <div className="adminStatIcon adminStatIconPrimary" style={{ width: 36, height: 36 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          <div><div className="adminStatValue" style={{ fontSize: '1.1rem' }}>{toMoney(avgOrder)}</div><div className="adminStatLabel">Giá trị đơn TB</div></div>
        </div>
        <div className="adminStatCard adminStatCardCompact">
          <div className="adminStatIcon adminStatIconSuccess" style={{ width: 36, height: 36 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div><div className="adminStatValue" style={{ fontSize: '1.1rem' }}>{Math.round(completionRate * 100)}%</div><div className="adminStatLabel">Tỷ lệ hoàn tất</div></div>
        </div>
        <div className="adminStatCard adminStatCardCompact">
          <div className="adminStatIcon adminStatIconWarning" style={{ width: 36, height: 36 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V7m0 10v1"/></svg>
          </div>
          <div><div className="adminStatValue" style={{ fontSize: '1.1rem' }}>{toMoney(totalRevenue)}</div><div className="adminStatLabel">Tổng doanh thu</div></div>
        </div>
      </div>

      {/* Charts */}
      <div className="adminChartsRow">
        <div className="adminCard">
          <div className="adminCardHeader">
            <div>
              <h2 className="adminCardTitle">Xu hướng doanh thu</h2>
              <p className="adminCardSubtitle">6 tháng gần nhất</p>
            </div>
          </div>
          <div className="adminCardBody" style={{ padding: '1rem 1rem 0.5rem' }}>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueByMonth} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="month" stroke="#8897aa" fontSize={12} />
                <YAxis stroke="#8897aa" fontSize={12} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                <RechartsTooltip contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} formatter={(v: any) => [toMoney(v), 'Doanh thu']} />
                <Line type="monotone" dataKey="revenue" stroke="#321fdb" strokeWidth={2.5} dot={{ r: 4, fill: '#321fdb' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="adminCard">
          <div className="adminCardHeader">
            <div>
              <h2 className="adminCardTitle">Sản phẩm bán chạy</h2>
              <p className="adminCardSubtitle">Theo số lượng đã bán</p>
            </div>
          </div>
          <div className="adminCardBody" style={{ padding: '1rem 1rem 0.5rem' }}>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={salesByCategory} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal vertical={false} stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="name" stroke="#8897aa" fontSize={11} />
                <YAxis stroke="#8897aa" fontSize={12} />
                <RechartsTooltip contentStyle={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }} formatter={(v: any) => [`${v} sản phẩm`, 'Đã bán']} />
                <Bar dataKey="value" fill="#39f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="adminCard" style={{ marginTop: '1.25rem' }}>
        <div className="adminCardHeader">
          <div>
            <h2 className="adminCardTitle">Đơn hàng gần đây</h2>
            <p className="adminCardSubtitle">8 đơn mới nhất</p>
          </div>
          <Link to="/admin/orders" className="btn btnGhost btnSm">Xem tất cả</Link>
        </div>
        <div className="adminCardBody">
          <div className="tableScroll">
            <table className="adminDataTable">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách</th>
                  <th>Ngày</th>
                  <th>SP</th>
                  <th>Tổng</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(o => {
                  const st = statusBadge(o.status);
                  return (
                    <tr key={o.id}>
                      <td className="adminCellMono">#{o.id}</td>
                      <td>{o.user?.userName || '-'}</td>
                      <td>{formatDate(o.orderedDate)}</td>
                      <td>{(o.items || []).length}</td>
                      <td className="adminCellMono adminCellBold">{toMoney(o.total)}</td>
                      <td><span className={`adminBadge ${st.cls}`}>{st.label}</span></td>
                    </tr>
                  );
                })}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={6} className="adminEmptyRow">Chưa có đơn hàng</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
