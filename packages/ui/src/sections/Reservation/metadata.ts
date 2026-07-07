import type { SectionMetadata } from '../types';

export const ReservationMetadata: SectionMetadata = {
  id: 'reservation',
  name: 'Reservation',
  description: 'Presentational Reservation component',
  category: 'functional',
  icon: 'reservation-icon',
  thumbnail: '/thumbnails/reservation.png',
  defaultConfig: {
    layout: 'container',
    blocks: []
  },
  inspectorMetadata: {
    settings: []
  }
};
