/* Python runs only in the learner's browser, away from the page's UI thread. */
let python;
let drills;
const ready = (async () => {
  const [runnerResponse, dataResponse] = await Promise.all([
    fetch("/drills/runner.py"), fetch("/drills/module1.json")
  ]);
  if (!runnerResponse.ok || !dataResponse.ok) throw new Error("Could not load the drill files.");
  const runner = await runnerResponse.text();
  drills = await dataResponse.json();
  importScripts("/vendor/pyodide/pyodide.js");
  python = await loadPyodide({ indexURL: "/vendor/pyodide/", jsglobals: {} });
  python.runPython(runner);
})();
self.onmessage = async ({ data }) => {
  const { id, code, mode, inputs } = data;
  try {
    await ready;
    const drill = drills.find(d => d.id === id);
    if (!drill || !["run", "check"].includes(mode)) throw new Error("Unknown drill.");
    self.postMessage({ type: "running" });
    const cases = mode === "check" ? drill.cases : [{
      label: "Your run", setup: drill.cases[0].setup, inputs
    }];
    python.globals.set("drill_payload_json", JSON.stringify({ code, mode, cases }));
    const result = JSON.parse(python.runPython("json.dumps(run_drill(json.loads(drill_payload_json)))"));
    self.postMessage({ type: "result", ...result });
  } catch (error) {
    self.postMessage({ type: "error", error: String(error.message || error) });
  }
};
// Attach a rejection handler immediately, including when the network fails early.
ready.catch(() => {});
