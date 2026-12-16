export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus: SellerStatus | null;
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  wishlist: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  category?: {
    _id?: string;
    name?: string;
    image?: string;
  };
  seller?: {
    id?: string;
    name?: string;
    profileImage?: string;
    businessName?: string;
    sellerStatus?: SellerStatus | null;
    rating?: number;
    reviewCount?: number;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ReviewItem {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: {
    id?: string;
    name?: string;
    profileImage?: string;
  };
  seller?: {
    id?: string;
    name?: string;
    businessName?: string;
  };
  listing?: {
    _id?: string;
    title?: string;
    images?: string[];
    price?: number;
  };
}

export interface OrderItem {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    postalCode?: string;
  };
  listingSnapshot?: {
    title: string;
    image: string;
    price: number;
    condition: ListingCondition;
    location: string;
  };
  listing?: {
    _id?: string;
    title?: string;
    images?: string[];
    condition?: ListingCondition;
    location?: string;
    status?: ListingStatus;
  };
  buyer?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    profileImage?: string;
  };
  seller?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string;
    businessName?: string;
    profileImage?: string;
  };
  payment?: {
    _id?: string;
    transactionId: string;
    amount: number;
    method: string;
    status: string;
    createdAt: string;
  };
  review?: ReviewItem | null;
  createdAt: string;
  updatedAt: string;
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  applicant?: {
    name: string;
    email: string;
    profileImage?: string;
    phone?: string;
    role: UserRole;
    sellerStatus?: SellerStatus | null;
  };
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "order" | "payment" | "listing" | "seller" | "price_drop" | "system";
  isRead: boolean;
  link?: string;
  createdAt: string;
}
