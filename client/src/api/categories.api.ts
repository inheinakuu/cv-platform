import { httpClient } from './httpClient';

export interface Category {
  id: string;
  name: string;
}

export function fetchCategories() {
  return httpClient.get<Category[]>('/categories');
}

export function createCategory(name: string) {
  return httpClient.post<Category>('/categories', { name });
}
