import { http } from '../api/http';
import { Product, ProductsResponse } from '../models/product';

export const productService = {
  async getProducts(): Promise<Product[]> {
    const response = await http.get<ProductsResponse>('/products', {
      params: { limit: 30, sortBy: 'title', order: 'asc' },
    });
    return response.data.products;
  },
};
