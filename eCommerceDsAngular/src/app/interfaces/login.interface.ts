export interface ILogin {
  email: string;
  password: string;
  role?: string;
}

export interface ILoginResponse {
  access_token: string;
  user: {
    Email: string;
    Role: string;
    CartId: number;
  };
  expires_in: number;
}

export interface IUserSession {
  email: string;
  token: string;
  role: string;
}
