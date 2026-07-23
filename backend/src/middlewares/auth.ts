import type { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AuthedRequest, TokenUser } from '../types';
export function authenticate(req:AuthedRequest,res:Response,next:NextFunction){ const raw=req.headers.authorization; if(!raw?.startsWith('Bearer ')) return res.status(401).json({message:'No autenticado'}); try { req.user=jwt.verify(raw.slice(7),process.env.JWT_SECRET!) as TokenUser; next(); } catch { return res.status(401).json({message:'Token inválido'}); } }
export function adminOnly(req:AuthedRequest,res:Response,next:NextFunction){ if(req.user?.role!=='ADMIN') return res.status(403).json({message:'Acceso exclusivo para administradores'}); next(); }
