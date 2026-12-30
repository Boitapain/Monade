import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { type AnalysisResult, analyze } from "./api";
import { captureFrame, prepareFile } from "./image";
import { useCamera } from "./useCamera";

type Analysis =
  | { step: "pending" }
  | { step: "done"; result: AnalysisResult }
  | { step: "failed"; message: string };

const ANALYSIS_FAILED = "L'analyse n'a pas abouti. Vérifiez la connexion, puis réessayez.";
const IMAGE_UNREADABLE = "Cette image est illisible. Essayez-en une autre.";

export function App() {
  const video = useRef<HTMLVideoElement>(null);
  const request = useRef<AbortController | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const camera = useCamera(video, analysis === null);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function run(getImage: () => Promise<Blob>) {
    // A quick double tap must not send two images.
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const update = (next: Analysis) => {
      if (!controller.signal.aborted) setAnalysis(next);
    };

    let image: Blob;
    try {
      image = await getImage();
    } catch {
      update({ step: "failed", message: IMAGE_UNREADABLE });
      return;
    }
    if (controller.signal.aborted) return;
    setPreview(URL.createObjectURL(image));
    update({ step: "pending" });

    try {
      update({ step: "done", result: await analyze(image, controller.signal) });
    } catch {
      update({ step: "failed", message: ANALYSIS_FAILED });
    }
  }

  function capture() {
    const source = video.current;
    if (source) void run(() => captureFrame(source));
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void run(() => prepareFile(file));
  }

  function close() {
    request.current?.abort();
    request.current = null;
    setAnalysis(null);
    setPreview(null);
  }

  return (
    <main className="screen">
      <video ref={video} className="view" muted playsInline aria-label="Caméra en direct" />
      {preview && <img className="view" src={preview} alt="Vue analysée" />}

      {analysis === null && (
        <>
          {camera === "unavailable" ? (
            <div className="notice">
              <h1>Caméra indisponible</h1>
              <p>
                Autorisez la caméra dans les réglages du navigateur, ou choisissez une photo
                existante.
              </p>
            </div>
          ) : (
            <div className="frame" aria-hidden="true" />
          )}
          <div className="controls">
            <label className="pick">
              Choisir une photo
              <input type="file" accept="image/*" onChange={chooseFile} />
            </label>
            <button
              type="button"
              className="shutter"
              aria-label="Analyser"
              disabled={camera !== "live"}
              onClick={capture}
            />
          </div>
        </>
      )}

      {analysis && (
        <section className="panel" aria-live="polite">
          {analysis.step === "pending" && <p className="pending">Analyse en cours…</p>}
          {analysis.step === "failed" && <p>{analysis.message}</p>}
          {analysis.step === "done" && <Result result={analysis.result} />}
          <button type="button" className="close" onClick={close}>
            {analysis.step === "pending" ? "Annuler" : "Reprendre la caméra"}
          </button>
        </section>
      )}
    </main>
  );
}

function Result({ result }: { result: AnalysisResult }) {
  return (
    <>
      {result.demo && <p className="tag">Démonstration</p>}
      <h1>{result.subject}</h1>
      {result.uncertain && <p className="warning">Résultat incertain, à vérifier.</p>}
      <p>{result.answer}</p>
      {result.source && <p className="source">Source : {result.source}</p>}
    </>
  );
}
