import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "./App";

const photo = new Blob(["photo"], { type: "image/jpeg" });

// jsdom can neither draw nor encode images.
vi.mock("./image", () => ({
  captureFrame: vi.fn(async () => photo),
  prepareFile: vi.fn(async () => photo),
}));

const demoResult = {
  subject: "Sujet de démonstration",
  answer: "Ce résultat est fictif.",
  source: null,
  uncertain: false,
  demo: true,
};

const stopTrack = vi.fn();
const getUserMedia = vi.fn();
const fetchMock = vi.fn();

beforeEach(() => {
  getUserMedia.mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  fetchMock.mockImplementation(async () => Response.json(demoResult));
  vi.stubGlobal("fetch", fetchMock);
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
  HTMLMediaElement.prototype.play = vi.fn(async () => {});
  URL.createObjectURL = vi.fn(() => "blob:photo");
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

async function tapShutter() {
  const shutter = await screen.findByRole("button", { name: "Analyser" });
  await waitFor(() => expect(shutter).toHaveProperty("disabled", false));
  fireEvent.click(shutter);
}

test("nothing is sent before the tap", async () => {
  render(<App />);
  const shutter = await screen.findByRole("button", { name: "Analyser" });
  await waitFor(() => expect(shutter).toHaveProperty("disabled", false));
  expect(fetchMock).not.toHaveBeenCalled();
});

test("one tap shows the result, flags the demo and releases the camera", async () => {
  render(<App />);
  await tapShutter();
  expect(await screen.findByText("Sujet de démonstration")).toBeTruthy();
  expect(screen.getByText("Démonstration")).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  // React releases the camera just after it displays the result.
  await waitFor(() => expect(stopTrack).toHaveBeenCalled());
});

test("a double tap sends a single image", async () => {
  render(<App />);
  const shutter = await screen.findByRole("button", { name: "Analyser" });
  await waitFor(() => expect(shutter).toHaveProperty("disabled", false));
  fireEvent.click(shutter);
  fireEvent.click(shutter);
  await screen.findByText("Sujet de démonstration");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("closing the result restarts the camera", async () => {
  render(<App />);
  await tapShutter();
  fireEvent.click(await screen.findByRole("button", { name: "Reprendre la caméra" }));
  await screen.findByRole("button", { name: "Analyser" });
  await waitFor(() => expect(getUserMedia).toHaveBeenCalledTimes(2));
});

test("a photo can be chosen when the camera is refused", async () => {
  getUserMedia.mockRejectedValue(new Error("denied"));
  render(<App />);
  expect(await screen.findByText("Caméra indisponible")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Choisir une photo"), {
    target: { files: [new File(["photo"], "photo.jpg", { type: "image/jpeg" })] },
  });
  expect(await screen.findByText("Sujet de démonstration")).toBeTruthy();
});

test.each([
  ["a server error", async () => new Response(null, { status: 500 })],
  ["an invalid response", async () => Response.json({ unexpected: true })],
  ["a network failure", async () => Promise.reject(new TypeError("offline"))],
])("%s is explained to the user", async (_name, reply) => {
  fetchMock.mockImplementation(reply);
  render(<App />);
  await tapShutter();
  expect(await screen.findByText(/L'analyse n'a pas abouti/)).toBeTruthy();
});
