export interface ApiConfiguration {
  baseUrl: string;
  mode: 'frontend-simulation' | 'spring-boot-rest';
  timeoutMs: number;
  endpoints: {
    authLogin: string;
    authRegister: string;
    groups: string;
    discover: string;
    imports: string;
  };
}

export const API_CONFIG: ApiConfiguration = {
  baseUrl:
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  mode: 'frontend-simulation',
  timeoutMs: 12000,
  endpoints: {
    authLogin: '/auth/login',
    authRegister: '/auth/register',
    groups: '/groups',
    discover: '/discover',
    imports: '/imports',
  },
};
