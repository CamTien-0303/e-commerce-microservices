import { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import { Link, useNavigate } from 'react-router-dom';

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

const svgPlaceholder = (label: string) => {
  const safe = (label || '').substring(0, 20).replace(/["&'<>]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">
    <rect width="80" height="80" fill="#e0e7ff" rx="8"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Inter,Arial" font-size="9" fill="#6366f1">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export function CartPage() {
  const { items, removeItem, updateQty, clearCart, totalCount, totalPrice } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon] = useState('');

  if (items.length === 0) {
    return (
      <div className="animateFadeIn">
        {/* Stepper */}
        <div className="stepper">
          <div className="stepperStep">
            <div className="stepperCircle active">1</div>
            <span className="stepperLabel active">Giỏ hàng</span>
          </div>
          <div className="stepperLine" />
          <div className="stepperStep">
            <div className="stepperCircle">2</div>
            <span className="stepperLabel">Thanh toán</span>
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
          <div className="topMeta" style={{ marginBottom: 20 }}>
            Hãy thêm sản phẩm yêu thích vào giỏ hàng nhé!
          </div>
          <Link to="/shop" className="btn">🏪 Khám phá cửa hàng</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animateFadeIn">
      {/* Stepper */}
      <div className="stepper">
        <div className="stepperStep">
          <div className="stepperCircle active">1</div>
          <span className="stepperLabel active">Giỏ hàng</span>
        </div>
        <div className="stepperLine" />
        <div className="stepperStep">
          <div className="stepperCircle">2</div>
          <span className="stepperLabel">Thanh toán</span>
        </div>
        <div className="stepperLine" />
        <div className="stepperStep">
          <div className="stepperCircle">3</div>
          <span className="stepperLabel">Hoàn tất</span>
        </div>
      </div>

      <div className="topbar">
        <div className="title">Giỏ hàng của bạn</div>
        <button
          id="clear-cart-btn"
          className="btn btnDanger"
          style={{ fontSize: '0.82rem' }}
          onClick={() => { if (window.confirm('Xóa toàn bộ giỏ hàng?')) clearCart(); }}
        >
          🗑️ Xóa tất cả
        </button>
      </div>

      <div className="cartLayout">
        {/* Item list */}
        <div className="cartList">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="cartItem">
              <img
                src={product.imageUrl || svgPlaceholder(product.productName)}
                alt={product.productName}
                className="cartItemImg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = svgPlaceholder(product.productName);
                }}
              />
              <div className="cartItemInfo">
                <div className="cartItemName">{product.productName}</div>
                {product.category && <div className="cartItemCat">#{product.category}</div>}
                <div className="cartItemPrice">{toMoney(product.price)} / sản phẩm</div>
              </div>

              <div className="qtyControls">
                <button
                  id={`qty-dec-${product.id}`}
                  className="qtyBtn"
                  onClick={() => updateQty(product.id!, quantity - 1)}
                >−</button>
                <span className="qtyValue">{quantity}</span>
                <button
                  id={`qty-inc-${product.id}`}
                  className="qtyBtn"
                  onClick={() => updateQty(product.id!, quantity + 1)}
                >+</button>
              </div>

              <div className="cartItemSubtotal">{toMoney(quantity * Number(product.price))}</div>

              <button
                id={`remove-${product.id}`}
                className="cartItemRemove"
                onClick={() => removeItem(product.id!)}
                title="Xóa"
              >✕</button>
            </div>
          ))}
        </div>

        {/* Order summary */}
        <div className="cartSummary">
          <div className="cartSummaryTitle">Tóm tắt đơn hàng</div>

          <div className="cartSummaryRows">
            <div className="cartSummaryRow">
              <span>Số sản phẩm</span>
              <span style={{ fontWeight: 600 }}>{totalCount}</span>
            </div>
            <div className="cartSummaryRow">
              <span>Tạm tính</span>
              <span>{toMoney(totalPrice)}</span>
            </div>
            <div className="cartSummaryRow">
              <span>Phí vận chuyển</span>
              <span className="freeLabel">Miễn phí</span>
            </div>
          </div>

          {/* Coupon */}
          <div className="couponRow">
            <input
              className="couponInput"
              placeholder="Mã giảm giá..."
              value={coupon}
              onChange={e => setCoupon(e.target.value)}
            />
            <button className="btn btnOutline" style={{ flexShrink: 0 }}>
              Áp dụng
            </button>
          </div>

          <div className="cartSummaryTotal" style={{ marginTop: '1.25rem' }}>
            <span>Tổng cộng</span>
            <span className="totalAmount">{toMoney(totalPrice)}</span>
          </div>

          <button
            id="checkout-btn"
            className="btn checkoutBtn"
            onClick={() => navigate('/payment')}
          >
            Tiến hành thanh toán →
          </button>

          <Link to="/shop" className="continueShopping">
            ← Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
}
