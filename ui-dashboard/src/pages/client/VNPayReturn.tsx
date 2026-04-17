import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiUrl } from '../../lib/apiBase';

interface PaymentResult {
  success: boolean;
  isValid: boolean;
  message: string;
  vnp_ResponseCode: string;
  vnp_TxnRef: string;
  vnp_Amount: string;
  vnp_OrderInfo: string;
  vnp_TransactionNo: string;
  vnp_BankCode: string;
  vnp_PayDate: string;
}

const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

const RESPONSE_CODES: Record<string, string> = {
  '00': 'Giao dịch thành công',
  '07': 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường).',
  '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking tại ngân hàng.',
  '10': 'Xác thực không đúng quá 3 lần',
  '11': 'Đã hết hạn chờ thanh toán. Xin quý khách vui lòng thực hiện lại giao dịch.',
  '12': 'Thẻ/Tài khoản bị khóa.',
  '13': 'Sai mật khẩu OTP',
  '24': 'Khách hàng hủy giao dịch',
  '51': 'Tài khoản không đủ số dư',
  '65': 'Tài khoản đã vượt quá hạn mức giao dịch trong ngày.',
  '75': 'Ngân hàng thanh toán đang bảo trì.',
  '79': 'Nhập sai mật khẩu thanh toán quá số lần quy định.',
  '99': 'Lỗi không xác định',
};

export function VNPayReturnPage() {
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const params = new URLSearchParams();
        searchParams.forEach((value, key) => {
          params.append(key, value);
        });

        const res = await fetch(apiUrl('payments/vnpay/return') + '?' + params.toString());
        if (res.ok) {
          setResult(await res.json());
        } else {
          setResult({
            success: false,
            isValid: false,
            message: 'Không thể xác minh kết quả thanh toán',
            vnp_ResponseCode: '',
            vnp_TxnRef: '',
            vnp_Amount: '',
            vnp_OrderInfo: '',
            vnp_TransactionNo: '',
            vnp_BankCode: '',
            vnp_PayDate: '',
          });
        }
      } catch {
        setResult({
          success: false,
          isValid: false,
          message: 'Lỗi kết nối đến server',
          vnp_ResponseCode: '',
          vnp_TxnRef: '',
          vnp_Amount: '',
          vnp_OrderInfo: '',
          vnp_TransactionNo: '',
          vnp_BankCode: '',
          vnp_PayDate: '',
        });
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [searchParams]);

  if (loading) {
    return (
      <div className="animateFadeIn" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Đang xác minh thanh toán...</div>
      </div>
    );
  }

  const isSuccess = result?.success && result?.vnp_ResponseCode === '00';
  const responseMsg = RESPONSE_CODES[result?.vnp_ResponseCode || ''] || 'Lỗi không xác định';
  const displayAmount = result?.vnp_Amount ? Number(result.vnp_Amount) / 100 : 0;

  return (
    <div className="animateFadeIn">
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
          <div className={`stepperCircle ${isSuccess ? 'done' : 'active'}`}>
            {isSuccess ? '✓' : '!'}
          </div>
          <span className="stepperLabel active">Kết quả</span>
        </div>
      </div>

      <div className="paymentSuccess">
        <div className="paymentSuccessIcon">{isSuccess ? '🎉' : '❌'}</div>
        <h2 className="paymentSuccessTitle">
          {isSuccess ? 'Thanh toán thành công!' : 'Thanh toán thất bại'}
        </h2>
        <p className="paymentSuccessMsg">{responseMsg}</p>

        {result && (
          <div className="vnpayResultDetails">
            <div className="vnpayResultRow">
              <span>Mã đơn hàng</span>
              <strong>#{result.vnp_TxnRef}</strong>
            </div>
            {displayAmount > 0 && (
              <div className="vnpayResultRow">
                <span>Số tiền</span>
                <strong>{toMoney(displayAmount)}</strong>
              </div>
            )}
            {result.vnp_BankCode && (
              <div className="vnpayResultRow">
                <span>Ngân hàng</span>
                <strong>{result.vnp_BankCode}</strong>
              </div>
            )}
            {result.vnp_TransactionNo && (
              <div className="vnpayResultRow">
                <span>Mã giao dịch VNPay</span>
                <strong>{result.vnp_TransactionNo}</strong>
              </div>
            )}
            {result.vnp_PayDate && (
              <div className="vnpayResultRow">
                <span>Thời gian</span>
                <strong>{result.vnp_PayDate}</strong>
              </div>
            )}
          </div>
        )}

        <div className="paymentSuccessActions">
          <Link to="/shop" className="btn">🏪 Tiếp tục mua sắm</Link>
          <Link to="/orders" className="btn btnSuccess">📦 Xem đơn hàng</Link>
        </div>
      </div>
    </div>
  );
}
