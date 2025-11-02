export interface User {
  uid?: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  photo: string;
  active: boolean;
  role: 'admin' | 'user';
  favorites: string[];
  playlist: string[];
}

export interface UserRegistration {
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password?: string;
}
