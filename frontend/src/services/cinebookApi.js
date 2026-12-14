import api from './api';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getProfile: () => api.get('/users/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/me', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/users/me/password', payload).then((r) => r.data),
};

export const movieApi = {
  getMovies: (params = {}) => api.get('/movies', { params }).then((r) => r.data),
  getFeatured: () => api.get('/movies/featured').then((r) => r.data),
  getLanguages: () => api.get('/movies/languages').then((r) => r.data),
  getGenres: () => api.get('/genres').then((r) => r.data),
  getById: (id) => api.get(`/movies/${id}`).then((r) => r.data),
  create: (payload) => api.post('/movies', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/movies/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/movies/${id}`),
};

export const theatreApi = {
  getTheatres: (city) => api.get('/theatres', { params: city ? { city } : {} }).then((r) => r.data),
  getCities: () => api.get('/theatres/cities').then((r) => r.data),
  getById: (id) => api.get(`/theatres/${id}`).then((r) => r.data),
  getScreens: (id) => api.get(`/theatres/${id}/screens`).then((r) => r.data),
  create: (payload) => api.post('/theatres', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/theatres/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/theatres/${id}`),
  createScreen: (theatreId, payload) => api.post(`/theatres/${theatreId}/screens`, payload).then((r) => r.data),
  configureSeats: (screenId, payload) => api.put(`/screens/${screenId}/seats`, payload).then((r) => r.data),
};

export const showApi = {
  getShows: (params = {}) => api.get('/shows', { params }).then((r) => r.data),
  getMovieShows: (movieId, params = {}) => api.get(`/movies/${movieId}/shows`, { params }).then((r) => r.data),
  getSeatMap: (showId) => api.get(`/shows/${showId}/seats`).then((r) => r.data),
  create: (payload) => api.post('/shows', payload).then((r) => r.data),
  cancel: (showId) => api.delete(`/shows/${showId}`),
};

export const bookingApi = {
  create: (payload) => api.post('/bookings', payload).then((r) => r.data),
  getMyBookings: () => api.get('/bookings/my-bookings').then((r) => r.data),
  getById: (id) => api.get(`/bookings/${id}`).then((r) => r.data),
  cancel: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason }).then((r) => r.data),
};

export const paymentApi = {
  process: (payload) => api.post('/payments', payload).then((r) => r.data),
  getById: (id) => api.get(`/payments/${id}`).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getBookings: (params = {}) => api.get('/admin/bookings', { params }).then((r) => r.data),
  cancelBooking: (id, reason) => api.post(`/admin/bookings/${id}/cancel`, { reason }).then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  updateUserStatus: (id, enabled) => api.patch(`/admin/users/${id}/status`, { enabled }).then((r) => r.data),
  getAllShows: () => api.get('/admin/shows').then((r) => r.data),
  getAllTheatres: () => api.get('/admin/theatres').then((r) => r.data),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
};
