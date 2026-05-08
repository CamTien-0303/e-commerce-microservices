import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { apiUrl } from '../../lib/apiBase';
import { Link } from 'react-router-dom';

type OrderProduct = { id?: number; productName?: string; price?: number };
type OrderItem = { id?: number; quantity: number; subTotal?: number; product?: OrderProduct };
type OrderUser = { id?: number; userName?: string };
type Order = {
  id: number;
  total: number;
  orderedDate: string;
  status: string;
  user?: OrderUser;
  items?: OrderItem[];
};

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

const STATUS_CFG: Record<string, { label: string; cls: string; icon: string }> = {
  PAYMENT_EXPECTED: { label: 'Chờ thanh toán', cls: 'osBadgeWarning', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  PAID:             { label: 'Đã thanh toán',  cls: 'osBadgeSuccess', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  CANCELLED:        { label: 'Đã huỷ',         cls: 'osBadgeDanger',  icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' },
  PROCESSING:       { label: 'Đang xử lý',     cls: 'osBadgeInfo',    icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' },
  SHIPPED:          { label: 'Đang giao',       cls: 'osBadgeInfo',    icon: 'M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0' },
  DELIVERED:        { label: 'Đã giao',         cls: 'osBadgeSuccess', icon: 'M5 13l4 4L19 7' },
  Completed:        { label: 'Hoàn thành',      cls: 'osBadgeSuccess', icon: 'M5 13l4 4L19 7' },
  Pending:          { label: 'Đang chờ',        cls: 'osBadgeWarning', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
};

function statusBadge(status: string) {
  const cfg = STATUS_CFG[status] ?? { label: status, cls: 'osBadgeMuted', icon: '' };
  return (
    <span className={`osBadge ${cfg.cls}`}>
      {cfg.icon && (
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d={cfg.icon} />
        </svg>
      )}
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  } catch { return dateStr; }
}

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(apiUrl('shop/orders'));
        if (res.ok) setOrders(await res.json());
        else setOrders([]);
      } catch {
        setError('Không thể tải lịch sử đơn hàng.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const myOrders = useMemo(() => orders.filter(o => {
    const matchUser = !user || user.role === 'admin' || o.user?.id === user.id || !o.user;
    const matchStatus = !filterStatus || o.status === filterStatus;
    return matchUser && matchStatus;
  }), [orders, user, filterStatus]);

  const statusCounts = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach(o => map.set(o.status, (map.get(o.status) ?? 0) + 1));
    return map;
  }, [orders]);

  const statuses = Array.from(new Set(orders.map(o => o.status).filter(Boolean)));

  const totalRevenue = useMemo(() =>
    orders.filter(o => o.status === 'PAID' || o.status === 'DELIVERED' || o.status === 'Completed')
      .reduce((s, o) => s + (o.total ?? 0), 0),
  [orders]);

  return (
    <div className="animateFadeIn">
      {/* Hero summary */}
      <div className="osHero">
        <div className="osHeroLeft">
          <h1 className="osHeroTitle">Đơn hàng của bạn</h1>
          <p className="osHeroDesc">Theo dõi trạng thái và lịch sử mua hàng tại Rainbow Shop</p>
        </div>
        <div className="osHeroStats">
          <div className="osHeroStat">
            <div className="osHeroStatVal">{orders.length}</div>
            <div className="osHeroStatLabel">Tổng đơn</div>
          </div>
          <div className="osHeroStat">
            <div className="osHeroStatVal">{statusCounts.get('PAID') ?? statusCounts.get('Completed') ?? 0}</div>
            <div className="osHeroStatLabel">Đã thanh toán</div>
          </div>
          <div className="osHeroStat">
            <div className="osHeroStatVal">{toMoney(totalRevenue)}</div>
            <div className="osHeroStatLabel">Đã chi</div>
          </div>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="osFilterBar">
        <button className={`osFilterTab${!filterStatus ? ' active' : ''}`} onClick={() => setFilterStatus('')}>
          Tất cả ({orders.length})
        </button>
        {statuses.map(s => {
          const cfg = STATUS_CFG[s];
          return (
            <button
              key={s}
              className={`osFilterTab${filterStatus === s ? ' active' : ''}`}
              onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
            >
              {cfg?.label ?? s} ({statusCounts.get(s) ?? 0})
            </button>
          );
        })}
      </div>

      {error && <div className="errorBanner">{error}</div>}

      {loading && (
        <div className="osLoadingState">
          <div className="adminSpinner" />
          <span>Đang tải đơn hàng...</span>
        </div>
      )}

      {!loading && myOrders.length === 0 && (
        <div className="osEmptyCard">
          <svg width="64" height="64" fill="none" stroke="#94a3b8" strokeWidth="1.2" viewBox="0 0 24 24">
            <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h3 className="osEmptyTitle">
            {filterStatus ? 'Không tìm thấy đơn hàng' : 'Chưa có đơn hàng nào'}
          </h3>
          <p className="osEmptyDesc">
            {filterStatus
              ? 'Không có đơn hàng nào với trạng thái đã chọn.'
              : 'Hãy khám phá cửa hàng và tạo đơn hàng đầu tiên của bạn!'}
          </p>
          {!filterStatus && <Link to="/shop" className="btn" style={{ marginTop: '0.5rem' }}>Mua sắm ngay</Link>}
        </div>
      )}

      {!loading && myOrders.length > 0 && (
        <div className="osOrderList">
          {myOrders.map(order => {
            const isExpanded = expandedId === order.id;
            const itemCount = order.items?.length ?? 0;
            return (
              <div key={order.id} className={`osOrderCard${isExpanded ? ' expanded' : ''}`}>
                {/* Header row */}
                <div className="osOrderHeader" onClick={() => setExpandedId(isExpanded ? null : order.id)}>
                  <div className="osOrderId">
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color: 'var(--primary)', flexShrink: 0 }}>
                      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <div>
                      <div className="osOrderCode">#{String(order.id).padStart(5, '0')}</div>
                      <div className="osOrderMeta">{formatDate(order.orderedDate)} · {itemCount} sản phẩm</div>
                    </div>
                  </div>
                  <div className="osOrderRight">
                    {statusBadge(order.status)}
                    <div className="osOrderTotal">{toMoney(order.total)}</div>
                    <svg className={`osChevron${isExpanded ? ' open' : ''}`} width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="osOrderBody">
                    {order.items && order.items.length > 0 ? (
                      <table className="osItemTable">
                        <thead>
                          <tr>
                            <th style={{ width: '50%' }}>Sản phẩm</th>
                            <th>Đơn giá</th>
                            <th>Số lượng</th>
                            <th style={{ textAlign: 'right' }}>Thành tiền</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.items.map((item, idx) => {
                            const name = item.product?.productName ?? `Sản phẩm #${item.product?.id ?? idx + 1}`;
                            const price = item.product?.price ?? 0;
                            const sub = item.subTotal ?? price * item.quantity;
                            return (
                              <tr key={item.id ?? idx}>
                                <td>
                                  <div className="osItemName">{name}</div>
                                </td>
                                <td className="osItemMono">{toMoney(price)}</td>
                                <td className="osItemQty">×{item.quantity}</td>
                                <td className="osItemSub">{toMoney(sub)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={3} className="osFooterLabel">Tổng cộng</td>
                            <td className="osFooterTotal">{toMoney(order.total)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    ) : (
                      <div className="osNoItems">Không có thông tin chi tiết sản phẩm.</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
