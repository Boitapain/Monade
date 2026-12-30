export type AnalysisResult = {
  subject: string;
  answer: string;
  source: string | null;
  uncertain: boolean;
  demo: boolean;
};

const TIMEOUT_MS = 60_000;

function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  return (
    typeof result.subject === "string" &&
    typeof result.answer === "string" &&
    (result.source === null || typeof result.source === "string") &&
    typeof result.uncertain === "boolean" &&
    typeof result.demo === "boolean"
  );
}

export async function analyze(image: Blob, signal: AbortSignal): Promise<AnalysisResult> {
  const response = await fetch("/api/v1/analyze", {
    method: "POST",
    headers: { "Content-Type": image.type },
    body: image,
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  });
  if (!response.ok) throw new Error(`Analysis failed with status ${response.status}`);
  const result: unknown = await response.json();
  if (!isAnalysisResult(result)) throw new Error("Unexpected analysis response");
  return result;
}
