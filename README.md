# REST Microservices architecture for E-commerce

> Implementation of a REST Microservices in an E-Commerce with Spring boot, Cloud and multiple modules.                

### Table of contents

- [Project architecture](#Project-architecture)
- [Tools and Technologies](#technologies)
- [Features](#features)
- [Status](#status)
- [Contact](#contact)

### Project architecture
 
![micro](https://user-images.githubusercontent.com/50141193/58799788-845b1c00-8606-11e9-924b-1b4c03a9091c.png)

### Tools and Technologies

- **Java 8**
- **Spring Boot** - version 2.1.5 RELEASE
- **Spring Web MVC** - version 5.1.7 RELEASE
- **Spring SESSION** - version 2.1.6 RELEASE
- **Spring Cloud - Open Feign** - version 2.1.1 RELEASE
- **Netflix Zuul** - version 1.3.1 
- **Netflix Eureka Client/Server** - version 2.1.1
- **Netflix Ribbon** - version 2.3.0
- **Redis Client : JEDIS** - version 2.9.3
- **Spring Data REDIS** - version 2.1.8 RELEASE
- **Spring Data JPA** - version 2.1.8 RELEASE 
- **Hibernate** - version 5.0.4 Finale
- **SQL Database engine** : Microsoft SQL 2016
- **NOSQL Database engine** : Redis 3.2.100
- **Maven**

### Features

1. **Administrator :**

   - Users management
   - Products management
   - Orders management
   - Recommendations management

2. **User** :

   - Registration
   - Shopping cart (for guest or logged user)
   - Order
   - Product recommendation 
   - Product catalog
   
### Status:

**Application status :** BETA 

### Local data profile: Clothing/Fashion

This project keeps the same microservices and APIs (`/products`, `/cart`, `/order`, `/recommendations`), but you can run it with clothing/fashion sample data (dress, top, bottom, skirt).

#### Seed product catalog (SQL Server)

1. Open SQL Server Management Studio and connect to your SQL Server instance.
2. Open and run file: `product_catalog.seed-clothing.sql`.
3. Verify seeded records:
   - `GET http://localhost:8810/products`
   - `GET http://localhost:8900/api/catalog/products`
   - `GET http://localhost:8900/api/catalog/products?category=Dress`

#### Quick Postman flow with clothing data

1. Get products:
   - `GET /api/catalog/products`
2. Add product to cart (example `productId=1`):
   - `POST /api/shop/cart?productId=1&quantity=2`
   - Header: `Cookie: 3`
3. Get cart:
   - `GET /api/shop/cart`
   - Header: `Cookie: 3`

