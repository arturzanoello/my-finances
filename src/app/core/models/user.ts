export interface IUser {
  id: number;
  name: string;
  email: string;
}

export interface IAuthSuccessResponse {
  user: IUser;
  token: string;
}
