/* Python runs only in the learner's browser, away from the page's UI thread. */
let python;
let drills;
const ready = (async () => {
  const [runnerResponse, catalogResponse] = await Promise.all([
    fetch("/drills/runner.py"), fetch("/drills/catalog.json")
  ]);
  if (!runnerResponse.ok || !catalogResponse.ok) throw new Error("Could not load the drill files.");
  const runner = await runnerResponse.text();
  const files = await catalogResponse.json();
  const groups = await Promise.all(files.map(async file => {const response=await fetch(file);if(!response.ok)throw new Error("Could not load a drill module.");return response.json()}));
  drills = groups.flat();
  importScripts("/vendor/pyodide/pyodide.js");
  python = await loadPyodide({ indexURL: "/vendor/pyodide/", jsglobals: {} });
  python.runPython(runner);
})();
self.onmessage = async ({ data }) => {
  const { id, code, mode, inputs } = data;
  try {
    await ready;
    const drill = data.customDrill ?? drills.find(d => d.id === id);
    if (!drill || !["run", "check"].includes(mode)) throw new Error("Unknown drill.");
    self.postMessage({ type: "running" });
    const cases = mode === "check" ? drill.cases : [{
      label: "Your run", setup: drill.cases[0].setup, inputs, functionCheck: drill.cases[0].functionCheck
    }];
    python.globals.set("drill_payload_json", JSON.stringify({ code, mode, cases, rules: drill.rules }));
    const result = JSON.parse(python.runPython("json.dumps(run_drill(json.loads(drill_payload_json)))"));
    self.postMessage({ type: "result", ...result });
  } catch (error) {
    self.postMessage({ type: "error", error: String(error.message || error) });
  }
};
// Attach a rejection handler immediately, including when the network fails early.
ready.catch(() => {});
