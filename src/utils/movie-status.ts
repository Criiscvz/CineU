import { colors } from '@/styles/theme';
import type { MovieCategory, MovieStatus } from '@/types';

export const MOVIE_STATUS_OPTIONS: { value: MovieStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Activa' },
  { value: 'INACTIVE', label: 'Inactiva' },
];

export const MOVIE_CATEGORY_OPTIONS: { value: MovieCategory; label: string }[] = [
  { value: 'NORMAL', label: 'Normal' },
  { value: 'PRESALE', label: 'Pre-venta' },
  { value: 'PREMIERE', label: 'Estreno' },
];

export const movieStatusOptions = MOVIE_STATUS_OPTIONS;
export const movieCategoryOptions = MOVIE_CATEGORY_OPTIONS;

export function normalizeMovieStatus(status?: string): MovieStatus {
  return status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';
}

export function normalizeMovieCategory(category?: string): MovieCategory {
  if (category === 'PRESALE' || category === 'PREMIERE') return category;
  return 'NORMAL';
}

export function getMovieStatusLabel(status?: string) {
  return normalizeMovieStatus(status) === 'ACTIVE' ? 'Activa' : 'Inactiva';
}

export function getMovieCategoryLabel(category?: string) {
  const normalized = normalizeMovieCategory(category);
  if (normalized === 'PRESALE') return 'Pre-venta';
  if (normalized === 'PREMIERE') return 'Estreno';
  return '';
}

export function getAdminMovieCategoryLabel(category?: string) {
  const normalized = normalizeMovieCategory(category);
  if (normalized === 'PRESALE') return 'Pre-venta';
  if (normalized === 'PREMIERE') return 'Estreno';
  return 'Normal';
}

export function getMovieCategoryIcon(category?: string) {
  const normalized = normalizeMovieCategory(category);
  if (normalized === 'PRESALE') return 'ticket-outline';
  if (normalized === 'PREMIERE') return 'star';
  return undefined;
}

export function getMovieStatusStyle(status?: string) {
  const normalized = normalizeMovieStatus(status);
  return normalized === 'ACTIVE'
    ? { backgroundColor: '#14532D', color: colors.text, borderColor: '#22C55E' }
    : { backgroundColor: '#202020', color: colors.muted, borderColor: '#333333' };
}

export function getMovieCategoryStyle(category?: string) {
  const normalized = normalizeMovieCategory(category);
  const meta = {
    NORMAL: { backgroundColor: 'transparent', color: colors.text, borderColor: 'transparent' },
    PRESALE: { backgroundColor: '#9F1239', color: colors.text, borderColor: '#E11D48' },
    PREMIERE: { backgroundColor: '#E91E63', color: colors.text, borderColor: '#FF2D75' },
  } satisfies Record<MovieCategory, { backgroundColor: string; color: string; borderColor: string }>;
  return meta[normalized];
}

export function getAdminMovieCategoryStyle(category?: string) {
  const normalized = normalizeMovieCategory(category);
  if (normalized === 'NORMAL') return { backgroundColor: colors.primary, color: colors.text, borderColor: colors.primary };
  return getMovieCategoryStyle(category);
}

export function getMovieStatusMeta(status?: string) {
  return { label: getMovieStatusLabel(status), ...getMovieStatusStyle(status) };
}

export function getMovieCategoryMeta(category?: string) {
  return { label: getMovieCategoryLabel(category), icon: getMovieCategoryIcon(category), ...getMovieCategoryStyle(category) };
}

export function getAdminMovieCategoryMeta(category?: string) {
  return { label: getAdminMovieCategoryLabel(category), icon: getMovieCategoryIcon(category), ...getAdminMovieCategoryStyle(category) };
}

export function isPublicBillboardStatus(status?: string) {
  return normalizeMovieStatus(status) === 'ACTIVE';
}

export function isReservableMovie(status?: string) {
  return isPublicBillboardStatus(status);
}
