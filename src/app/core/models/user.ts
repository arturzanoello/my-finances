export interface User {
  id: number;
  name: string;
  email: string;
}

export interface IAuthSuccessResponse {
  user: User;
  token: string;
}
