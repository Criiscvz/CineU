import type { Request } from 'express';
export type TokenUser = { id:number; email:string; role:'ADMIN'|'USER' };
export type AuthedRequest = Request & { user?: TokenUser };
