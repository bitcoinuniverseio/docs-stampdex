import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../../assets/home/*.webp', { eager: true });

/** A picture cut by scripts/make-home-pictures.mjs. */
export function homePicture(name: string): ImageMetadata {
  const file = files[`../../assets/home/${name}.webp`];
  if (!file) throw new Error(`No home picture named ${name}`);
  return file.default;
}
