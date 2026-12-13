import request from './request';

export const getArticleList = (params) => request.get('/admin/articles', { params });
export const getArticle = (id) => request.get(`/admin/articles/${id}`);
export const createArticle = (data) => request.post('/admin/articles', data);
export const updateArticle = (id, data) => request.put(`/admin/articles/${id}`, data);
export const updateArticleStatus = (id, status) =>
  request.patch(`/admin/articles/${id}/status`, { status });
export const deleteArticle = (id) => request.delete(`/admin/articles/${id}`);
