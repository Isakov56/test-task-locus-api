import { Role } from './roles.enum';

export interface User {
  id: number;
  username: string;
  password: string;
  role: Role;
}

export function getUsers(): User[] {
  return [
    { id: 1, username: 'admin', password: process.env['ADMIN_PASSWORD'] || '', role: Role.Admin },
    { id: 2, username: 'normal', password: process.env['NORMAL_PASSWORD'] || '', role: Role.Normal },
    { id: 3, username: 'limited', password: process.env['LIMITED_PASSWORD'] || '', role: Role.Limited },
  ];
}
