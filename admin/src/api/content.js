import request from './request';

export const getCategories = (withCount = false) =>
  request.get('/admin/categories', { params: { withCount: withCount ? 1 : 0 } });
export const createCategory = (data) => request.post('/admin/categories', data);
export const updateCategory = (id, data) => request.put(`/admin/categories/${id}`, data);
export const deleteCategory = (id) => request.delete(`/admin/categories/${id}`);

export const getBanners = (enabledOnly = false) =>
  request.get('/admin/banners', { params: { enabled: enabledOnly ? 1 : 0 } });
export const createBanner = (data) => request.post('/admin/banners', data);
export const updateBanner = (id, data) => request.put(`/admin/banners/${id}`, data);
export const deleteBanner = (id) => request.delete(`/admin/banners/${id}`);

export const getOverview = () => request.get('/admin/stats/overview');

export const uploadFile = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return request.post('/admin/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
