import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import type { AuthedRequest } from '../types';

type PublicUserInput = {
  id: number;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
  phone?: string | null;
  city?: string | null;
  bio?: string | null;
  favoriteGenres?: string | null;
  createdAt: Date;
};

export const publicUser = (user: PublicUserInput) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  phone: user.phone,
  city: user.city,
  bio: user.bio,
  favoriteGenres: user.favoriteGenres,
  createdAt: user.createdAt,
});

const sign = (user: { id: number; email: string; role: string }) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '7d' });

export async function register(request: AuthedRequest, response: Response) {
  const name = String(request.body.name || '').trim();
  const email = String(request.body.email || '').trim().toLowerCase();
  const password = String(request.body.password || '');

  if (!name || !email || password.length < 6) {
    return response.status(400).json({ message: 'Nombre, correo y contraseña de al menos 6 caracteres son requeridos.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ message: 'Ingresa un correo válido.' });
  }

  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
    return response.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch {
    return response.status(409).json({ message: 'El correo ya está registrado.' });
  }
}

export async function login(request: AuthedRequest, response: Response) {
  const email = String(request.body.email || '').trim().toLowerCase();
  const password = String(request.body.password || '');
  if (!email || !password) return response.status(400).json({ message: 'Ingresa tu correo y contraseña.' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return response.status(401).json({ message: 'Correo o contraseña incorrectos.' });
  }
  return response.json({ token: sign(user), user: publicUser(user) });
}

export async function me(request: AuthedRequest, response: Response) {
  const user = await prisma.user.findUnique({ where: { id: request.user!.id } });
  if (!user) return response.status(404).json({ message: 'Usuario no encontrado.' });
  return response.json(publicUser(user));
}
