/* ---- Product (catalog-service) ---- */
export type AdminProduct = {
  id?: number;
  productName: string;
  price: number;
  description?: string;
  category?: string;
  availability?: number;
  imageUrl?: string;
};

/* ---- User (user-service GET /users — nested entities) ---- */
export type UserDetails = {
  id?: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  street?: string;
  streetNumber?: string;
  zipCode?: string;
  locality?: string;
  country?: string;
};

export type UserRole = {
  id?: number;
  roleName?: string;
};

export type AdminUser = {
  id?: number;
  userName: string;
  userPassword?: string;
  active: number;
  userDetails?: UserDetails;
  role?: UserRole;
};

/* ---- Order (order-service — Item contains nested Product) ---- */
export type OrderProduct = {
  id?: number;
  productName?: string;
  price?: number;
};

export type OrderItem = {
  id?: number;
  quantity: number;
  subTotal?: number;
  product?: OrderProduct;
};

export type OrderUser = {
  id?: number;
  userName?: string;
};

export type AdminOrder = {
  id: number;
  orderedDate: string;
  status: string;
  total: number;
  user?: OrderUser;
  items?: OrderItem[];
};
