const input = document.querySelector('#messageInput');
const charCount = document.querySelector('#charCount');
const presets = [...document.querySelectorAll('.preset')];
const sendButton = document.querySelector('#sendButton');
const clearButton = document.querySelector('#clearButton');
const connectButton = document.querySelector('#connectButton');
const connectionLabel = document.querySelector('#connectionLabel');
const oledMessage = document.querySelector('#oledMessage');
const oledMeta = document.querySelector('#oledMeta');
const device = document.querySelector('.device');
const logList = document.querySelector('#logList');
const logEmpty = document.querySelector('#logEmpty');
const toast = document.querySelector('#toast');
let port;
let toastTimer;

function updateCount() {
  charCount.textContent = `${input.value.length} / 64`;
  presets.forEach((preset) => preset.classList.toggle('active', preset.dataset.message === input.value));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setOled(message, status = 'RECEIVED') {
  oledMessage.textContent = message;
  oledMeta.textContent = `CH: TEXT · ${status}`;
  device.classList.remove('receiving');
  void device.offsetWidth;
  device.classList.add('receiving');
}

function addLog(message) {
  logEmpty.hidden = true;
  const item = document.createElement('li');
  const now = new Date();
  item.innerHTML = `<span>${String(logList.children.length + 1).padStart(2, '0')}</span><span></span><time>${now.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</time>`;
  item.children[1].textContent = message;
  logList.prepend(item);
}

presets.forEach((preset) => preset.addEventListener('click', () => {
  input.value = preset.dataset.message;
  updateCount();
  input.focus();
}));

input.addEventListener('input', updateCount);
clearButton.addEventListener('click', () => { input.value = ''; updateCount(); input.focus(); });

connectButton.addEventListener('click', async () => {
  if (!('serial' in navigator)) {
    showToast('Web Serial requires Chrome or Edge');
    return;
  }
  try {
    if (port) {
      await port.close();
      port = undefined;
      connectButton.classList.remove('connected');
      connectionLabel.textContent = 'Demo mode';
      showToast('Device disconnected');
      return;
    }
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    connectButton.classList.add('connected');
    connectionLabel.textContent = 'Device connected';
    showToast('Serial link connected');
  } catch (error) {
    if (error.name !== 'NotFoundError') showToast('Could not open serial device');
  }
});

sendButton.addEventListener('click', async () => {
  const message = input.value.trim();
  if (!message) { showToast('Enter a message first'); input.focus(); return; }
  sendButton.disabled = true;
  oledMeta.textContent = 'CH: TEXT · TRANSMITTING';
  try {
    if (port?.writable) {
      const writer = port.writable.getWriter();
      await writer.write(new TextEncoder().encode(`${message}\n`));
      writer.releaseLock();
    } else {
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
    setOled(message);
    addLog(message);
    showToast(port ? 'Message transmitted' : 'Demo transmission complete');
  } catch {
    oledMeta.textContent = 'CH: TEXT · ERROR';
    showToast('Transmission failed');
  } finally {
    sendButton.disabled = false;
  }
});

document.querySelector('#clearLog').addEventListener('click', () => {
  logList.replaceChildren();
  logEmpty.hidden = false;
});

updateCount();
