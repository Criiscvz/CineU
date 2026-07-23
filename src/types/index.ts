export type Role = 'ADMIN' | 'USER';
export type MovieStatus = 'ACTIVE' | 'INACTIVE';
export type MovieCategory = 'NORMAL' | 'PRESALE' | 'PREMIERE';

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  phone?: string | null;
  city?: string | null;
  bio?: string | null;
  favoriteGenres?: string | null;
};

export type Movie = {
  id: number;
  title: string;
  synopsis: string;
  genre: string;
  durationMinutes: number;
  classification: string;
  posterUrl: string;
  bannerUrl: string;
  trailerUrl?: string | null;
  releaseDate: string;
  status: MovieStatus;
  category: MovieCategory;
  showtimes?: Showtime[];
};

export type Showtime = {
  id: number;
  movieId: number;
  cinemaId: number;
  roomId: number;
  showDate: string;
  showTime: string;
  price: string;
  language: string;
  format: string;
  status: 'ACTIVE' | 'INACTIVE';
  movie?: Movie;
  cinema?: { id: number; name: string; city?: { name: string } };
  room?: { id: number; name: string; roomType: string };
};

export type Seat = { id: number; row: string; number: number; availability: 'AVAILABLE' | 'OCCUPIED' | 'DISABLED' };

export type Comment = {
  id: number;
  userId: number;
  movieId?: number | null;
  cinemaId?: number | null;
  comment: string;
  imageUrl?: string | null;
  locationText?: string | null;
  latitude?: string | null;
  longitude?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>;
  movie?: Pick<Movie, 'id' | 'title' | 'posterUrl'> | null;
  cinema?: { id: number; name: string } | null;
};
