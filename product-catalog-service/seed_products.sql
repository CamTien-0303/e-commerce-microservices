-- Chạy script này trong SQL Server Management Studio (SSMS)
-- Database: product_catalog
-- Mục đích: Chèn lại dữ liệu sản phẩm với Unicode (tiếng Việt) đúng chuẩn

USE product_catalog;
GO

-- Xóa dữ liệu cũ bị lỗi font (nếu còn)
DELETE FROM products;
GO

-- Chèn lại 9 sản phẩm gốc với tiếng Việt đúng (dùng N'' prefix cho NVARCHAR)
INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Váy Maxi Hoa Nhí', 790000, N'Váy maxi hoa nhí phong cách nữ tính', N'Dress', 10);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Đầm Công Sở Tay Lỡ', 690000, N'Đầm công sở thanh lịch tay lỡ', N'Dress', 8);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Áo Thun Nữ Basic', 199000, N'Áo thun nữ basic thoải mái', N'Top', 20);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Áo Sơ Mi Trắng Form Regular', 329000, N'Áo sơ mi trắng form regular thanh lịch', N'Top', 15);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Quần Jeans Ống Suông', 459000, N'Quần jeans ống suông trẻ trung', N'Bottom', 12);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Chân Váy Xếp Ly', 349000, N'Chân váy xếp ly duyên dáng', N'Skirt', 10);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Áo Khoác Cardigan Len Mỏng', 399000, N'Áo khoác cardigan len mỏng giữ ấm', N'Outerwear', 7);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Váy Body Dự Tiệc', 950000, N'Váy body ôm sát dự tiệc sang trọng', N'Dress', 5);

INSERT INTO products (product_name, price, discription, category, availability) VALUES
(N'Vay Da Hoi', 790000, N'Váy dạ hội lộng lẫy', N'Dress', 3);

GO

PRINT N'Đã chèn lại 9 sản phẩm với Unicode tiếng Việt thành công!';
GO
