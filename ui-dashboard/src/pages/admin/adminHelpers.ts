export const toMoney = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
  if (Number.isNaN(n)) return '-';
  return n.toLocaleString('vi-VN') + 'đ';
};

export const getErrorMessage = async (res: Response) => {
  try {
    const data = await res.json();
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    return JSON.stringify(data);
  } catch {
    return await res.text();
  }
};

export const svgPlaceholder = (label: string) => {
  const safe = (label || '').substring(0, 20).replace(/["&'<>]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180">
    <rect width="240" height="180" fill="#e2e8f0"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="14" fill="#64748b">${safe}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PAYMENT_EXPECTED: { label: 'Chờ thanh toán', cls: 'statusWarning' },
  PAID:             { label: 'Đã thanh toán',  cls: 'statusSuccess' },
  CANCELLED:        { label: 'Đã huỷ',         cls: 'statusDanger' },
  PROCESSING:       { label: 'Đang xử lý',     cls: 'statusInfo' },
  SHIPPED:          { label: 'Đang giao',       cls: 'statusInfo' },
  DELIVERED:        { label: 'Đã giao',         cls: 'statusSuccess' },
};

export function statusBadge(status: string) {
  const s = STATUS_MAP[status] || { label: status, cls: 'statusMuted' };
  return s;
}

export function userFullName(u?: { userDetails?: { firstName?: string; lastName?: string } }): string {
  const d = u?.userDetails;
  if (!d) return '-';
  return [d.firstName, d.lastName].filter(Boolean).join(' ') || '-';
}
