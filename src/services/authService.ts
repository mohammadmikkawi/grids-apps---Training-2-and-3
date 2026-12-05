import { http } from '../api/http';
import { AuthUser, LoginRequest, LoginResponse } from '../models/auth';
import { tokenStorage } from '../storage/tokenStorage';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthUser> {
    const response = await http.post<LoginResponse>('/auth/login', {
      ...credentials,
      expiresInMins: 30,
    });

    const { accessToken, refreshToken, ...user } = response.data;
    await tokenStorage.save(accessToken, refreshToken);
    return user;
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await http.get<AuthUser>('/auth/me');
    return response.data;
  },

  async logout(): Promise<void> {
    await tokenStorage.clear();
  },
};
