import { type RefObject, useEffect, useState } from "react";

export type CameraStatus = "starting" | "live" | "unavailable";

function usePageVisible(): boolean {
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

function stop(stream: MediaStream): void {
  for (const track of stream.getTracks()) track.stop();
}

async function openCamera(): Promise<MediaStream> {
  // Browsers only expose the camera on HTTPS pages and on localhost.
  if (!navigator.mediaDevices) throw new Error("Camera access requires HTTPS");
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
  });
}

/** Shows the camera in `video` while `active`, and releases it otherwise to save battery. */
export function useCamera(
  video: RefObject<HTMLVideoElement | null>,
  active: boolean,
): CameraStatus {
  const [status, setStatus] = useState<CameraStatus>("starting");
  const running = usePageVisible() && active;

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    setStatus("starting");

    const start = async () => {
      try {
        const opened = await openCamera();
        if (cancelled || !video.current) {
          stop(opened);
          return;
        }
        stream = opened;
        video.current.srcObject = opened;
        await video.current.play();
        if (!cancelled) setStatus("live");
      } catch {
        if (!cancelled) setStatus("unavailable");
      }
    };
    void start();

    return () => {
      cancelled = true;
      if (stream) stop(stream);
    };
  }, [running, video]);

  return status;
}
