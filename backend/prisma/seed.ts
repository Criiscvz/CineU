import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@cineu.com' },
    update: { name: 'Administrador CineU', passwordHash, role: 'ADMIN', city: 'Manta', favoriteGenres: 'Acción, drama' },
    create: { name: 'Administrador CineU', email: 'admin@cineu.com', passwordHash, role: 'ADMIN', city: 'Manta', favoriteGenres: 'Acción, drama' },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@cineu.com' },
    update: { name: 'Usuario CineU', passwordHash, role: 'USER', city: 'Manta', bio: 'Fan del cine y las funciones nocturnas.', favoriteGenres: 'Ciencia ficción, misterio' },
    create: { name: 'Usuario CineU', email: 'user@cineu.com', passwordHash, role: 'USER', city: 'Manta', bio: 'Fan del cine y las funciones nocturnas.', favoriteGenres: 'Ciencia ficción, misterio' },
  });

  const city = await prisma.city.upsert({ where: { name: 'Manta' }, update: {}, create: { name: 'Manta' } });
  let cinema = await prisma.cinema.findFirst({ where: { name: 'CineU Mall del Pacífico' } });
  cinema ??= await prisma.cinema.create({ data: { name: 'CineU Mall del Pacífico', cityId: city.id, address: 'Av. Malecón, Manta' } });

  await prisma.user.updateMany({ where: { id: { in: [admin.id, user.id] } }, data: { favoriteCinemaId: cinema.id } });

  let room = await prisma.room.findFirst({ where: { cinemaId: cinema.id, name: 'Sala 1' } });
  if (!room) {
    room = await prisma.room.create({ data: { cinemaId: cinema.id, name: 'Sala 1', roomType: 'XD', totalRows: 7, seatsPerRow: 10 } });
    await prisma.seat.createMany({
      data: Array.from({ length: 70 }, (_, index) => ({
        roomId: room!.id,
        row: String.fromCharCode(65 + Math.floor(index / 10)),
        number: index % 10 + 1,
      })),
    });
  }

  const movies = [
    {
      title: 'Horizonte Rojo',
      synopsis: 'Una piloto atraviesa una tormenta solar para regresar a la Tierra.',
      genre: 'Ciencia ficción',
      durationMinutes: 128,
      classification: '12+',
      posterUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600',
      bannerUrl: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      releaseDate: new Date(),
      status: 'ACTIVE' as const,
      category: 'PREMIERE' as const,
    },
    {
      title: 'La Última Función',
      synopsis: 'Un viejo cine guarda un secreto que despierta con la última proyección.',
      genre: 'Drama / Misterio',
      durationMinutes: 112,
      classification: '12+',
      posterUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600',
      bannerUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=600',
      trailerUrl: 'https://youtu.be/dQw4w9WgXcQ',
      releaseDate: new Date(),
      status: 'ACTIVE' as const,
      category: 'PRESALE' as const,
    },
  ];

  for (const data of movies) {
    let movie = await prisma.movie.findFirst({ where: { title: data.title } });
    movie = movie ? await prisma.movie.update({ where: { id: movie.id }, data }) : await prisma.movie.create({ data });

    if (!await prisma.showtime.findFirst({ where: { movieId: movie.id, roomId: room.id } })) {
      await prisma.showtime.create({
        data: {
          movieId: movie.id,
          cinemaId: cinema.id,
          roomId: room.id,
          showDate: new Date(new Date().toISOString().slice(0, 10)),
          showTime: movie.title === 'Horizonte Rojo' ? '19:30' : '21:45',
          price: 7.5,
          language: 'Español',
          format: '2D',
        },
      });
    }

    if (!await prisma.comment.findFirst({ where: { userId: user.id, movieId: movie.id } })) {
      await prisma.comment.create({
        data: {
          userId: user.id,
          movieId: movie.id,
          comment: 'Excelente experiencia en CineU. La sala estuvo cómoda y el sonido se sintió muy bien.',
          locationText: 'CineU Mall del Pacífico, Manta',
          imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=900',
        },
      });
    }
  }

  if (!await prisma.promotion.findFirst()) {
    await prisma.promotion.create({
      data: {
        title: 'Martes CineU',
        description: '2x1 en funciones seleccionadas todos los martes.',
        imageUrl: 'https://images.unsplash.com/photo-1485095329183-d0797cdc5676?w=1200',
        active: true,
        startDate: new Date(),
        endDate: new Date(Date.now() + 90 * 86400000),
      },
    });
  }
}

main().then(() => console.log('Seed de CineU completado')).finally(() => prisma.$disconnect());
