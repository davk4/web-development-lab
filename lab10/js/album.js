// Лаб 10 — Даалгавар 4: class Album
import { deepCopy } from './objectTools.js';

export class Album {
  #photos;

  constructor(photos = []) {
    this.#photos = deepCopy(photos);
  }

  /** Зургийн тоо */
  get size() {
    return this.#photos.length;
  }

  /** ГҮН хуулбар — гаднаас өөрчилсөн ч дотоод өгөгдөлд нөлөөлөхгүй */
  get photos() {
    return deepCopy(this.#photos);
  }

  find(id) {
    const p = this.#photos.find((x) => x.id === id);
    return p ? deepCopy(p) : undefined;
  }

  add(photo) {
    const maxId = this.#photos.reduce((m, p) => Math.max(m, p.id), 0);
    const item = {
      ...deepCopy(photo),
      id: photo.id ?? maxId + 1,
      likes: photo.likes ?? 0,
      tags: photo.tags ?? [],
    };
    if (photo.id !== undefined && this.#photos.some((p) => p.id === photo.id)) {
      throw new Error(`id=${photo.id} аль хэдийн байна`);
    }
    this.#photos = [...this.#photos, item];
    return deepCopy(item);
  }

  remove(id) {
    const before = this.#photos.length;
    this.#photos = this.#photos.filter((p) => p.id !== id);
    return this.#photos.length < before;
  }

  like(id) {
    let updated;
    this.#photos = this.#photos.map((p) => (p.id === id ? (updated = { ...p, likes: p.likes + 1 }) : p));
    return updated ? updated.likes : undefined;
  }

  toJSON() {
    return { photos: deepCopy(this.#photos) };
  }

  static from(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    return new this(data.photos ?? []);
  }
}

// Нэмэлт даалгавар: онцлох зургууд
export class FeaturedAlbum extends Album {
  constructor(photos = [], featuredCount = 3) {
    super(photos);
    this.featuredCount = featuredCount;
  }

  /** Like хамгийн олон 3 зураг автоматаар онцлогдоно */
  get featured() {
    return [...this.photos].sort((a, b) => b.likes - a.likes).slice(0, this.featuredCount);
  }

  isFeatured(id) {
    return this.featured.some((p) => p.id === id);
  }

  toJSON() {
    return { ...super.toJSON(), featuredCount: this.featuredCount };
  }

  static from(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json;
    return new FeaturedAlbum(data.photos ?? [], data.featuredCount ?? 3);
  }
}
