// @ts-check
import { request } from './client';

export const fetchCsrf = () => request('GET', '/api/auth/csrf/');
/**
 * @param {string} username
 * @param {string} password
 */
export const login = (username, password) => request('POST', '/api/auth/login/', { username, password });
export const logout = () => request('POST', '/api/auth/logout/');
export const getMe = () => request('GET', '/api/auth/me/');
