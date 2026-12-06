const visionUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const modelUrl = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const sides = ['Izquierda', 'Derecha'];
const gestureLabels = { fist: 'puño', pinch: 'pinza', open: 'abierta', neutral: 'detectada' };
const fingers = [5, 9, 13, 17];
const trackerConfig = {
  bundleUrl: `${visionUrl}/vision_bundle.mjs`,
  wasmUrl: `${visionUrl}/wasm`,
  options: { baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' }, runningMode: 'VIDEO', numHands: 2 },
};

export function createCameraControls(onHand, onStateChange = () => {}) {
  const preview = document.getElementById('camera-preview');
  const video = document.getElementById('camera-video');
  const mirrorBtn = document.getElementById('camera-mirror-btn');
  const swapBtn = document.getElementById('camera-swap-btn');
  const status = document.getElementById('camera-status');
  const indicators = ['camera-left', 'camera-right'].map(id => document.getElementById(id));
  const buttons = document.querySelectorAll('[data-camera-toggle]');
  const input = document.createElement('canvas');
  const context = input.getContext('2d');
  const hasVideoCallbacks = typeof video.requestVideoFrameCallback === 'function';
  const hands = sides.map(() => ({ point: null, gesture: 'neutral', fistOffset: null, lastSeen: -Infinity }));
  let enabled = false;
  let mirrored = false;
  let swappedHands = false;
  let generation = 0;
  let stream;
  let tracker;
  let worker;
  let workerTimeout;
  let busy = false;
  let frameId = null;
  let handTimer;
  let tracking = false;
  let analysisCost = 0;
  let lastVideoTime = -1;
  let nextAnalysis = -Infinity;

  function updateIndicator(index, point, gesture) {
    indicators[index].toggleAttribute('data-tracked', Boolean(point));
    const label = `${sides[index]}${point ? ` · ${gestureLabels[gesture]}` : ''}`;
    if (indicators[index].textContent !== label) indicators[index].textContent = label;
    onHand(index, point, gesture);
  }

  function clearHand(index) {
    const hand = hands[index];
    hand.point = null;
    hand.gesture = 'neutral';
    hand.fistOffset = null;
    hand.lastSeen = -Infinity;
    updateIndicator(index, null, 'neutral');
  }

  function syncButtons() {
    for (const button of buttons) {
      button.textContent = enabled ? 'Apagar cámara' : 'Activar cámara';
      button.setAttribute('aria-pressed', String(enabled));
    }
  }

  function stop(message = '') {
    enabled = false;
    generation++;
    stopDetection();
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
    video.srcObject = null;
    tracker?.close();
    tracker = undefined;
    closeWorker();
    lastVideoTime = -1;
    nextAnalysis = -Infinity;
    for (const index of hands.keys()) clearHand(index);
    video.hidden = true;
    preview.hidden = !message;
    status.textContent = message;
    syncButtons();
    onStateChange(false, message);
  }

  function closeWorker() {
    clearTimeout(workerTimeout);
    worker?.terminate();
    worker = undefined;
    busy = false;
  }

  function scheduleFrame() {
    if (frameId !== null || !tracking || document.hidden) return;
    frameId = hasVideoCallbacks ? video.requestVideoFrameCallback(detect) : requestAnimationFrame(detect);
  }

  function cancelFrame() {
    if (frameId === null) return;
    if (hasVideoCallbacks) video.cancelVideoFrameCallback(frameId);
    else cancelAnimationFrame(frameId);
    frameId = null;
  }

  function stopDetection() {
    tracking = false;
    cancelFrame();
    clearInterval(handTimer);
    analysisCost = 0;
  }

  function recordCost(duration) {
    analysisCost = analysisCost ? analysisCost*.8+duration*.2 : duration;
  }

  function readHands(result, now) {
    const detected = [null, null];
    for (const [index, landmarks] of result.landmarks.entries()) {
      const side = result.handedness[index]?.[0];
      let handIndex = side?.categoryName === 'Left' ? 0 : side?.categoryName === 'Right' ? 1 : -1;
      if (handIndex >= 0 && swappedHands) handIndex = 1 - handIndex;
      if (handIndex < 0 || detected[handIndex]?.score >= side.score) continue;
      detected[handIndex] = { landmarks, score: side.score };
    }
    for (const [index, hand] of hands.entries()) {
      const detection = detected[index];
      if (!detection) continue;
      const { landmarks } = detection;
      const thumb = landmarks[4];
      const finger = landmarks[8];
      const wrist = landmarks[0];
      const knuckle = landmarks[9];
      const distance = (a,b) => Math.hypot((a.x-b.x)*input.width,(a.y-b.y)*input.height,(a.z-b.z)*input.width);
      const pinchRatio = distance(thumb,finger)/Math.max(1,distance(wrist,knuckle));
      const extension = fingers.map(base => {
        const [joint, middle, end, tip] = landmarks.slice(base,base+4);
        const length = distance(joint,middle)+distance(middle,end)+distance(end,tip);
        return distance(joint,tip)/Math.max(1,length);
      });
      const fistThreshold = hand.gesture === 'fist' ? .82 : .72;
      const otherExtended = extension.slice(1).filter(length => length > .72).length;
      const indexNearPalm = distance(wrist,finger) < distance(wrist,landmarks[5])*1.22;
      const rawPinch = pinchRatio < (hand.gesture === 'pinch' ? .42 : .30);
      const pinch = rawPinch && otherExtended >= 2 && (hand.gesture !== 'fist' || !indexNearPalm);
      const fist = !pinch && extension.filter(length => length < fistThreshold).length >= 3 &&
        (extension[0] < fistThreshold || indexNearPalm);
      const open = extension.every(length => length > .80);
      hand.gesture = fist ? 'fist' : pinch ? 'pinch' : open ? 'open' : 'neutral';
      const viewportX = (value, length) => Math.min(length-1,Math.max(0,(value-.12)/.76*length));
      const viewportY = (value, length) => Math.min(length-1,Math.max(0,(value-.18)/.64*length));
      const x = viewportX(mirrored ? knuckle.x : 1-knuckle.x,window.innerWidth);
      const y = viewportY(knuckle.y,window.innerHeight);
      hand.fistOffset = null;
      const blend = 1-Math.exp(-(now-hand.lastSeen)/34);
      hand.point = hand.point ? {
        x: hand.point.x+(x-hand.point.x)*blend,
        y: hand.point.y+(y-hand.point.y)*blend,
      } : { x,y };
      hand.lastSeen = now;
      updateIndicator(index, hand.point, hand.gesture);
    }
  }

  function detect(now) {
    frameId = null;
    if (!tracking || document.hidden) return;
    try {
      // Keep the target cadence across video frames instead of restarting the
      // delay each time. At 24 FPS a new frame arrives roughly every 42 ms.
      const interval = worker ? Math.max(50,Math.min(110,analysisCost*1.5)) :
        Math.max(100,Math.min(240,analysisCost*4));
      if (!busy && now >= nextAnalysis && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        nextAnalysis = Math.max(now,Number.isFinite(nextAnalysis) ? nextAnalysis+interval : now+interval);
        lastVideoTime = video.currentTime;
        const width = worker ? 320 : 256;
        const height = Math.round(width*video.videoHeight/video.videoWidth);
        if (input.width !== width || input.height !== height) {
          input.width = width;
          input.height = height;
        }
        // Keep the detector's mirror orientation for handedness. Aim follows mirror mode.
        context.setTransform(-1,0,0,1,input.width,0);
        context.drawImage(video,0,0,input.width,input.height);
        if (worker) sendFrame(now);
        else {
          const started = performance.now();
          const result = tracker.detectForVideo(input,now);
          const ended = performance.now();
          recordCost(ended-started);
          readHands(result, ended);
        }
      }
      scheduleFrame();
    } catch {
      stop('Se interrumpió el seguimiento. Puedes volver a activar la cámara.');
    }
  }

  async function sendFrame(time) {
    busy = true;
    const recipient = worker;
    let bitmap;
    try {
      bitmap = await createImageBitmap(input);
      if (worker !== recipient || document.hidden) {
        bitmap.close();
        if (worker === recipient) busy = false;
        return;
      }
      recipient.postMessage({ type: 'frame', bitmap, time }, [bitmap]);
      workerTimeout = setTimeout(() => {
        if (worker === recipient) useFallback(generation);
      }, 2500);
    } catch {
      bitmap?.close();
      if (worker === recipient) useFallback(generation);
    }
  }

  function startDetection() {
    status.textContent = worker ? 'Cámara activa. Muestra las manos.' : 'Cámara activa en modo compatible.';
    tracking = true;
    nextAnalysis = -Infinity;
    handTimer = setInterval(() => {
      const now = performance.now();
      const timeout = Math.max(280, Math.min(650, analysisCost*4+120));
      for (const [index, hand] of hands.entries()) {
        if (hand.point && now-hand.lastSeen > timeout) clearHand(index);
      }
    }, 80);
    scheduleFrame();
  }

  async function useFallback(request) {
    stopDetection();
    closeWorker();
    for (const index of hands.keys()) clearHand(index);
    try {
      const { FilesetResolver, HandLandmarker } = await import(/* @vite-ignore */ trackerConfig.bundleUrl);
      if (request !== generation) return;
      const files = await FilesetResolver.forVisionTasks(trackerConfig.wasmUrl);
      if (request !== generation) return;
      const model = await HandLandmarker.createFromOptions(files, trackerConfig.options);
      if (request !== generation) {
        model.close();
        return;
      }
      tracker = model;
      startDetection();
    } catch {
      if (request === generation) stop('No se pudo cargar el seguimiento de manos. Revisa tu conexión e inténtalo de nuevo.');
    }
  }

  function startWorker(request) {
    if (!globalThis.Worker || !globalThis.OffscreenCanvas || !globalThis.createImageBitmap) {
      useFallback(request);
      return;
    }
    try {
      const instance = new Worker(new URL('./camera-worker.js', import.meta.url));
      worker = instance;
      const fallback = () => {
        if (worker === instance) useFallback(request);
      };
      instance.onmessage = ({ data }) => {
        if (worker !== instance) return;
        if (data.type === 'ready') {
          clearTimeout(workerTimeout);
          startDetection();
        } else if (data.type === 'result') {
          clearTimeout(workerTimeout);
          busy = false;
          recordCost(data.cost);
          if (!document.hidden) readHands(data, performance.now());
        } else fallback();
      };
      instance.onerror = fallback;
      workerTimeout = setTimeout(fallback, 20000);
      instance.postMessage({ type: 'init', ...trackerConfig });
    } catch {
      useFallback(request);
    }
  }

  async function start() {
    if (enabled) return;
    if (!navigator.mediaDevices?.getUserMedia || !context) {
      stop('La cámara requiere un navegador compatible y una página en HTTPS o localhost.');
      return;
    }
    const request = ++generation;
    enabled = true;
    preview.hidden = false;
    video.hidden = true;
    status.textContent = 'Solicitando acceso a la cámara…';
    syncButtons();
    onStateChange(true, status.textContent);
    try {
      const granted = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24 } },
      });
      if (request !== generation) {
        granted.getTracks().forEach(track => track.stop());
        return;
      }
      stream = granted;
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (request === generation) stop('La cámara se desconectó.');
      }, { once: true });
      video.srcObject = stream;
      await video.play();
      if (request !== generation) return;
      video.hidden = false;
    } catch (error) {
      if (request !== generation) return;
      stop(error.name === 'NotAllowedError' ? 'Permiso de cámara denegado.' : 'No se pudo abrir la cámara.');
      return;
    }

    status.textContent = 'Cargando seguimiento de manos…';
    startWorker(request);
  }

  for (const button of buttons) button.addEventListener('click', () => enabled ? stop() : start());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelFrame();
      for (const index of hands.keys()) clearHand(index);
    } else scheduleFrame();
  });
  window.addEventListener('pagehide', () => stop());

  function setMirror(value) {
    mirrored = Boolean(value);
    video.classList.toggle('is-mirrored', mirrored);
    if (mirrorBtn) {
      mirrorBtn.setAttribute('aria-pressed', String(mirrored));
      mirrorBtn.title = mirrored ? 'Modo espejo activado' : 'Activar modo espejo';
    }
  }

  function setSwapHands(value) {
    const next = Boolean(value);
    if (next !== swappedHands) {
      swappedHands = next;
      for (const index of hands.keys()) clearHand(index);
    }
    if (swapBtn) {
      swapBtn.setAttribute('aria-pressed', String(swappedHands));
      swapBtn.title = swappedHands ? 'Manos intercambiadas (izquierda ↔ derecha)' : 'Intercambiar mano izquierda y derecha';
    }
  }

  return { setMirror, setSwapHands, start, stop, isEnabled: () => enabled };
}
