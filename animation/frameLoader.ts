const imageCache = new Map<string, HTMLImageElement>();

export function loadImageCached(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error(`Failed to load pet asset: ${src}`));
    };
    img.src = src;
  });
}

export function clearUnusedImageCache(activeSources: string[]): void {
  const keep = new Set(activeSources);
  for (const key of imageCache.keys()) {
    if (!keep.has(key)) {
      imageCache.delete(key);
    }
  }
}
