/** Screen Wake Lock API — keep the display awake during a warm-up session. */

let wakeLock = null;

export async function requestWakeLock() {
  if (!("wakeLock" in navigator)) return false;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => {
      wakeLock = null;
    });
    return true;
  } catch {
    return false;
  }
}

export async function releaseWakeLock() {
  if (!wakeLock) return;
  try {
    await wakeLock.release();
  } catch {
    /* ignore */
  }
  wakeLock = null;
}

/** Re-acquire after tab visibility returns (browsers release on hide). */
export function installWakeLockVisibilityHandler(shouldHold) {
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState === "visible" && shouldHold()) {
      await requestWakeLock();
    }
  });
}
