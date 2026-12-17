export const MAX_PYTHON_LENGTH = 16_000;

const pyodideUrl = "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/";

const gradingScript = String.raw`
import json
import traceback
import numpy as np

def describe(value):
    if value.ndim == 0:
        return str(value.item())
    return np.array2string(value, precision=8, threshold=32, edgeitems=3)

def learner_error(error):
    frames = [frame for frame in traceback.extract_tb(error.__traceback__)
              if frame.filename == "exercice.py"]
    lines = traceback.format_list(frames) + traceback.format_exception_only(type(error), error)
    return "".join(lines).strip()[:2500]

def run_exercise(code, cases_json, check):
    namespace = {"__name__": "__main__"}
    try:
        exec(compile(code, "exercice.py", "exec"), namespace)
    except BaseException as error:
        return json.dumps({"error": learner_error(error)})

    calculate = namespace.get("calculer")
    if not callable(calculate):
        return json.dumps({"error": "La fonction calculer est introuvable."})

    cases = json.loads(cases_json)
    results = []
    for case in cases:
        args = [np.asarray(arg) if isinstance(arg, list) else arg for arg in case["args"]]
        result = {"label": case["label"]}
        try:
            answer = calculate(*args)
            if answer is None:
                result.update(status="missing")
            else:
                actual = np.asarray(answer)
                expected = np.asarray(case["expected"])
                if actual.dtype.kind not in "iuf" or not np.isfinite(actual).all():
                    result.update(status="invalid")
                elif not check:
                    result.update(status="preview", actual=describe(actual))
                elif actual.shape != expected.shape:
                    result.update(status="shape", actual_shape=actual.shape, expected_shape=expected.shape)
                elif np.allclose(actual, expected, rtol=1e-6, atol=1e-8):
                    result.update(status="passed", actual=describe(actual))
                else:
                    result.update(status="wrong", actual=describe(actual), expected=describe(expected))
        except BaseException as error:
            result.update(status="error", error=learner_error(error))
        results.append(result)
    return json.dumps({"results": results})
`;

const workerSource = `
const indexURL = ${JSON.stringify(pyodideUrl)};
const runScript = ${JSON.stringify(gradingScript)};
const send = self.postMessage.bind(self);

self.addEventListener("message", async ({ data }) => {
  let output = "";
  const maxOutput = 6000;
  const append = line => {
    if (output.length < maxOutput) output += (line + "\\n").slice(0, maxOutput - output.length);
  };
  try {
    const { loadPyodide } = await import(indexURL + "pyodide.mjs");
    const python = await loadPyodide({ indexURL, jsglobals: Object.create(null) });
    await python.loadPackage("numpy");
    python.setStdout({ batched: append });
    python.setStderr({ batched: append });
    python.runPython(runScript);
    const exercise = python.globals.get("run_exercise");
    send({ type: "ready" });
    try {
      const report = JSON.parse(exercise(data.code, JSON.stringify(data.cases), data.check));
      send({ type: "result", report, output: output.trimEnd(), truncated: output.length === maxOutput });
    } finally {
      exercise.destroy();
    }
  } catch (error) {
    send({ type: "unavailable", detail: String(error) });
  }
}, { once: true });
`;

export const pythonFrame = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' ${pyodideUrl}; connect-src ${pyodideUrl}; worker-src blob:; base-uri 'none'; form-action 'none'">
</head>
<body>
<script>
let worker;
let workerUrl;
function stop() {
  worker?.terminate();
  if (workerUrl) URL.revokeObjectURL(workerUrl);
  worker = undefined;
  workerUrl = undefined;
}

window.addEventListener("message", ({ source, origin, data }) => {
  if (source !== window.parent || !data || !Number.isSafeInteger(data.id)) return;
  if (data.type === "stop") {
    stop();
    return;
  }
  if (data.type !== "run") return;
  stop();

  const reply = (message) => source.postMessage({ ...message, id: data.id }, origin);
  try {
    workerUrl = URL.createObjectURL(new Blob([${JSON.stringify(workerSource)}], { type: "text/javascript" }));
    // The classic worker starts on Chromium even when this frame has an opaque origin.
    const job = new Worker(workerUrl);
    worker = job;
    job.onmessage = ({ data: message }) => {
      if (worker !== job || !["ready", "result", "unavailable"].includes(message?.type)) return;
      reply(message);
      if (message.type !== "ready") stop();
    };
    job.onerror = (error) => {
      if (worker !== job) return;
      reply({ type: "unavailable", detail: error.message || "Le worker n’a pas pu démarrer." });
      stop();
    };
    job.postMessage(data);
  } catch (error) {
    reply({ type: "unavailable", detail: String(error) });
    stop();
  }
});
</script>
</body>
</html>`;
