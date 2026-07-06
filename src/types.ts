export interface QRCodeItem {
  id: string;
  url: string;
  name: string;
}

export interface QRCodeDesign {
  size: number;
  foregroundColor: string;
  backgroundColor: string;
  dotStyle: 'square' | 'dots' | 'rounded' | 'classy';
  eyeStyle: 'square' | 'rounded' | 'circle' | 'extra-rounded';
  logoUrl: string | null;
  logoSize: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
}
