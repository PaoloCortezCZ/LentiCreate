import { LenticularSettings, Orientation, UploadedImage } from '../types';

export const createImageElement = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
};

export const interlaceImages = async (
  imagesData: UploadedImage[],
  settings: LenticularSettings
): Promise<string> => {
  if (imagesData.length === 0) return '';

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not get canvas context');

  // Set canvas dimensions
  canvas.width = settings.width;
  canvas.height = settings.height;

  // Load all images
  const loadedImages = await Promise.all(imagesData.map(d => createImageElement(d.url)));
  const numImages = loadedImages.length;
  
  if (numImages === 0) return '';

  // Calculate slice size
  // If Orientation is Vertical (Stripes Vertical), we slice along X.
  // If Orientation is Horizontal (Stripes Horizontal), we slice along Y.
  
  const isVertical = settings.orientation === Orientation.Vertical;
  const majorAxis = isVertical ? settings.width : settings.height;
  const minorAxis = isVertical ? settings.height : settings.width;
  
  // The size of one full lens cycle in pixels
  const pitch = settings.lensPitch;
  
  // The size of a single image slice within that lens
  // Use floating point for calculation, but canvas drawImage might snap to pixels depending on browser implementation
  const sliceSize = pitch / numImages;

  // Clear canvas
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // We iterate through "Lens Cycles"
  const maxCycles = Math.ceil(majorAxis / pitch);

  for (let i = 0; i < maxCycles; i++) {
    const lensStart = i * pitch;

    for (let imgIndex = 0; imgIndex < numImages; imgIndex++) {
      const img = loadedImages[imgIndex];
      
      // Calculate destination coordinates for this slice
      const destOffsetWithinLens = imgIndex * sliceSize;
      const destPos = lensStart + destOffsetWithinLens;
      
      // Calculate source coordinates
      // We want to sample the image at the same relative position to maintain perspective/alignment
      // So if we are drawing at pixel 100 on the canvas, we take pixel 100 from the source image.
      const sourcePos = destPos;

      // Draw the slice
      // drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight)
      
      // We need to scale the source image to fit the canvas bounds first if dimensions differ?
      // For this MVP, let's assume we want to "cover" the canvas area.
      // But `drawImage` allows us to map source rect to dest rect.
      // To keep it simple and robust: We assume the user wants the image stretched/fit to the canvas size.
      // So we map the `sourcePos` relative to `settings.width` to the image's natural width.
      
      const scaleX = img.width / settings.width;
      const scaleY = img.height / settings.height;

      if (isVertical) {
        // Vertical Stripes: Slicing X axis
        const sx = sourcePos * scaleX;
        const sWidth = sliceSize * scaleX;
        
        // Ensure we don't draw outside bounds due to float precision
        const drawWidth = (destPos + sliceSize > settings.width) ? (settings.width - destPos) : sliceSize;
        
        if (drawWidth > 0) {
            ctx.drawImage(
                img, 
                sx, 0, sWidth, img.height, // Source
                destPos, 0, drawWidth, settings.height // Dest
            );
        }
      } else {
        // Horizontal Stripes: Slicing Y axis
        const sy = sourcePos * scaleY;
        const sHeight = sliceSize * scaleY;

        const drawHeight = (destPos + sliceSize > settings.height) ? (settings.height - destPos) : sliceSize;

        if (drawHeight > 0) {
            ctx.drawImage(
                img,
                0, sy, img.width, sHeight, // Source
                0, destPos, settings.width, drawHeight // Dest
            );
        }
      }
    }
  }

  return canvas.toDataURL('image/png');
};
