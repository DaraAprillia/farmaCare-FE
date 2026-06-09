export const getToken = () => localStorage.getItem('token');
export const getUser = () => JSON.parse(localStorage.getItem('user') || '{}');
export const isLoggedIn = () => !!localStorage.getItem('token');
export const isAdmin = () => getUser()?.role === 'admin';

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
};