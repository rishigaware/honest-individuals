/**
 * Optimized copies of the images (PNG/JPG) in public/assets, made by scripts/optimize-images.ps1
 * (run it again after adding or replacing images):
 *   /assets/opt/<path>-sm.jpg   up to 800px wide  — cards, thumbnails, previews
 *   /assets/opt/<path>-lg.jpg   up to 1600px wide — full-screen lightbox
 * The originals stay as the source files (PNG slides are 1.5–2 MB each, far too heavy to serve).
 */
export const media = (src, size = 'sm') =>
  src.replace(/^\/assets\/(?!opt\/)(.+)\.(png|jpe?g)$/i, `/assets/opt/$1-${size}.jpg`);
