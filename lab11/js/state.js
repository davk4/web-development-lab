import { PHOTOS } from './data.js';
import { createCounter } from './pure.js';

// Хуудасны нийтлэг төлөв
export const state = {
  photos: PHOTOS,
  liked: new Set(),
  tab: 'all',
  visible: PHOTOS,          // одоо харагдаж буй жагсаалт (lightbox ашиглана)
  likeCount: createCounter(0),
};
