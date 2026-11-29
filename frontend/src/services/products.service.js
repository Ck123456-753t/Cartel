import { api } from './api.js';
export const productsService = {
  list: query => api(`/products?${new URLSearchParams(query)}`), get: id => api(`/products/${encodeURIComponent(id)}`), categories: () => api('/categories'),
  uploadImages: files => { const body = new FormData(); for (const file of files) body.append('images', file); return api('/products/images/upload', { method: 'POST', body }); },
  create: body => api('/products', { method: 'POST', body: JSON.stringify(body) }), update: (id, body) => api(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) }), archive: id => api(`/products/${id}`, { method: 'DELETE' }),
};