import React, { useState } from 'react';
import { apiUrl } from '../../lib/apiBase';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

type PaymentMethod = 'COD' | 'BANK_TRANSFER' | 'VNPAY';

export function PaymentPage() {
  const { items, totalPrice, totalCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: '',
    address: '',
    note: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (items.length === 0 && !success) {
    return (
      <div className="animateFadeIn">
        <div className="stepper">
          <div className="stepperStep">
            <div className="stepperCircle done">✓</div>
            <span className="stepperLabel">Giỏ hàng</span>
          </div>
          <div className="stepperLine done" />
          <div className="stepperStep">
            <div className="stepperCircle active">2</div>
            <span className="stepperLabel active">Thanh toán</span>
          </div>
          <div className="stepperLine" />
          <div className="stepperStep">
            <div className="stepperCircle">3</div>
            <span className="stepperLabel">Hoàn tất</span>
          </div>
        </div>
        <div className="emptyState" style={{ paddingTop: '3rem' }}>
          <div className="emptyStateIcon">🛒</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 6 }}>Giỏ hàng trống</div>
          <div className="topMeta" style={{ marginBottom: 20 }}>Thêm sản phẩm vào giỏ trước khi thanh toán.</div>
          <Link to="/shop" className="btn">🏪 Khám phá cửa hàng</Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="animateFadeIn">
        {/* Stepper – step 3 done */}
        <div className="stepper">
          <div className="stepperStep">
            <div className="stepperCircle done">✓</div>
            <span className="stepperLabel">Giỏ hàng</span>
          </div>
          <div className="stepperLine done" />
          <div className="stepperStep">
            <div className="stepperCircle done">✓</div>
            <span className="stepperLabel">Thanh toán</span>
          </div>
          <div className="stepperLine done" />
          <div className="stepperStep">
            <div className="stepperCircle done">✓</div>
            <span className="stepperLabel active">Hoàn tất</span>
          </div>
        </div>

        <div className="paymentSuccess">
          <div className="paymentSuccessIcon">🎉</div>
          <h2 className="paymentSuccessTitle">Đặt hàng thành công!</h2>
          <p className="paymentSuccessMsg">
            Cảm ơn bạn đã tin tưởng Rainbow Shop! Đơn hàng đã được ghi nhận và đang được xử lý.
          </p>
          <div className="paymentSuccessActions">
            <button className="btn" onClick={() => navigate('/shop')}>🏪 Tiếp tục mua sắm</button>
            <button className="btn btnSuccess" onClick={() => navigate('/orders')}>📦 Xem đơn hàng</button>
          </div>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const createOrder = async () => {
    const payload = {
      user: { id: user?.id ?? 2, userName: user?.userName ?? '' },
      status: 'PAYMENT_EXPECTED',
      total: totalPrice,
      items: items.map(({ product, quantity }) => ({
        quantity,
        subTotal: Number(product.price) * quantity,
        product: {
          productName: product.productName,
          price: product.price,
        },
      })),
    };

    const res = await fetch(apiUrl('shop/orders'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok && res.status !== 201) {
      const text = await res.text().catch(() => '');
      throw new Error(`Lỗi từ server (${res.status}): ${text || 'Vui lòng thử lại.'}`);
    }

    return await res.json();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.fullName.trim()) { setError('Vui lòng nhập họ tên.'); return; }
    if (!form.phone.trim()) { setError('Vui lòng nhập số điện thoại.'); return; }
    if (!form.address.trim()) { setError('Vui lòng nhập địa chỉ giao hàng.'); return; }

    setLoading(true);
    try {
      const order = await createOrder();

      if (paymentMethod === 'VNPAY') {
        const vnpayRes = await fetch(apiUrl('payments/vnpay/create'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id,
            amount: Math.round(totalPrice),
            orderInfo: `Thanh toan don hang #${order.id}`,
          }),
        });

        if (vnpayRes.ok) {
          const data = await vnpayRes.json();
          if (data.paymentUrl) {
            clearCart();
            window.location.href = data.paymentUrl;
            return;
          }
        }
        setError('Không thể tạo liên kết thanh toán VNPay. Vui lòng thử lại.');
      } else {
        clearCart();
        setSuccess(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg) {
        setError(msg);
      } else {
        clearCart();
        setSuccess(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animateFadeIn">
      {/* Stepper – step 2 active */}
      <div className="stepper">
        <div className="stepperStep">
          <div className="stepperCircle done">✓</div>
          <span className="stepperLabel">Giỏ hàng</span>
        </div>
        <div className="stepperLine done" />
        <div className="stepperStep">
          <div className="stepperCircle active">2</div>
          <span className="stepperLabel active">Thanh toán</span>
        </div>
        <div className="stepperLine" />
        <div className="stepperStep">
          <div className="stepperCircle">3</div>
          <span className="stepperLabel">Hoàn tất</span>
        </div>
      </div>

      <div className="topbar">
        <div className="title">Thanh toán</div>
      </div>

      <div className="paymentLayout">
        {/* Form */}
        <form className="paymentForm card" onSubmit={handleSubmit}>
          <div className="paymentSection">
            <div className="paymentSectionTitle">📦 Thông tin giao hàng</div>
            <div className="formGroup">
              <label htmlFor="pay-fullname">Họ và tên *</label>
              <input id="pay-fullname" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Nguyễn Văn A" />
            </div>
            <div className="formGroup">
              <label htmlFor="pay-phone">Số điện thoại *</label>
              <input id="pay-phone" name="phone" value={form.phone} onChange={handleChange} placeholder="0901234567" type="tel" />
            </div>
            <div className="formGroup">
              <label htmlFor="pay-address">Địa chỉ giao hàng *</label>
              <input id="pay-address" name="address" value={form.address} onChange={handleChange} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" />
            </div>
            <div className="formGroup">
              <label htmlFor="pay-note">Ghi chú</label>
              <textarea id="pay-note" name="note" value={form.note} onChange={handleChange} placeholder="Ghi chú cho đơn hàng (không bắt buộc)" />
            </div>
          </div>

          <div className="paymentSection">
            <div className="paymentSectionTitle">💰 Phương thức thanh toán</div>
            <div className="paymentMethods">
              <label className={`paymentMethodCard${paymentMethod === 'COD' ? ' selected' : ''}`} onClick={() => setPaymentMethod('COD')}>
                <input type="radio" name="pm" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
                <div className="paymentMethodIcon">🚚</div>
                <div>
                  <div className="paymentMethodLabel">Thanh toán khi nhận hàng (COD)</div>
                  <div className="paymentMethodDesc">Thanh toán bằng tiền mặt khi nhận hàng</div>
                </div>
              </label>
              <label className={`paymentMethodCard${paymentMethod === 'BANK_TRANSFER' ? ' selected' : ''}`} onClick={() => setPaymentMethod('BANK_TRANSFER')}>
                <input type="radio" name="pm" value="BANK_TRANSFER" checked={paymentMethod === 'BANK_TRANSFER'} onChange={() => setPaymentMethod('BANK_TRANSFER')} />
                <div className="paymentMethodIcon">🏦</div>
                <div>
                  <div className="paymentMethodLabel">Chuyển khoản ngân hàng</div>
                  <div className="paymentMethodDesc">Chuyển khoản trước, xác nhận qua email</div>
                </div>
              </label>
              <label className={`paymentMethodCard${paymentMethod === 'VNPAY' ? ' selected' : ''}`} onClick={() => setPaymentMethod('VNPAY')}>
                <input type="radio" name="pm" value="VNPAY" checked={paymentMethod === 'VNPAY'} onChange={() => setPaymentMethod('VNPAY')} />
                <div className="paymentMethodIcon">💳</div>
                <div>
                  <div className="paymentMethodLabel">Thanh toán qua VNPay</div>
                  <div className="paymentMethodDesc">ATM / Visa / MasterCard / QR Code qua cổng VNPay</div>
                </div>
              </label>
            </div>
          </div>

          {error && <div className="errorBanner">{error}</div>}

          <div className="paymentFormActions">
            <Link to="/cart" className="btn btnOutline">← Quay lại giỏ</Link>
            <button
              id="place-order-btn"
              type="submit"
              className="btn"
              style={{ minWidth: 180, fontSize: '0.9rem' }}
              disabled={loading}
            >
              {loading ? '⏳ Đang xử lý...' : '✅ Đặt hàng ngay'}
            </button>
          </div>
        </form>

        {/* Summary */}
        <div className="paymentSummaryPanel">
          <div className="cartSummaryTitle">📋 Đơn hàng ({totalCount} SP)</div>
          <div className="paymentItemList">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="paymentItem">
                <div className="paymentItemName">
                  {product.productName}
                  <span className="paymentItemQty"> × {quantity}</span>
                </div>
                <div className="paymentItemPrice">{toMoney(quantity * Number(product.price))}</div>
              </div>
            ))}
          </div>

          <div style={{ height: 1, background: 'var(--border-color)', margin: '1rem 0' }} />

          <div className="cartSummaryRow">
            <span>Tạm tính</span>
            <span>{toMoney(totalPrice)}</span>
          </div>
          <div className="cartSummaryRow">
            <span>Phí vận chuyển</span>
            <span className="freeLabel">Miễn phí</span>
          </div>
          <div className="cartSummaryTotal" style={{ marginTop: 12 }}>
            <span>Tổng thanh toán</span>
            <span className="totalAmount">{toMoney(totalPrice)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
