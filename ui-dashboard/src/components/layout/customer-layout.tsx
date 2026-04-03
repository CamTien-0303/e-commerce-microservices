// 'use client';

// import React from 'react';
// import { CustomerSidebar } from './customer-sidebar'; // ← import file trên

// interface CustomerLayoutProps {
//     children: React.ReactNode;
// }

// export function CustomerLayout({ children }: CustomerLayoutProps) {
//     return (
//         <div className="flex min-h-screen bg-white">
//             {/* Sidebar khách hàng */}
//             <CustomerSidebar />

//             {/* Nội dung chính */}
//             <div className="flex-1 flex flex-col min-w-0 bg-white">
//                 {/* Top header nhỏ (tùy chọn – bạn có thể xóa nếu chỉ muốn sidebar) */}
//                 <header className="h-14 border-b flex items-center px-6 bg-white sticky top-0 z-40">
//                     <div className="flex-1 flex items-center gap-4">
//                         <h1 className="font-semibold text-xl text-foreground">TienShop</h1>
//                     </div>
//                     <div className="flex items-center gap-6 text-sm font-medium">
//                         <a href="/shop" className="hover:text-[#3fe0d0] transition-colors">Cửa hàng</a>
//                         <a href="/deals" className="hover:text-[#3fe0d0] transition-colors">Khuyến mãi</a>
//                         <a href="/blog" className="hover:text-[#3fe0d0] transition-colors">Blog</a>
//                     </div>
//                 </header>

//                 {/* Nội dung trang */}
//                 <main className="flex-1 overflow-auto p-6 md:p-8">
//                     {children}
//                 </main>
//             </div>
//         </div>
//     );
// }