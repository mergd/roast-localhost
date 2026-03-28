export async function captureIframeScreenshot(
  iframeEl: HTMLIFrameElement,
  maxWidth = 1200
): Promise<string> {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: "browser" },
    preferCurrentTab: true,
  } as DisplayMediaStreamOptions);

  const track = stream.getVideoTracks()[0];

  try {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();

    // Wait a frame for the video to actually have data
    await new Promise((r) => requestAnimationFrame(r));

    const dpr = window.devicePixelRatio || 1;
    const rect = iframeEl.getBoundingClientRect();

    const sx = rect.x * dpr;
    const sy = rect.y * dpr;
    const sw = rect.width * dpr;
    const sh = rect.height * dpr;

    const aspect = sh / sw;
    const outW = Math.min(sw / dpr, maxWidth);
    const outH = outW * aspect;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;

    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, outW, outH);

    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    track.stop();
    stream.getTracks().forEach((t) => t.stop());
  }
}
