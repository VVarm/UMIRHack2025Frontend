export interface Product {
  id: number;
  name: string;
  barcode: string;
  description?: string;
  price: number;
  quantity: number;
  organizationId: number;
  organizationName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductCreateRequest {
  name: string;
  barcode: string;
  description?: string;
  price: number;
  quantity: number;
  organizationId: number;
}

export interface ProductUpdateRequest {
  name?: string;
  barcode?: string;
  description?: string;
  price?: number;
  quantity?: number;
}

export interface ProductFilters {
  organizationId?: number;
  search?: string;
  barcode?: string;
}
