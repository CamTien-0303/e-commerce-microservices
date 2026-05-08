import { useCallback, useEffect, useState } from 'react';
import { apiUrl } from '../../lib/apiBase';
import type { AdminUser } from './adminTypes';
import { getErrorMessage, userFullName } from './adminHelpers';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('accounts/users'));
      if (res.ok) setUsers(await res.json());
      else if (res.status === 404) setUsers([]);
    } catch {
      setErrorMsg('Không tải được danh sách user.');
    }
  }, []);

  useEffect(() => {
    (async () => { setLoading(true); await fetchUsers(); setLoading(false); })();
  }, [fetchUsers]);

  const showErr = (e: unknown) => { setErrorMsg(e instanceof Error ? e.message : String(e)); setTimeout(() => setErrorMsg(''), 5000); };
  const showOk = (m: string) => { setSuccessMsg(m); setTimeout(() => setSuccessMsg(''), 3000); };

  const saveUser = async (u: AdminUser) => {
    try {
      const isEdit = !!u.id;
      const res = await fetch(isEdit ? apiUrl(`accounts/users/${u.id}`) : apiUrl('accounts/users'), {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(u),
      });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchUsers();
      setEditing(null);
      showOk(isEdit ? 'Đã cập nhật user.' : 'Đã tạo user mới.');
    } catch (e) { showErr(e); }
  };

  const deleteUser = async (id: number) => {
    if (!confirm('Xóa user này?')) return;
    try {
      const res = await fetch(apiUrl(`accounts/users/${id}`), { method: 'DELETE' });
      if (!res.ok) throw new Error(await getErrorMessage(res));
      await fetchUsers();
      showOk('Đã xóa user.');
    } catch (e) { showErr(e); }
  };

  const openNew = () => setEditing({
    userName: '', userPassword: '', active: 1,
    userDetails: { firstName: '', lastName: '', email: '', phoneNumber: '' },
    role: { roleName: 'ROLE_USER' },
  });

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    const name = userFullName(u).toLowerCase();
    return name.includes(q) || u.userName?.toLowerCase().includes(q) || u.userDetails?.email?.toLowerCase().includes(q);
  });

  const activeCount = users.filter(u => u.active === 1).length;

  return (
    <div className="animateFadeIn adminPage">
      {errorMsg && <div className="adminAlert adminAlertDanger">{errorMsg}</div>}
      {successMsg && <div className="adminAlert adminAlertSuccess">{successMsg}</div>}

      {/* Stats row */}
      <div className="adminStatsRow">
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconPrimary">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 20h5v-2a3 3 0 00-5.356-1.857M9 20H4v-2a3 3 0 015.356-1.857M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </div>
          <div><div className="adminStatValue">{users.length}</div><div className="adminStatLabel">Tổng users</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconSuccess">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div><div className="adminStatValue">{activeCount}</div><div className="adminStatLabel">Active</div></div>
        </div>
        <div className="adminStatCard">
          <div className="adminStatIcon adminStatIconDanger">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636"/></svg>
          </div>
          <div><div className="adminStatValue">{users.length - activeCount}</div><div className="adminStatLabel">Inactive</div></div>
        </div>
      </div>

      <div className="adminCard">
        <div className="adminCardHeader">
          <div>
            <h2 className="adminCardTitle">Danh sách người dùng</h2>
            <p className="adminCardSubtitle">{users.length} tài khoản trong hệ thống</p>
          </div>
          <div className="adminCardActions">
            <div className="adminSearchWrap">
              <svg className="adminSearchIcon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input className="adminSearchInput" placeholder="Tìm user..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button type="button" className="btn btnPrimary" onClick={openNew}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Thêm user
            </button>
          </div>
        </div>
        <div className="adminCardBody">
          {loading ? (
            <div className="adminTableSkeleton">
              <div className="adminSpinner" />
              <span>Đang tải dữ liệu…</span>
            </div>
          ) : (
            <div className="tableScroll">
              <table className="adminDataTable">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Người dùng</th>
                    <th>Username</th>
                    <th>Vai trò</th>
                    <th>SĐT</th>
                    <th>Địa chỉ</th>
                    <th>Trạng thái</th>
                    <th className="text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, idx) => {
                    const d = u.userDetails;
                    const addr = [d?.street, d?.streetNumber, d?.locality, d?.zipCode, d?.country].filter(Boolean).join(', ');
                    return (
                      <tr key={u.id}>
                        <td className="adminCellMono">{idx + 1}</td>
                        <td>
                          <div className="adminUserCell">
                            <div className="adminAvatarSm">{(d?.firstName || u.userName || '?')[0].toUpperCase()}</div>
                            <div>
                              <div className="adminCellTitle">{userFullName(u)}</div>
                              <div className="adminCellMuted">{d?.email || '-'}</div>
                            </div>
                          </div>
                        </td>
                        <td><code className="adminCodeTag">{u.userName}</code></td>
                        <td><span className="adminRoleTag">{u.role?.roleName || '-'}</span></td>
                        <td>{d?.phoneNumber || '-'}</td>
                        <td><span className="adminCellTruncate" title={addr}>{addr || '-'}</span></td>
                        <td>
                          <span className={`adminBadge ${u.active === 1 ? 'adminBadgeSuccess' : 'adminBadgeDanger'}`}>
                            {u.active === 1 ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="text-right cellActions">
                          <button type="button" className="adminIconBtn" title="Sửa" onClick={() => setEditing(u)}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button type="button" className="adminIconBtn adminIconBtnDanger" title="Xóa" onClick={() => u.id && deleteUser(u.id)}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6m5 0V4a2 2 0 012-2h0a2 2 0 012 2v2"/></svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={8} className="adminEmptyRow">Không tìm thấy user nào</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {editing && (
        <div className="adminModalOverlay" onClick={() => setEditing(null)}>
          <div className="adminModal animateFadeIn" onClick={e => e.stopPropagation()}>
            <div className="adminModalHeader">
              <h3 className="adminModalTitle">{editing.id ? 'Chỉnh sửa user' : 'Thêm user mới'}</h3>
              <button type="button" className="adminModalClose" onClick={() => setEditing(null)}>&times;</button>
            </div>
            <div className="adminModalBody">
              <div className="adminFormGrid">
                <div className="adminFormGroup">
                  <label className="adminLabel">Username <span className="adminRequired">*</span></label>
                  <input className="adminInput" value={editing.userName} onChange={e => setEditing({ ...editing, userName: e.target.value })} />
                </div>
                {!editing.id && (
                  <div className="adminFormGroup">
                    <label className="adminLabel">Mật khẩu <span className="adminRequired">*</span></label>
                    <input className="adminInput" type="password" value={editing.userPassword || ''} onChange={e => setEditing({ ...editing, userPassword: e.target.value })} />
                  </div>
                )}
                <div className="adminFormGroup">
                  <label className="adminLabel">Họ</label>
                  <input className="adminInput" value={editing.userDetails?.firstName || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, firstName: e.target.value } })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Tên</label>
                  <input className="adminInput" value={editing.userDetails?.lastName || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, lastName: e.target.value } })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Email</label>
                  <input className="adminInput" type="email" value={editing.userDetails?.email || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, email: e.target.value } })} />
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">SĐT</label>
                  <input className="adminInput" value={editing.userDetails?.phoneNumber || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, phoneNumber: e.target.value } })} />
                </div>
                <div className="adminFormGroup adminFormGroupFull">
                  <label className="adminLabel">Địa chỉ</label>
                  <div className="adminAddressGrid">
                    <input className="adminInput" placeholder="Đường" value={editing.userDetails?.street || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, street: e.target.value } })} />
                    <input className="adminInput" placeholder="Số nhà" value={editing.userDetails?.streetNumber || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, streetNumber: e.target.value } })} />
                    <input className="adminInput" placeholder="Khu vực" value={editing.userDetails?.locality || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, locality: e.target.value } })} />
                    <input className="adminInput" placeholder="Zip" value={editing.userDetails?.zipCode || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, zipCode: e.target.value } })} />
                    <input className="adminInput" placeholder="Quốc gia" value={editing.userDetails?.country || ''} onChange={e => setEditing({ ...editing, userDetails: { ...editing.userDetails, country: e.target.value } })} />
                  </div>
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Vai trò</label>
                  <select className="adminSelect" value={editing.role?.roleName || 'ROLE_USER'} onChange={e => setEditing({ ...editing, role: { ...editing.role, roleName: e.target.value } })}>
                    <option value="ROLE_USER">ROLE_USER</option>
                    <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                  </select>
                </div>
                <div className="adminFormGroup">
                  <label className="adminLabel">Trạng thái</label>
                  <select className="adminSelect" value={editing.active ?? 0} onChange={e => setEditing({ ...editing, active: Number(e.target.value) })}>
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="adminModalFooter">
              <button type="button" className="btn btnGhost" onClick={() => setEditing(null)}>Hủy</button>
              <button type="button" className="btn btnPrimary" onClick={() => saveUser(editing)}>
                {editing.id ? 'Cập nhật' : 'Tạo mới'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
