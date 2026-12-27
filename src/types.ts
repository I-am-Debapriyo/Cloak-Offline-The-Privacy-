export type WorkspaceMode = 'image' | 'text';

export type ToolType =
  | 'select'
  | 'blackout'
  | 'blur'
  | 'auto-pii'
  | 'highlighter'
  | 'crop';

export type SampleKey = 'billing' | 'badge' | 'floral' | 'uploaded';

export type ExportFormat = 'PNG' | 'JPG' | 'WebP';

export type DetectionKey = 'email' | 'phone' | 'apikey' | 'face';

export type BlurLevel = 1 | 2 | 3;

export interface CustomBox {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'blackout' | 'blur' | 'highlighter';
}

export interface CropRect {
  x: number; // % from left
  y: number; // % from top
  w: number; // % width
  h: number; // % height
}

export type DetectionState = Record<DetectionKey, boolean>;

export interface HistorySnapshot {
  detections: DetectionState;
  roundedBars: boolean;
  customBoxes: CustomBox[];
}

export interface SanitizedSegment {
  type: 'text' | 'redacted';
  value: string;
}

export interface SanitizeResult {
  segments: SanitizedSegment[];
  plainText: string;
  count: number;
}
