let tracker;

self.onmessage = async ({ data }) => {
  if (data.type === 'init') {
    try {
      const { FilesetResolver, HandLandmarker } = await import(/* @vite-ignore */ data.bundleUrl);
      const files = await FilesetResolver.forVisionTasks(data.wasmUrl);
      tracker = await HandLandmarker.createFromOptions(files, data.options);
      self.postMessage({ type: 'ready' });
    } catch {
      self.postMessage({ type: 'error' });
    }
    return;
  }

  const { bitmap, time } = data;
  try {
    const started = performance.now();
    const { landmarks, handedness } = tracker.detectForVideo(bitmap, time);
    self.postMessage({ type: 'result', landmarks, handedness, cost: performance.now()-started });
  } catch {
    self.postMessage({ type: 'error' });
  } finally {
    bitmap.close();
  }
};
