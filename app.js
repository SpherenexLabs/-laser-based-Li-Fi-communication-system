import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js';
import { getDatabase, onValue, ref } from 'https://www.gstatic.com/firebasejs/12.2.1/firebase-database.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAr4IYnykpwovqOJWzfBd7abVdAma_Ig3Q',
  authDomain: 'diet-planner-3bdf3.firebaseapp.com',
  databaseURL: 'https://diet-planner-3bdf3-default-rtdb.firebaseio.com',
  projectId: 'diet-planner-3bdf3',
  storageBucket: 'diet-planner-3bdf3.firebasestorage.app',
  messagingSenderId: '927878354911',
  appId: '1:927878354911:web:2e616b171a267b9910566a',
  measurementId: 'G-MSYWCM58MT'
};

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
const firebaseComplete = document.querySelector('#firebaseComplete');
const firebaseLaser = document.querySelector('#firebaseLaser');
const firebasePartialText = document.querySelector('#firebasePartialText');
const firebaseText = document.querySelector('#firebaseText');
let port;
let toastTimer;
let firebaseConnected = false;
let lastFirebaseText;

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

function updateConnectionStatus() {
  connectButton.classList.toggle('connected', firebaseConnected || Boolean(port));
  connectionLabel.textContent = port
    ? 'Device connected'
    : firebaseConnected ? 'Firebase live' : 'Firebase connecting';
}

function displayFirebaseData(data = {}) {
  const complete = data.Complete ?? '--';
  const laser = data.Laser ?? '--';
  const partialText = data.PartialText ?? '';
  const text = data.Text ?? '';

  firebaseComplete.textContent = String(complete);
  firebaseLaser.textContent = String(laser);
  firebasePartialText.textContent = partialText || '--';
  firebaseText.textContent = text || '--';

  if (text) {
    setOled(String(text), Number(complete) === 1 ? 'COMPLETE' : 'RECEIVING');
    if (text !== lastFirebaseText) {
      addLog(String(text));
      lastFirebaseText = text;
    }
  } else if (partialText) {
    setOled(String(partialText), 'PARTIAL');
  }
}

try {
  const firebaseApp = initializeApp(firebaseConfig);
  const database = getDatabase(firebaseApp);
  onValue(ref(database, 'LiFi'), (snapshot) => {
    firebaseConnected = true;
    updateConnectionStatus();
    if (snapshot.exists()) {
      displayFirebaseData(snapshot.val());
    } else {
      showToast('No data found at /LiFi');
    }
  }, (error) => {
    firebaseConnected = false;
    updateConnectionStatus();
    console.error('Firebase read failed:', error);
    showToast('Firebase read failed - check database rules');
  });
} catch (error) {
  console.error('Firebase setup failed:', error);
  connectionLabel.textContent = 'Firebase error';
  showToast('Could not connect to Firebase');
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
      updateConnectionStatus();
      showToast('Device disconnected');
      return;
    }
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    updateConnectionStatus();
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
updateConnectionStatus();
