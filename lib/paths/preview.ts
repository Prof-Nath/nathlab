export function previewDocument(source: string) {
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'; object-src 'none'";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><style>body{font:16px/1.5 system-ui,sans-serif;padding:16px;color:#0f172a;background:white}*{box-sizing:border-box}input,button{font:inherit}button{cursor:pointer}pre{white-space:pre-wrap}</style></head><body>${source}</body></html>`;
}

