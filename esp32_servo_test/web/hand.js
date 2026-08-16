export const FINGER_LABELS = ["拇指", "食指", "中指", "无名指", "小指"];

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z || 0) - (b.z || 0);
  return Math.hypot(dx, dy, dz);
}

/** MediaPipe landmark indices for five fingers. */
export const FINGER_LANDMARKS = [
  { tip: 4, pip: 3, mcp: 2, name: "thumb" },
  { tip: 8, pip: 6, mcp: 5, name: "index" },
  { tip: 12, pip: 10, mcp: 9, name: "middle" },
  { tip: 16, pip: 14, mcp: 13, name: "ring" },
  { tip: 20, pip: 18, mcp: 17, name: "pinky" },
];

/** Standard MediaPipe hand skeleton, grouped by finger for colored overlay. */
export const FINGER_COLORS = ["#ff9f1c", "#b9ff38", "#3ee0ff", "#ff5ad5", "#ffe14d"];
export const PALM_COLOR = "#d7ddd6";

export const FINGER_CHAINS = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [0, 9, 10, 11, 12],
  [0, 13, 14, 15, 16],
  [0, 17, 18, 19, 20],
];

export const PALM_CONNECTIONS = [
  [5, 9],
  [9, 13],
  [13, 17],
];

/** Landmarks actually used when compressing 21 points into 5 curls. */
export const MAPPED_LANDMARK_INDEXES = new Set([
  0, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13, 14, 16, 17, 18, 20,
]);

/**
 * curl: 0 = fully open, 1 = fully closed
 * servo (反向关闭): 0° = 张开, 180° = 握拳
 */
export const CURL_OPEN = 0.35;
export const CURL_CLOSED = 0.62;

function angleAt(a, b, c) {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const abz = (a.z || 0) - (b.z || 0);
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const cbz = (c.z || 0) - (b.z || 0);
  const denom = Math.hypot(abx, aby, abz) * Math.hypot(cbx, cby, cbz);
  if (denom < 1e-8) return Math.PI;
  return Math.acos(clamp((abx * cbx + aby * cby + abz * cbz) / denom, -1, 1));
}

function foldCurl(angle, open = Math.PI * 0.97, closed = Math.PI * 0.5) {
  return clamp((open - angle) / Math.max(open - closed, 1e-6), 0, 1);
}

export function estimateFingerCurls(landmarks) {
  const wrist = landmarks[0];
  return FINGER_LANDMARKS.map((finger) => {
    const tip = landmarks[finger.tip];
    const mcp = landmarks[finger.mcp];
    const pip = landmarks[finger.pip];
    const pipFold = dist(tip, mcp) / Math.max(dist(pip, mcp) * 2.2, 1e-6);
    const curlFromFold = clamp(1 - pipFold, 0, 1);
    const curlFromJoint = foldCurl(angleAt(mcp, pip, tip));
    const mcpBend = foldCurl(angleAt(wrist, mcp, pip), Math.PI * 0.92, Math.PI * 0.45);
    return clamp(curlFromJoint * 0.55 + curlFromFold * 0.25 + mcpBend * 0.2, 0, 1);
  });
}

/** 握拳阈值及以上视为完全闭合；未开反向时映射到舵机 180°。 */
export function normalizeCurl(curl, { closedAt = CURL_CLOSED } = {}) {
  const value = clamp(curl, 0, 1);
  if (value >= closedAt) return 1;
  return value / closedAt;
}

export function curlsToAngles(
  curls,
  {
    invert = [false, false, false, false, false],
    pose = "",
  } = {},
) {
  return curls.map((curl, i) => {
    const closed = pose === "fist" ? 1 : normalizeCurl(curl);
    // 未开反向：张开 0°，握拳 180°。反向映射把两端对调。
    let angle = Math.round(180 * closed);
    if (invert[i]) angle = 180 - angle;
    return clamp(angle, 0, 180);
  });
}

export function classifyPose(curls) {
  const [thumb, index, middle, ring, pinky] = curls;
  const closed = (v) => v > CURL_CLOSED;
  const open = (v) => v < CURL_OPEN;

  if (curls.every(closed)) return { id: "fist", label: "握拳" };
  if (curls.every(open)) return { id: "open", label: "张开" };
  if (open(index) && closed(middle) && closed(ring) && closed(pinky)) {
    return { id: "point", label: "指点" };
  }
  if (open(index) && open(middle) && closed(ring) && closed(pinky)) {
    return { id: "peace", label: "耶 / Victory" };
  }
  if (thumb > 0.4 && index > 0.45 && open(middle) && open(ring) && open(pinky)) {
    return { id: "ok", label: "OK" };
  }
  if (open(thumb) && closed(index) && closed(middle) && closed(ring) && closed(pinky)) {
    return { id: "thumbsup", label: "点赞" };
  }
  if (curls.filter(closed).length >= 3) {
    return { id: "partial", label: "半握" };
  }
  return { id: "custom", label: "自定义" };
}

