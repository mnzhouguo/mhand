import {
  FINGER_CHAINS,
  FINGER_COLORS,
  FINGER_LABELS,
  MAPPED_LANDMARK_INDEXES,
  PALM_COLOR,
  PALM_CONNECTIONS,
  classifyPose,
  curlsToAngles,
  estimateFingerCurls,
} from "./hand.js?v=8";

const badge = document.querySelector("#connectionBadge");
const connectionText = document.querySelector("#connectionText");
const activityLog = document.querySelector("#activityLog");
const toast = document.querySelector("#toast");
const refreshButton = document.querySelector("#refreshButton");
const fingerGrid = document.querySelector("#fingerGrid");
const poseLabelEl = document.querySelector("#poseLabel");
const landmarkLabelEl = document.querySelector("#landmarkLabel");
const syncLabelEl = document.querySelector("#syncLabel");
const fpsLabelEl = document.querySelector("#fpsLabel");
const syncToggle = document.querySelector("#syncToggle");
const mirrorToggle = document.querySelector("#mirrorToggle");
const startCameraBtn = document.querySelector("#startCameraBtn");
const openMediaBtn = document.querySelector("#openMediaBtn");
const sampleBtn = document.querySelector("#sampleBtn");
const mediaFile = document.querySelector("#mediaFile");
const stopCameraBtn = document.querySelector("#stopCameraBtn");
const visionHint = document.querySelector("#visionHint");
const video = document.querySelector("#inputVideo");
const inputImage = document.querySelector("#inputImage");
const overlay = document.querySelector("#overlayCanvas");
const curlMeters = document.querySelector("#curlMeters");
const simCanvas = document.querySelector("#simCanvas");
const simPoseLabel = document.querySelector("#simPoseLabel");
const simHint = document.querySelector(".sim-hint");
const overlayCtx = overlay.getContext("2d");
let handSim = null;

const state = {
  angles: [90, 90, 90, 90, 90],
  curls: [0.12, 0.1, 0.1, 0.12, 0.16],
  invert: [false, false, false, false, false],
  pose: { id: "unknown", label: "--" },
  busy: false,
  cameraOn: false,
  runningMode: "VIDEO",
  lastSentAt: 0,
  lastSentKey: "",
  frames: 0,
  fpsTimer: performance.now(),
};

let toastTimer;
let handLandmarker = null;
let cameraStream = null;
let mediaObjectUrl = "";
let rafId = 0;

function timestamp() {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function addLog(message, isError = false) {
  const item = document.createElement("li");
  if (isError) item.classList.add("is-error");
  const time = document.createElement("time");
  time.textContent = timestamp();
  const text = document.createElement("span");
  text.textContent = message;
  item.append(time, text);
  activityLog.prepend(item);
  while (activityLog.children.length > 10) activityLog.lastElementChild.remove();
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast is-visible${isError ? " is-error" : ""}`;
  toastTimer = window.setTimeout(() => (toast.className = "toast"), 2400);
}

function setConnection(connected) {
  badge.className = `connection-badge ${connected ? "is-online" : "is-offline"}`;
  connectionText.textContent = connected ? "设备在线" : "连接断开";
}

function buildFingerControls() {
  fingerGrid.innerHTML = "";
  FINGER_LABELS.forEach((label, index) => {
    const card = document.createElement("article");
    card.className = "led-card finger-card";
    card.innerHTML = `
      <div class="card-topline"><span>${label}</span><span class="pin-label">S${index + 1} / CH${index}</span></div>
      <div class="led-readout">
        <div class="lamp is-on"><span></span></div>
        <div>
          <p class="state-label">舵机角度</p>
          <p class="state-value" id="angleValue${index}">90°</p>
        </div>
      </div>
      <label class="servo-slider">
        <input id="slider${index}" type="range" min="0" max="180" value="90" />
        <span id="sliderLabel${index}">90°</span>
      </label>
      <label class="toggle compact">
        <input id="invert${index}" type="checkbox" ${state.invert[index] ? "checked" : ""} />
        <span>反向映射</span>
      </label>
    `;
    fingerGrid.append(card);

    const slider = card.querySelector(`#slider${index}`);
    const sliderLabel = card.querySelector(`#sliderLabel${index}`);
    const invert = card.querySelector(`#invert${index}`);

    slider.addEventListener("input", () => {
      sliderLabel.textContent = `${slider.value}°`;
    });
    slider.addEventListener("change", () => {
      const angles = [...state.angles];
      angles[index] = Number(slider.value);
      pushAngles(angles, "manual", state.curls, true);
    });
    invert.addEventListener("change", () => {
      state.invert[index] = invert.checked;
      addLog(`${label} 反向映射：${invert.checked ? "开" : "关"}`);
      const poseId = typeof state.pose === "string" ? state.pose : state.pose.id;
      const angles = curlsToAngles(state.curls, { invert: state.invert, pose: poseId });
      pushAngles(angles, state.pose, state.curls, true);
    });
  });
}

function buildCurlMeters() {
  curlMeters.innerHTML = "";
  FINGER_LABELS.forEach((label, index) => {
    const meter = document.createElement("div");
    meter.className = "curl-meter";
    meter.innerHTML = `
      <span><i class="curl-swatch" style="background:${FINGER_COLORS[index]}"></i>${label}</span>
      <div class="curl-track"><i id="curlBar${index}" style="background:${FINGER_COLORS[index]}"></i></div>
      <strong id="curlValue${index}">--</strong>
    `;
    curlMeters.append(meter);
  });
}

function updateCurlMeters(curls, detected) {
  FINGER_LABELS.forEach((_, index) => {
    const bar = document.querySelector(`#curlBar${index}`);
    const value = document.querySelector(`#curlValue${index}`);
    if (!bar || !value) return;
    if (!detected) {
      bar.style.width = "0%";
      value.textContent = "--";
      return;
    }
    const curl = Number(curls[index] ?? 0);
    bar.style.width = `${Math.round(curl * 100)}%`;
    value.textContent = curl.toFixed(2);
  });
}

function renderFingerControls() {
  state.angles.forEach((angle, index) => {
    const value = document.querySelector(`#angleValue${index}`);
    const slider = document.querySelector(`#slider${index}`);
    const sliderLabel = document.querySelector(`#sliderLabel${index}`);
    if (!value || !slider) return;
    value.textContent = `${angle}°`;
    if (document.activeElement !== slider) {
      slider.value = String(angle);
      sliderLabel.textContent = `${angle}°`;
    }
  });
}

function renderSimulation() {
  if (!handSim) return;
  handSim.setCurls(state.curls);
  handSim.setMirrored(mirrorToggle.checked);
  handSim.setPoseLabel(state.pose.label);
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `请求失败 (${response.status})`);
  return data;
}

async function refreshStatus({ quiet = false } = {}) {
  try {
    const data = await requestJson("/api/status");
    setConnection(true);
    if (Array.isArray(data.angles)) state.angles = data.angles;
    renderFingerControls();
    if (!quiet) addLog(`设备状态：[${state.angles.join(", ")}] DRIVER=${data.driver}`);
  } catch (error) {
    setConnection(false);
    if (!quiet) {
      addLog(`设备连接失败：${error.message}`, true);
      showToast(error.message, true);
    }
  }
}

async function pushAngles(angles, poseId, curls, sync) {
  state.angles = angles;
  state.curls = curls;
  state.pose = typeof poseId === "string"
    ? { id: poseId, label: poseId }
    : poseId;
  if (state.pose.label == null) state.pose.label = state.pose.id;
  poseLabelEl.textContent = state.pose.label;
  syncLabelEl.textContent = syncToggle.checked ? "开启" : "关闭";
  renderFingerControls();
  renderSimulation();

  const key = angles.join(",");
  const now = performance.now();
  if (now - state.lastSentAt < 80 && key === state.lastSentKey) return;
  state.lastSentAt = now;
  state.lastSentKey = key;

  if (!syncToggle.checked && sync !== true) {
    return;
  }

  if (state.busy) return;
  state.busy = true;
  try {
    const data = await requestJson("/api/hand", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        angles,
        curls,
        pose: state.pose.id,
        sync: syncToggle.checked,
      }),
    });
    if (data.connected === false) setConnection(false);
    else setConnection(true);
    if (Array.isArray(data.angles)) state.angles = data.angles;
    renderFingerControls();
  } catch (error) {
    setConnection(false);
    addLog(`同步失败：${error.message}`, true);
  } finally {
    state.busy = false;
  }
}

async function loadHandLandmarker() {
  const vision = await import(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm"
  );
  const fileset = await vision.FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );
  handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numHands: 1,
  });
  state.runningMode = "VIDEO";
}

async function ensureRunningMode(mode) {
  if (!handLandmarker) await loadHandLandmarker();
  if (state.runningMode === mode) return;
  await handLandmarker.setOptions({ runningMode: mode });
  state.runningMode = mode;
}

function clearMediaUrl() {
  if (mediaObjectUrl) {
    URL.revokeObjectURL(mediaObjectUrl);
    mediaObjectUrl = "";
  }
}

function showVideoSource() {
  video.style.display = "block";
  inputImage.style.display = "none";
}

function showImageSource() {
  video.style.display = "none";
  inputImage.style.display = "block";
}

function drawOverlay(landmarks) {
  overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
  if (!landmarks) return;
  const width = overlay.width;
  const height = overlay.height;
  const point = (index) => [landmarks[index].x * width, landmarks[index].y * height];
  const lineWidth = Math.max(2.5, width / 240);
  const fontSize = Math.max(11, Math.round(width / 52));

  overlayCtx.lineCap = "round";
  overlayCtx.lineJoin = "round";
  overlayCtx.font = `700 ${fontSize}px Consolas, monospace`;

  overlayCtx.lineWidth = lineWidth;
  overlayCtx.strokeStyle = PALM_COLOR;
  overlayCtx.beginPath();
  PALM_CONNECTIONS.forEach(([from, to]) => {
    const [ax, ay] = point(from);
    const [bx, by] = point(to);
    overlayCtx.moveTo(ax, ay);
    overlayCtx.lineTo(bx, by);
  });
  overlayCtx.stroke();

  FINGER_CHAINS.forEach((chain, fingerIndex) => {
    const color = FINGER_COLORS[fingerIndex];
    overlayCtx.strokeStyle = color;
    overlayCtx.lineWidth = lineWidth;
    overlayCtx.beginPath();
    chain.forEach((index, step) => {
      const [x, y] = point(index);
      if (step === 0) overlayCtx.moveTo(x, y);
      else overlayCtx.lineTo(x, y);
    });
    overlayCtx.stroke();
  });

  const [wx, wy] = point(0);
  overlayCtx.beginPath();
  overlayCtx.arc(wx, wy, Math.max(5, width / 130), 0, Math.PI * 2);
  overlayCtx.fillStyle = PALM_COLOR;
  overlayCtx.fill();
  overlayCtx.fillStyle = PALM_COLOR;
  overlayCtx.fillText("0", wx + 6, wy - 6);

  FINGER_CHAINS.forEach((chain, fingerIndex) => {
    const color = FINGER_COLORS[fingerIndex];
    chain.slice(1).forEach((index) => {
      const [x, y] = point(index);
      const mapped = MAPPED_LANDMARK_INDEXES.has(index);
      overlayCtx.beginPath();
      overlayCtx.arc(x, y, mapped ? Math.max(4.5, width / 140) : Math.max(3, width / 200), 0, Math.PI * 2);
      overlayCtx.fillStyle = color;
      overlayCtx.globalAlpha = mapped ? 1 : 0.7;
      overlayCtx.fill();
      overlayCtx.globalAlpha = 1;
      overlayCtx.fillStyle = color;
      overlayCtx.fillText(String(index), x + 6, y - 6);
    });
  });
}

async function applyLandmarks(landmarks) {
  const count = landmarks?.length ?? 0;
  landmarkLabelEl.textContent = `${count} / 21`;
  drawOverlay(landmarks);
  if (!landmarks) {
    visionHint.style.display = "block";
    visionHint.textContent = "未检测到手，请把手放进画面";
    updateCurlMeters(state.curls, false);
    renderSimulation();
    return false;
  }
  visionHint.style.display = "none";
  const curls = estimateFingerCurls(landmarks);
  const pose = classifyPose(curls);
  const angles = curlsToAngles(curls, { invert: state.invert, pose: pose.id });
  updateCurlMeters(curls, true);
  await pushAngles(angles, pose, curls, syncToggle.checked);
  return true;
}

async function visionLoop() {
  if (!state.cameraOn || !handLandmarker) return;
  if (video.readyState >= 2) {
    overlay.width = video.videoWidth;
    overlay.height = video.videoHeight;
    const result = handLandmarker.detectForVideo(video, performance.now());
    await applyLandmarks(result.landmarks?.[0]);

    state.frames += 1;
    const elapsed = performance.now() - state.fpsTimer;
    if (elapsed >= 1000) {
      fpsLabelEl.textContent = String(Math.round((state.frames * 1000) / elapsed));
      state.frames = 0;
      state.fpsTimer = performance.now();
    }
  }
  rafId = window.requestAnimationFrame(visionLoop);
}

async function startCamera() {
  try {
    startCameraBtn.disabled = true;
    addLog("正在加载 MediaPipe Hands 模型…");
    stopVisionSource();
    showVideoSource();
    await ensureRunningMode("VIDEO");
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    video.srcObject = cameraStream;
    await video.play();
    state.cameraOn = true;
    stopCameraBtn.disabled = false;
    visionHint.textContent = "识别中…";
    addLog("摄像头已启动，开始验证 21 点骨架");
    showToast("摄像头已启动");
    rafId = window.requestAnimationFrame(visionLoop);
  } catch (error) {
    startCameraBtn.disabled = false;
    addLog(`摄像头启动失败：${error.message}`, true);
    showToast(error.message, true);
  }
}

function stopVisionSource() {
  state.cameraOn = false;
  window.cancelAnimationFrame(rafId);
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  video.pause();
  video.srcObject = null;
  video.removeAttribute("src");
  video.load();
  inputImage.removeAttribute("src");
  clearMediaUrl();
}

function stopCamera() {
  stopVisionSource();
  overlayCtx.clearRect(0, 0, overlay.width, overlay.height);
  startCameraBtn.disabled = false;
  stopCameraBtn.disabled = true;
  landmarkLabelEl.textContent = "0 / 21";
  updateCurlMeters(state.curls, false);
  visionHint.style.display = "block";
  visionHint.textContent = "摄像头已停止";
  addLog("视觉输入已停止");
}

async function detectStillImage(image) {
  await ensureRunningMode("IMAGE");
  overlay.width = image.naturalWidth || image.width;
  overlay.height = image.naturalHeight || image.height;
  const result = handLandmarker.detect(image);
  const ok = await applyLandmarks(result.landmarks?.[0]);
  fpsLabelEl.textContent = "—";
  addLog(ok ? `图片识别成功：${result.landmarks[0].length} 个关键点` : "图片中未检测到手");
  showToast(ok ? "识别到 21 点骨架" : "未检测到手", !ok);
}

async function openMediaFile(file) {
  if (!file) return;
  startCameraBtn.disabled = true;
  addLog(`正在打开 ${file.name} …`);
  stopVisionSource();
  mediaObjectUrl = URL.createObjectURL(file);
  stopCameraBtn.disabled = false;

  if (file.type.startsWith("image/")) {
    showImageSource();
    inputImage.onload = async () => {
      try {
        await detectStillImage(inputImage);
      } catch (error) {
        addLog(`图片识别失败：${error.message}`, true);
        showToast(error.message, true);
        startCameraBtn.disabled = false;
      }
    };
    inputImage.src = mediaObjectUrl;
    return;
  }

  showVideoSource();
  await ensureRunningMode("VIDEO");
  video.src = mediaObjectUrl;
  video.loop = true;
  await video.play();
  state.cameraOn = true;
  visionHint.textContent = "识别中…";
  addLog("视频已打开，开始验证 21 点骨架");
  showToast("视频识别已开始");
  rafId = window.requestAnimationFrame(visionLoop);
}

async function runSampleImage() {
  startCameraBtn.disabled = true;
  addLog("正在加载示例手部图片并验证 MediaPipe…");
  stopVisionSource();
  showImageSource();
  stopCameraBtn.disabled = false;
  await new Promise((resolve, reject) => {
    inputImage.onload = () => resolve();
    inputImage.onerror = () => reject(new Error("示例图加载失败"));
    inputImage.src = `/assets/hand-sample.jpg?t=${Date.now()}`;
  });
  await detectStillImage(inputImage);
}

document.querySelectorAll("[data-command]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      const data = await requestJson("/api/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command: button.dataset.command }),
      });
      if (Array.isArray(data.angles)) {
        state.angles = data.angles;
        state.curls = data.angles.map((a) => a / 180);
        renderFingerControls();
        renderSimulation();
      }
      setConnection(true);
      addLog(`设备响应：${data.response}`);
      showToast(data.response);
    } catch (error) {
      setConnection(false);
      addLog(error.message, true);
      showToast(error.message, true);
    }
  });
});

syncToggle.addEventListener("change", () => {
  syncLabelEl.textContent = syncToggle.checked ? "开启" : "关闭";
  addLog(`视觉同步舵机：${syncToggle.checked ? "开启" : "关闭"}`);
});

mirrorToggle.addEventListener("change", renderSimulation);
startCameraBtn.addEventListener("click", startCamera);
openMediaBtn.addEventListener("click", () => mediaFile.click());
sampleBtn.addEventListener("click", () => {
  runSampleImage().catch((error) => {
    startCameraBtn.disabled = false;
    addLog(`示例图自检失败：${error.message}`, true);
    showToast(error.message, true);
  });
});
mediaFile.addEventListener("change", () => {
  const file = mediaFile.files?.[0];
  mediaFile.value = "";
  openMediaFile(file).catch((error) => {
    startCameraBtn.disabled = false;
    addLog(`打开媒体失败：${error.message}`, true);
    showToast(error.message, true);
  });
});
stopCameraBtn.addEventListener("click", stopCamera);
refreshButton.addEventListener("click", () => refreshStatus());

buildFingerControls();
buildCurlMeters();
refreshStatus();
window.setInterval(() => refreshStatus({ quiet: true }), 6000);

async function initHandSimulation() {
  if (simHint) simHint.textContent = "正在加载 3D 模型…";
  try {
    const { createHandSimulation } = await import("./hand3d.js");
    handSim = createHandSimulation(simCanvas, { poseLabelEl: simPoseLabel });
    if (simHint) simHint.textContent = "拖动旋转 · 滚轮缩放";
    renderSimulation();
  } catch (error) {
    if (simPoseLabel) simPoseLabel.textContent = "3D 加载失败";
    if (simHint) simHint.textContent = error.message || "无法初始化 WebGL";
    addLog(`3D 手部加载失败：${error.message}`, true);
  }
}

initHandSimulation();
