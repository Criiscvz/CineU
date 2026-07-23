import { Router } from 'express';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { MovieCategory, MovieStatus, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { publicUser } from '../controllers/auth-controller';
import { adminOnly, authenticate } from '../middlewares/auth';
import type { AuthedRequest } from '../types';

export const apiRoutes = Router();

const admin = [authenticate, adminOnly] as const;
const uploadsDir = path.join(process.cwd(), 'uploads');
const moviePostersDir = path.join(uploadsDir, 'movies', 'posters');
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(moviePostersDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_request, file, callback) => {
      if (file.fieldname === 'poster') return callback(null, moviePostersDir);
      return callback(null, uploadsDir);
    },
    filename: (_request, file, callback) => {
      const ext = path.extname(file.originalname) || '.jpg';
      callback(null, `${Date.now()}-${randomUUID()}${ext}`);
    },
  }),
  fileFilter: (_request, file, callback) => callback(null, file.mimetype.startsWith('image/')),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const date = (value: unknown) => new Date(String(value));
const nullableText = (value: unknown) => {
  const text = String(value ?? '').trim();
  return text.length ? text : null;
};
const uploadUrl = (file?: Express.Multer.File) => file ? `/${path.relative(process.cwd(), file.path).replace(/\\/g, '/')}` : null;
const getUploadedPoster = (files: unknown) => {
  const fileMap = files as Record<string, Express.Multer.File[]> | undefined;
  return fileMap?.poster?.[0];
};

const validMovieStatuses = new Set(['ACTIVE', 'INACTIVE']);
const validMovieCategories = new Set(['NORMAL', 'PRESALE', 'PREMIERE']);
const isValidYouTubeUrl = (value: unknown) => {
  const text = String(value ?? '').trim();
  if (!text) return true;
  try {
    const url = new URL(text);
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') return Boolean(url.pathname.split('/').filter(Boolean)[0]);
    if (host === 'youtube.com' && url.pathname === '/watch') return Boolean(url.searchParams.get('v'));
    if (host === 'youtube.com' && url.pathname.startsWith('/embed/')) return Boolean(url.pathname.split('/').filter(Boolean)[1]);
  } catch {
    return false;
  }
  return false;
};

const normalizeMovie = (body: any, current?: { posterUrl: string; bannerUrl: string; trailerUrl?: string | null; category?: MovieCategory }, files?: unknown) => {
  const posterUrl = uploadUrl(getUploadedPoster(files)) ?? nullableText(body.posterUrl) ?? current?.posterUrl;
  const trailerUrl = body.trailerUrl === undefined ? current?.trailerUrl ?? null : nullableText(body.trailerUrl);
  const status = String(body.status || 'ACTIVE');
  const category = String(body.category || current?.category || 'NORMAL');

  if (!posterUrl) throw new Error('El poster de la película es requerido.');
  const bannerUrl = posterUrl;
  if (!validMovieStatuses.has(status)) throw new Error('Selecciona un estado válido para la película.');
  if (!validMovieCategories.has(category)) throw new Error('Selecciona una categoría de cartelera válida.');
  if (!isValidYouTubeUrl(trailerUrl)) throw new Error('El trailer debe ser un link válido de YouTube.');

  return {
    title: String(body.title || '').trim(),
    synopsis: String(body.synopsis || '').trim(),
    genre: String(body.genre || '').trim(),
    durationMinutes: Number(body.durationMinutes),
    classification: String(body.classification || '').trim(),
    posterUrl,
    bannerUrl,
    trailerUrl,
    releaseDate: date(body.releaseDate),
    status: status as MovieStatus,
    category: category as MovieCategory,
  };
};

const commentInclude = {
  user: { select: { id: true, name: true, email: true, avatarUrl: true } },
  movie: { select: { id: true, title: true, posterUrl: true } },
  cinema: { select: { id: true, name: true } },
};

apiRoutes.get('/movies', async (_request, response) => {
  response.json(await prisma.movie.findMany({
    where: { status: 'ACTIVE' },
    orderBy: { releaseDate: 'desc' },
  }));
});

apiRoutes.get('/admin/movies', ...admin, async (_request, response) => {
  response.json(await prisma.movie.findMany({ orderBy: { releaseDate: 'desc' } }));
});

apiRoutes.get('/admin/showtimes', ...admin, async (_request, response) => {
  response.json(await prisma.showtime.findMany({
    include: { movie: true, cinema: { include: { city: true } }, room: true },
    orderBy: [{ showDate: 'asc' }, { showTime: 'asc' }],
  }));
});

apiRoutes.get('/movies/:movieId/comments', async (request, response) => {
  response.json(await prisma.comment.findMany({
    where: { movieId: Number(request.params.movieId) },
    include: commentInclude,
    orderBy: { createdAt: 'desc' },
  }));
});

apiRoutes.get('/movies/:id', async (request, response) => {
  const movie = await prisma.movie.findFirst({
    where: { id: Number(request.params.id), status: 'ACTIVE' },
    include: { showtimes: { where: { status: 'ACTIVE' }, include: { cinema: true, room: true } } },
  });
  movie ? response.json(movie) : response.status(404).json({ message: 'Película no encontrada' });
});

apiRoutes.get('/cities', async (_request, response) => {
  response.json(await prisma.city.findMany({ orderBy: { name: 'asc' } }));
});

apiRoutes.get('/cinemas', async (request, response) => {
  response.json(await prisma.cinema.findMany({
    where: request.query.cityId ? { cityId: Number(request.query.cityId) } : undefined,
    include: { city: true },
    orderBy: { name: 'asc' },
  }));
});

apiRoutes.get('/rooms', async (request, response) => {
  response.json(await prisma.room.findMany({
    where: request.query.cinemaId ? { cinemaId: Number(request.query.cinemaId) } : undefined,
    include: { cinema: true },
  }));
});

apiRoutes.get('/showtimes', async (request, response) => {
  const where: any = { status: 'ACTIVE', movie: { status: 'ACTIVE' } };
  if (request.query.movieId) where.movieId = Number(request.query.movieId);
  if (request.query.cinemaId) where.cinemaId = Number(request.query.cinemaId);
  if (request.query.date) where.showDate = date(request.query.date);
  if (request.query.cityId) where.cinema = { cityId: Number(request.query.cityId) };

  response.json(await prisma.showtime.findMany({
    where,
    include: { movie: true, cinema: { include: { city: true } }, room: true },
    orderBy: [{ showDate: 'asc' }, { showTime: 'asc' }],
  }));
});

apiRoutes.get('/showtimes/:id/seats', async (request, response) => {
  const showtime = await prisma.showtime.findUnique({
    where: { id: Number(request.params.id) },
    include: {
      room: { include: { seats: { orderBy: [{ row: 'asc' }, { number: 'asc' }] } } },
      reservations: { where: { status: 'CONFIRMED' }, include: { seats: true } },
    },
  });
  if (!showtime) return response.status(404).json({ message: 'Horario no encontrado' });

  const occupied = new Set(showtime.reservations.flatMap((reservation) => reservation.seats.map((seat) => seat.seatId)));
  response.json(showtime.room.seats.map((seat) => ({
    ...seat,
    availability: seat.status === 'DISABLED' ? 'DISABLED' : occupied.has(seat.id) ? 'OCCUPIED' : 'AVAILABLE',
  })));
});

apiRoutes.get('/promotions', async (_request, response) => {
  response.json(await prisma.promotion.findMany({ where: { active: true }, orderBy: { endDate: 'asc' } }));
});

apiRoutes.post('/admin/movies', ...admin, upload.fields([{ name: 'poster', maxCount: 1 }]), async (request, response) => {
  try {
    const data = normalizeMovie(request.body, undefined, request.files);
    if (!data.title || !data.synopsis || !data.genre || !data.classification || !Number.isFinite(data.durationMinutes)) {
      return response.status(400).json({ message: 'Completa título, sinopsis, género, clasificación y duración.' });
    }
    response.status(201).json(await prisma.movie.create({ data }));
  } catch (error: any) {
    response.status(400).json({ message: error.message ?? 'No se pudo crear la película.' });
  }
});

apiRoutes.put('/admin/movies/:id', ...admin, upload.fields([{ name: 'poster', maxCount: 1 }]), async (request, response) => {
  try {
    const current = await prisma.movie.findUnique({ where: { id: Number(request.params.id) }, select: { posterUrl: true, bannerUrl: true, trailerUrl: true, category: true } });
    if (!current) return response.status(404).json({ message: 'Película no encontrada.' });
    const data = normalizeMovie(request.body, current, request.files);
    if (!data.title || !data.synopsis || !data.genre || !data.classification || !Number.isFinite(data.durationMinutes)) {
      return response.status(400).json({ message: 'Completa título, sinopsis, género, clasificación y duración.' });
    }
    response.json(await prisma.movie.update({ where: { id: Number(request.params.id) }, data }));
  } catch (error: any) {
    response.status(400).json({ message: error.message ?? 'No se pudo actualizar la película.' });
  }
});

apiRoutes.delete('/admin/movies/:id', ...admin, async (request, response) => {
  try {
    await prisma.movie.delete({ where: { id: Number(request.params.id) } });
    response.status(204).end();
  } catch {
    response.status(409).json({ message: 'No se puede eliminar: existen datos relacionados' });
  }
});

apiRoutes.use('/favorites', authenticate);
apiRoutes.get('/favorites', async (request: AuthedRequest, response) => {
  response.json(await prisma.favorite.findMany({ where: { userId: request.user!.id, movie: { status: 'ACTIVE' } }, include: { movie: true } }));
});
apiRoutes.post('/favorites/:movieId', async (request: AuthedRequest, response) => {
  const movie = await prisma.movie.findUnique({ where: { id: Number(request.params.movieId) }, select: { status: true } });
  if (!movie || movie.status !== 'ACTIVE') {
    response.status(400).json({ message: 'Esta película no está disponible públicamente.' });
    return;
  }
  response.status(201).json(await prisma.favorite.upsert({
    where: { userId_movieId: { userId: request.user!.id, movieId: Number(request.params.movieId) } },
    create: { userId: request.user!.id, movieId: Number(request.params.movieId) },
    update: {},
  }));
});
apiRoutes.delete('/favorites/:movieId', async (request: AuthedRequest, response) => {
  await prisma.favorite.deleteMany({ where: { userId: request.user!.id, movieId: Number(request.params.movieId) } });
  response.status(204).end();
});

apiRoutes.post('/reservations', authenticate, async (request: AuthedRequest, response) => {
  const { showtimeId, seatIds } = request.body;
  if (!Array.isArray(seatIds) || !seatIds.length) return response.status(400).json({ message: 'Selecciona al menos un asiento' });

  try {
    const result = await prisma.$transaction(async (tx) => {
      const showtime = await tx.showtime.findUnique({ where: { id: Number(showtimeId) }, include: { movie: true } });
      if (!showtime || showtime.status !== 'ACTIVE' || showtime.movie.status !== 'ACTIVE') throw new Error('Horario no disponible');
      const numericSeatIds = seatIds.map(Number);
      const seats = await tx.seat.findMany({ where: { id: { in: numericSeatIds }, roomId: showtime.roomId, status: 'AVAILABLE' } });
      if (seats.length !== numericSeatIds.length) throw new Error('Uno o más asientos no pertenecen a la sala');
      const busy = await tx.reservationSeat.count({ where: { seatId: { in: numericSeatIds }, reservation: { showtimeId: showtime.id, status: 'CONFIRMED' } } });
      if (busy) throw new Error('Uno o más asientos ya están ocupados');
      const code = `CINE-${new Date().getFullYear()}-${randomUUID().slice(0, 6).toUpperCase()}`;
      return tx.reservation.create({
        data: {
          userId: request.user!.id,
          showtimeId: showtime.id,
          total: new Prisma.Decimal(showtime.price).mul(seats.length),
          reservationCode: code,
          seats: { create: seats.map((seat) => ({ seatId: seat.id })) },
        },
        include: { seats: { include: { seat: true } }, showtime: { include: { movie: true, cinema: true, room: true } } },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    response.status(201).json(result);
  } catch (error: any) {
    response.status(409).json({ message: error.message ?? 'No fue posible reservar' });
  }
});

apiRoutes.get('/reservations/my', authenticate, async (request: AuthedRequest, response) => {
  response.json(await prisma.reservation.findMany({
    where: { userId: request.user!.id },
    include: { showtime: { include: { movie: true, cinema: true, room: true } }, seats: { include: { seat: true } } },
    orderBy: { createdAt: 'desc' },
  }));
});
apiRoutes.put('/reservations/:id/cancel', authenticate, async (request: AuthedRequest, response) => {
  const result = await prisma.reservation.updateMany({ where: { id: Number(request.params.id), userId: request.user!.id, status: 'CONFIRMED' }, data: { status: 'CANCELLED' } });
  result.count ? response.json({ message: 'Reserva cancelada' }) : response.status(404).json({ message: 'Reserva no encontrada' });
});

apiRoutes.get('/comments', async (_request, response) => {
  response.json(await prisma.comment.findMany({ include: commentInclude, orderBy: { createdAt: 'desc' } }));
});

apiRoutes.post('/comments', authenticate, upload.single('image'), async (request: AuthedRequest, response) => {
  const comment = String(request.body.comment || '').trim();
  if (!comment) return response.status(400).json({ message: 'El comentario no puede estar vacío.' });
  const movieId = request.body.movieId ? Number(request.body.movieId) : null;
  const cinemaId = request.body.cinemaId ? Number(request.body.cinemaId) : null;
  if (!movieId && !cinemaId) return response.status(400).json({ message: 'Selecciona una película o cine para comentar.' });

  response.status(201).json(await prisma.comment.create({
    data: {
      userId: request.user!.id,
      movieId,
      cinemaId,
      comment,
      imageUrl: uploadUrl(request.file) ?? nullableText(request.body.imageUrl),
      locationText: nullableText(request.body.locationText),
      latitude: request.body.latitude ? new Prisma.Decimal(request.body.latitude) : null,
      longitude: request.body.longitude ? new Prisma.Decimal(request.body.longitude) : null,
    },
    include: commentInclude,
  }));
});

apiRoutes.delete('/comments/:id', authenticate, async (request: AuthedRequest, response) => {
  const result = await prisma.comment.deleteMany({ where: { id: Number(request.params.id), userId: request.user!.id } });
  result.count ? response.status(204).end() : response.status(404).json({ message: 'Comentario no encontrado o no pertenece a tu cuenta.' });
});

apiRoutes.put('/users/profile', authenticate, upload.single('image'), async (request: AuthedRequest, response) => {
  const name = String(request.body.name || '').trim();
  if (!name) return response.status(400).json({ message: 'El nombre es requerido.' });
  const user = await prisma.user.update({
    where: { id: request.user!.id },
    data: {
      name,
      avatarUrl: uploadUrl(request.file) ?? nullableText(request.body.avatarUrl),
      phone: nullableText(request.body.phone),
      city: nullableText(request.body.city),
      bio: nullableText(request.body.bio),
      favoriteGenres: nullableText(request.body.favoriteGenres),
    },
  });
  response.json(publicUser(user));
});

apiRoutes.put('/users/avatar', authenticate, upload.single('image'), async (request: AuthedRequest, response) => {
  const user = await prisma.user.update({
    where: { id: request.user!.id },
    data: { avatarUrl: uploadUrl(request.file) ?? nullableText(request.body.avatarUrl) },
  });
  response.json(publicUser(user));
});

const crud = (pathName: string, model: any, normalize = (value: any) => value) => {
  apiRoutes.post(`/admin/${pathName}`, ...admin, async (request, response) => {
    try { response.status(201).json(await model.create({ data: normalize(request.body) })); }
    catch (error: any) { response.status(400).json({ message: error.message }); }
  });
  apiRoutes.put(`/admin/${pathName}/:id`, ...admin, async (request, response) => {
    try { response.json(await model.update({ where: { id: Number(request.params.id) }, data: normalize(request.body) })); }
    catch (error: any) { response.status(400).json({ message: error.message }); }
  });
  apiRoutes.delete(`/admin/${pathName}/:id`, ...admin, async (request, response) => {
    try { await model.delete({ where: { id: Number(request.params.id) } }); response.status(204).end(); }
    catch { response.status(409).json({ message: 'No se puede eliminar: existen datos relacionados' }); }
  });
};

crud('cities', prisma.city);
crud('cinemas', prisma.cinema, (value: any) => ({ ...value, cityId: Number(value.cityId) }));
crud('showtimes', prisma.showtime, (value: any) => ({ ...value, movieId: Number(value.movieId), cinemaId: Number(value.cinemaId), roomId: Number(value.roomId), showDate: date(value.showDate), price: new Prisma.Decimal(value.price) }));
crud('promotions', prisma.promotion, (value: any) => ({ ...value, active: value.active === true || value.active === 'true', startDate: date(value.startDate), endDate: date(value.endDate) }));

apiRoutes.post('/admin/rooms', ...admin, async (request, response) => {
  const data = request.body;
  try {
    const room = await prisma.$transaction(async (tx) => {
      const createdRoom = await tx.room.create({ data: { cinemaId: Number(data.cinemaId), name: data.name, roomType: data.roomType, totalRows: Number(data.totalRows), seatsPerRow: Number(data.seatsPerRow) } });
      const seats = [];
      for (let row = 0; row < createdRoom.totalRows; row++) for (let number = 1; number <= createdRoom.seatsPerRow; number++) seats.push({ roomId: createdRoom.id, row: String.fromCharCode(65 + row), number });
      await tx.seat.createMany({ data: seats });
      return createdRoom;
    });
    response.status(201).json(room);
  } catch (error: any) {
    response.status(400).json({ message: error.message });
  }
});

apiRoutes.put('/admin/rooms/:id', ...admin, async (request, response) => {
  response.json(await prisma.room.update({ where: { id: Number(request.params.id) }, data: { name: request.body.name, roomType: request.body.roomType } }));
});

apiRoutes.delete('/admin/rooms/:id', ...admin, async (request, response) => {
  try { await prisma.room.delete({ where: { id: Number(request.params.id) } }); response.status(204).end(); }
  catch { response.status(409).json({ message: 'La sala tiene horarios relacionados' }); }
});

apiRoutes.get('/admin/reservations', ...admin, async (_request, response) => {
  response.json(await prisma.reservation.findMany({
    include: { user: { select: { id: true, name: true, email: true } }, showtime: { include: { movie: true, cinema: true, room: true } }, seats: { include: { seat: true } } },
    orderBy: { createdAt: 'desc' },
  }));
});

apiRoutes.get('/admin/comments', ...admin, async (_request, response) => {
  response.json(await prisma.comment.findMany({ include: commentInclude, orderBy: { createdAt: 'desc' } }));
});

apiRoutes.delete('/admin/comments/:id', ...admin, async (request, response) => {
  await prisma.comment.delete({ where: { id: Number(request.params.id) } });
  response.status(204).end();
});

apiRoutes.get('/admin/stats', ...admin, async (_request, response) => {
  const [movies, showtimes, reservations, comments, activePromotions] = await Promise.all([
    prisma.movie.count(),
    prisma.showtime.count(),
    prisma.reservation.count(),
    prisma.comment.count(),
    prisma.promotion.count({ where: { active: true } }),
  ]);
  response.json({ movies, showtimes, reservations, comments, activePromotions });
});
