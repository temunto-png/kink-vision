export type DrawingPosition =
  | "top-right"
  | "top-left"
  | "bottom-right"
  | "bottom-left";

export type AdNetwork = "adsense" | "trafficjunky" | "exoclick";
export type AdSlot = "result-bottom" | "footer";
export type AdSize = "mobile" | "desktop";

export type KinkProfile = {
  partners: string;
  lastTime: string;
  wants: string[];
  wanted: string[];
  formattedLines: string[];
};

export type DrawingParams = {
  x: number;
  y: number;
  maxWidth: number;
  align: CanvasTextAlign;
  baseline: CanvasTextBaseline;
  padding: number;
  fontSize: number;
  lineHeight: number;
  panelRadius: number;
};

export type RenderRequest = {
  buffer: ArrayBuffer;
  mimeType: string;
  profile: KinkProfile;
  position: DrawingPosition;
};

export type RenderSuccess = {
  ok: true;
  dataUrl: string;
};

export type RenderFailure = {
  ok: false;
  error: string;
};

export type RenderResult = RenderSuccess | RenderFailure;
