-- Chạy script này trong SQL Server Management Studio (SSMS)
-- Database: product_catalog

USE product_catalog;
GO

ALTER TABLE products ALTER COLUMN product_name NVARCHAR(255) NOT NULL;
ALTER TABLE products ALTER COLUMN discription NVARCHAR(500);
ALTER TABLE products ALTER COLUMN category NVARCHAR(255) NOT NULL;
ALTER TABLE products ALTER COLUMN image_url NVARCHAR(500);
GO

PRINT N'Đã chuyển các cột sang NVARCHAR thành công!';
GO
