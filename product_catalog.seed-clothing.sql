/*
 Seed clothing/fashion products for product-catalog-service.
 Run this script in SQL Server Management Studio.
 This script is now "replace mode": every run will DELETE + RESEED and re-insert all sample rows.
*/

USE [product_catalog];
GO

DELETE FROM [dbo].[products];
DBCC CHECKIDENT ('[dbo].[products]', RESEED, 0);
GO

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Váy Maxi Hoa Nhí', 790000, N'Váy maxi chất voan, mặc đi chơi hoặc dạo phố.', N'Dress', 35);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Đầm Công Sở Tay Lỡ', 690000, N'Đầm công sở form đứng, chất liệu co giãn nhẹ.', N'Dress', 22);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Áo Thun Nữ Basic', 199000, N'Áo thun cotton thoáng mát, dễ phối đồ.', N'Top', 80);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Áo Sơ Mi Trắng Form Regular', 329000, N'Áo sơ mi trắng phù hợp đi làm và đi học.', N'Top', 44);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Quần Jeans Ống Suông', 459000, N'Quần jeans ống suông dễ phối với áo thun/sơ mi.', N'Bottom', 38);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Chân Váy Xếp Ly', 349000, N'Chân váy xếp ly phong cách trẻ trung.', N'Skirt', 27);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Áo Khoác Cardigan Len Mỏng', 399000, N'Cardigan len mỏng cho thời tiết se lạnh.', N'Outerwear', 19);

INSERT INTO [dbo].[products] ([product_name], [price], [discription], [category], [availability])
VALUES (N'Váy Body Dự Tiệc', 950000, N'Váy body tôn dáng, phù hợp đi tiệc tối.', N'Dress', 12);

GO

SELECT [id], [product_name], [price], [discription], [category], [availability]
FROM [dbo].[products]
ORDER BY [id];
GO
