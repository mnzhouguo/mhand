const badge = document.querySelector("#connectionBadge");
const connectionText = document.querySelector("#connectionText");
const activityLog = document.querySelector("#activityLog");
const toast = document.querySelector("#toast");
const refreshButton = document.querySelector("#refreshButton");
const commandButtons = [...document.querySelectorAll("[data-command]")];

let busy = false;
let toastTimer;

function timestamp() {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function addLog(message, isError = false) {
  const firstPlaceholder = activityLog.querySelector("li");
  if (firstPlaceholder?.textContent.includes("初始化")) activityLog.innerHTML = "";

  const item = document.createElement("li");
  if (isError) item.classList.add("is-error");
  const time = document.createElement("time");
  time.textContent = timestamp();
  const text = document.createElement("span");
  text.textContent = message;
  item.append(time, text);
  activityLog.prepend(item);
  while (activityLog.children.length > 8) activityLog.lastElementChild.remove();
}

function showToast(message, isError = false) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast is-visible${isError ? " is-error" : ""}`;
  toastTimer = window.setTimeout(() => (toast.className = "toast"), 2600);
}

function setBusy(nextBusy) {
  busy = nextBusy;
  commandButtons.forEach((button) => (button.disabled = nextBusy));
  refreshButton.disabled = nextBusy;
}

function setConnection(connected) {
  badge.className = `connection-badge ${connected ? "is-online" : "is-offline"}`;
  connectionText.textContent = connected ? "设备在线" : "连接断开";
}

function setLedState(led, on) {
  const upper = led.toUpperCase();
  document.querySelector(`#state${upper}`).textContent = on ? "ON" : "OFF";
  document.querySelector(`#lamp${upper}`).classList.toggle("is-on", on);
  document.querySelector(`#boardLed${upper}`).classList.toggle("is-on", on);
  document.querySelector(`[data-led="${led}"]`).classList.toggle("is-on", on);
}

function applyState(data) {
  setConnection(true);
  setLedState("d4", Boolean(data.d4));
  setLedState("d5", Boolean(data.d5));
  if (data.port) document.querySelector("#portValue").textContent = data.port;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `请求失败 (${response.status})`);
  return data;
}

async function refreshStatus({ quiet = false } = {}) {
  if (busy) return;
  setBusy(true);
  try {
    const data = await requestJson("/api/status");
    applyState(data);
    if (!quiet) addLog(`已读取设备状态：D4 ${data.d4 ? "ON" : "OFF"} / D5 ${data.d5 ? "ON" : "OFF"}`);
  } catch (error) {
    setConnection(false);
    if (!quiet) {
      addLog(`连接失败：${error.message}`, true);
      showToast(error.message, true);
    }
  } finally {
    setBusy(false);
  }
}

async function sendCommand(command) {
  if (busy) return;
  setBusy(true);
  addLog(`发送命令：${command}`);
  try {
    const data = await requestJson("/api/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ command }),
    });
    applyState(data);
    addLog(`设备响应：${data.response}`);
    showToast(data.response);
  } catch (error) {
    setConnection(false);
    addLog(`命令失败：${error.message}`, true);
    showToast(error.message, true);
  } finally {
    setBusy(false);
  }
}

commandButtons.forEach((button) => {
  button.addEventListener("click", () => sendCommand(button.dataset.command));
});

refreshButton.addEventListener("click", () => refreshStatus());
refreshStatus();
window.setInterval(() => refreshStatus({ quiet: true }), 5000);

