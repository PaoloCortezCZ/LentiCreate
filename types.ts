export interface UploadedImage {
  id: string;
  url: string;
  name: string;
  file?: File;
  width: number;
  height: number;
}

export enum Orientation {
  Vertical = 'Vertical', // Stripes go up/down (for Left/Right 3D movement)
  Horizontal = 'Horizontal' // Stripes go left/right (for Up/Down flip animation)
}

export interface LenticularSettings {
  width: number;
  height: number;
  lensPitch: number; // Pixels per lens
  orientation: Orientation;
}

export interface InterlaceResult {
  dataUrl: string;
  width: number;
  height: number;
}
