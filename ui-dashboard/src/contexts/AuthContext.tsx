import React, { createContext, useContext, useMemo, useState } from 'react';
import { apiUrl } from '../lib/apiBase';

/**
 * AuthContext
 * - Calls real backend API for login/register via API Gateway (port 8900).
 * - Stores current user in localStorage.
 */

export type Role = 'admin' | 'user';

export type AuthUser = {
  id: number;
  name: string;
  userName: string;
  email: string;
  role: Role;
};

type AuthContextValue = {
  user: AuthUser | null;
  login: (userName: string, password: string) => Promise<AuthUser>;
  register: (userName: string, password: string, firstName: string, lastName: string, email: string) => Promise<AuthUser>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const LS_KEY = 'rf_auth_user_v1';

function parseStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function mapRole(roleName: string | undefined): Role {
  if (!roleName) return 'user';
  if (roleName.toUpperCase().includes('ADMIN')) return 'admin';
  return 'user';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => parseStoredUser());

  const login = async (userName: string, password: string): Promise<AuthUser> => {
    const trimUser = (userName || '').trim();
    const trimPwd = (password || '').trim();

    if (!trimUser) throw new Error('Vui lòng nhập tên đăng nhập.');
    if (!trimPwd) throw new Error('Vui lòng nhập mật khẩu.');

    const res = await fetch(apiUrl('accounts/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userName: trimUser, userPassword: trimPwd }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `Lỗi đăng nhập (${res.status})`);
    }

    const authUser: AuthUser = {
      id: data.id,
      name: data.userDetails?.firstName
        ? `${data.userDetails.firstName} ${data.userDetails.lastName || ''}`.trim()
        : data.userName,
      userName: data.userName,
      email: data.userDetails?.email || '',
      role: mapRole(data.role),
    };

    setUser(authUser);
    localStorage.setItem(LS_KEY, JSON.stringify(authUser));
    return authUser;
  };

  const register = async (
    userName: string,
    password: string,
    firstName: string,
    lastName: string,
    email: string
  ): Promise<AuthUser> => {
    const trimUser = (userName || '').trim();
    const trimPwd = (password || '').trim();
    const trimFirst = (firstName || '').trim();
    const trimLast = (lastName || '').trim();
    const trimEmail = (email || '').trim();

    if (!trimUser) throw new Error('Vui lòng nhập tên đăng nhập.');
    if (!trimPwd) throw new Error('Vui lòng nhập mật khẩu.');
    if (!trimFirst) throw new Error('Vui lòng nhập họ.');
    if (!trimEmail) throw new Error('Vui lòng nhập email.');

    const res = await fetch(apiUrl('accounts/registration'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userName: trimUser,
        userPassword: trimPwd,
        userDetails: {
          firstName: trimFirst,
          lastName: trimLast,
          email: trimEmail,
        },
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || `Lỗi đăng ký (${res.status})`);
    }

    // Auto-login after registration
    const authUser: AuthUser = {
      id: data.id,
      name: data.userDetails?.firstName
        ? `${data.userDetails.firstName} ${data.userDetails.lastName || ''}`.trim()
        : data.userName,
      userName: data.userName,
      email: data.userDetails?.email || trimEmail,
      role: mapRole(data.role),
    };

    setUser(authUser);
    localStorage.setItem(LS_KEY, JSON.stringify(authUser));
    return authUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(LS_KEY);
  };

  const value = useMemo<AuthContextValue>(() => ({ user, login, register, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>.');
  return ctx;
}
