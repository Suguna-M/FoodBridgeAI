import api from "./api";

export const getAdminStats = () => api.get("/admin/stats");

export const getAdminUsers = () => api.get("/admin/users");

export const approveAdminUser = (id) => api.put(`/admin/users/${id}/approve`);

export const suspendAdminUser = (id) => api.put(`/admin/users/${id}/suspend`);

export const deleteAdminUser = (id) => api.delete(`/admin/users/${id}`);

export const getAdminFoods = () => api.get("/admin/foods");
