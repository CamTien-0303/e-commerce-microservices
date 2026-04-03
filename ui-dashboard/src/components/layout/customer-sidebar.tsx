// 'use client';

// import React from 'react';
// import { Link, useLocation } from 'react-router-dom';
// import {
//     Home,
//     ShoppingBag,
//     Tags,
//     Heart,
//     ShoppingCart,
//     User,
//     Package,
//     ChevronLeft,
//     ChevronRight,
//     Zap,
//     Search,
//     Bell,
// } from 'lucide-react';
// import { cn } from '@/lib/utils';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { Input } from '@/components/ui/input';
// import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

// // ====================== CUSTOMER SIDEBAR (đã chỉnh sửa hoàn toàn cho khách hàng) ======================
// type NavGroup = {
//     label: string;
//     items: NavItem[];
// };

// type NavItem = {
//     key: string;
//     label: string;
//     icon: React.ReactNode;
//     href: string;
//     badge?: number;
// };

// const customerNavGroups: NavGroup[] = [
//     {
//         label: 'Khám phá',
//         items: [
//             { key: 'home', label: 'Trang chủ', icon: <Home size={18} />, href: '/' },
//             { key: 'shop', label: 'Cửa hàng', icon: <ShoppingBag size={18} />, href: '/shop' },
//             { key: 'categories', label: 'Danh mục', icon: <Tags size={18} />, href: '/categories' },
//         ],
//     },
//     {
//         label: 'Cá nhân',
//         items: [
//             { key: 'wishlist', label: 'Yêu thích', icon: <Heart size={18} />, href: '/wishlist', badge: 12 },
//             { key: 'cart', label: 'Giỏ hàng', icon: <ShoppingCart size={18} />, href: '/cart', badge: 3 },
//             { key: 'orders', label: 'Đơn hàng', icon: <Package size={18} />, href: '/orders' },
//             { key: 'account', label: 'Tài khoản', icon: <User size={18} />, href: '/account' },
//         ],
//     },
// ];

// export function CustomerSidebar() {
//     const [collapsed, setCollapsed] = React.useState(false);
//     const location = useLocation();
//     const pathname = location.pathname;

//     return (
//         <aside
//             className={cn(
//                 'flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out shrink-0 z-50 border-r border-border bg-white',
//                 collapsed ? 'w-[72px]' : 'w-[260px]'
//             )}
//         >
//             {/* Brand */}
//             <div className={cn(
//                 'flex items-center gap-3 h-14 shrink-0 border-b px-4 bg-white',
//                 collapsed && 'justify-center px-2'
//             )}>
//                 <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#3fe0d0] to-cyan-400 flex items-center justify-center shadow-inner shadow-[#3fe0d0]/30">
//                     <Zap size={20} className="text-white" />
//                 </div>
//                 {!collapsed && (
//                     <div>
//                         <span className="font-bold text-2xl tracking-tighter text-foreground">TienShop</span>
//                     </div>
//                 )}
//                 {!collapsed && (
//                     <button
//                         onClick={() => setCollapsed(true)}
//                         className="ml-auto p-1.5 rounded-xl hover:bg-secondary text-muted-foreground"
//                     >
//                         <ChevronLeft size={18} />
//                     </button>
//                 )}
//             </div>

//             {/* Search (chỉ hiện khi không collapse) */}
//             {!collapsed && (
//                 <div className="px-4 pt-4 pb-2">
//                     <div className="relative">
//                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
//                         <Input
//                             placeholder="Tìm sản phẩm..."
//                             className="pl-9 bg-white border border-border focus:border-[#3fe0d0] h-10 rounded-2xl"
//                         />
//                     </div>
//                 </div>
//             )}

//             {/* Navigation */}
//             <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
//                 {customerNavGroups.map((group) => (
//                     <div key={group.label}>
//                         {!collapsed && (
//                             <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
//                                 {group.label}
//                             </div>
//                         )}
//                         <div className="space-y-1">
//                             {group.items.map((item) => {
//                                 const isActive = pathname === item.href;
//                                 return (
//                                     <Link
//                                         key={item.key}
//                                         to={item.href}
//                                         className={cn(
//                                             'flex items-center gap-3 px-3 py-[13px] rounded-2xl text-sm font-medium transition-all group',
//                                             collapsed ? 'justify-center' : '',
//                                             isActive
//                                                 ? 'bg-[#3fe0d0] text-white shadow-md shadow-[#3fe0d0]/20'
//                                                 : 'hover:bg-secondary text-foreground'
//                                         )}
//                                     >
//                                         <span className={cn(isActive ? 'text-white' : 'text-muted-foreground group-hover:text-foreground')}>
//                                             {item.icon}
//                                         </span>
//                                         {!collapsed && <span>{item.label}</span>}
//                                         {!collapsed && item.badge && (
//                                             <Badge className="ml-auto bg-white text-[#3fe0d0] shadow-none">{item.badge}</Badge>
//                                         )}
//                                     </Link>
//                                 );
//                             })}
//                         </div>
//                     </div>
//                 ))}
//             </nav>

//             {/* Footer */}
//             <div className="border-t p-4 bg-white">
//                 {collapsed ? (
//                     <button
//                         onClick={() => setCollapsed(false)}
//                         className="w-full flex justify-center p-3 hover:bg-secondary rounded-2xl"
//                     >
//                         <ChevronRight size={20} />
//                     </button>
//                 ) : (
//                     <div className="flex items-center gap-3">
//                         <Avatar className="h-9 w-9 border-2 border-[#3fe0d0]/20">
//                             <AvatarImage src="https://i.pravatar.cc/128" />
//                             <AvatarFallback>CT</AvatarFallback>
//                         </Avatar>
//                         <div className="flex-1 text-sm">
//                             <div className="font-semibold">Chào CamTien!</div>
//                             <div className="text-xs text-muted-foreground">customer@tienshop.vn</div>
//                         </div>
//                         <Button variant="ghost" size="icon" className="h-8 w-8">
//                             <Bell size={18} />
//                         </Button>
//                     </div>
//                 )}
//             </div>
//         </aside>
//     );
// }