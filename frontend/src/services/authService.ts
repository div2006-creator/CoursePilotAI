import apiClient from './api';
import {
  ApiResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  TokenData,
} from '../types';
import { clearAccessToken, setAccessToken } from '../utils/tokenStorage';

export const register = async (
  payload: RegisterPayload
): Promise<ApiResponse<AuthUser>> => {
  const response = await apiClient.post<ApiResponse<AuthUser>>(
    '/auth/register',
    payload
  );
  return response.data;
};

export const login = async (
  payload: LoginPayload
): Promise<ApiResponse<TokenData>> => {
  const response = await apiClient.post<ApiResponse<TokenData>>(
    '/auth/login',
    payload
  );
  const accessToken = response.data?.data?.access_token;
  if (accessToken) {
    setAccessToken(accessToken);
  }
  return response.data;
};

export const getCurrentUser = async (): Promise<ApiResponse<AuthUser>> => {
  const response = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
  return response.data;
};

export const updateProfile = async (payload: {
  name?: string;
  email?: string;
}): Promise<ApiResponse<AuthUser>> => {
  const response = await apiClient.patch<ApiResponse<AuthUser>>('/auth/me', payload);
  return response.data;
};

export const changePassword = async (payload: {
  current_password: string;
  new_password: string;
}): Promise<ApiResponse<{ updated: boolean }>> => {
  const response = await apiClient.post<ApiResponse<{ updated: boolean }>>(
    '/auth/change-password',
    payload
  );
  return response.data;
};

export const logout = (): void => {
  clearAccessToken();
};

export const authService = {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  logout,
};

export default authService;

