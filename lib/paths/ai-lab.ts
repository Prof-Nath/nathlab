import type { AISimulation } from "./types";
export function analyzeAISimulation(simulation: AISimulation, threshold?: number) {
  if (simulation.type === "audit") {
    const seen = new Set<string>();
    let duplicates = 0, missing = 0;
    for (const row of simulation.rows) {
      if (seen.has(row.id)) duplicates++;
      seen.add(row.id);
      if (row.label === null || row.label === "") missing++;
    }
    return { type: "audit" as const, rows: simulation.rows.length, unique: seen.size, duplicates, missing };
  }
  if (simulation.type === "regression") {
    const rows = simulation.rows.map(row => ({...row, baselineError: Math.abs(row.truth-row.baseline), candidateError: Math.abs(row.truth-row.candidate)}));
    const mean = (key: "baselineError"|"candidateError") => rows.reduce((sum,row)=>sum+row[key],0)/rows.length;
    return { type: "regression" as const, rows, baselineMAE: mean("baselineError"), candidateMAE: mean("candidateError") };
  }
  const value = threshold ?? simulation.defaultThreshold;
  const counts = {tp:0,fp:0,fn:0,tn:0};
  for (const row of simulation.rows) {
    const prediction = row.score >= value;
    if (prediction && row.truth === 1) counts.tp++;
    else if (prediction) counts.fp++;
    else if (row.truth === 1) counts.fn++;
    else counts.tn++;
  }
  const ratio = (a:number,b:number) => b ? a/b : null;
  const precision=ratio(counts.tp,counts.tp+counts.fp),recall=ratio(counts.tp,counts.tp+counts.fn);
  return {type:"classification" as const,threshold:value,counts,
    accuracy:ratio(counts.tp+counts.tn,simulation.rows.length),precision,recall,
    f1:precision!==null&&recall!==null&&precision+recall>0 ? 2*precision*recall/(precision+recall) : null};
}
