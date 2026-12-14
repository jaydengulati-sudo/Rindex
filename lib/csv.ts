/*
  Tiny CSV reader and writer (RFC 4180 style), so the data scripts
  need no extra libraries. Handles quoted fields, commas and line
  breaks inside quotes, doubled quotes (""), CRLF line endings and
  the byte-order mark Excel adds when saving as CSV UTF-8.
*/

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const s = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  // Drop fully blank lines.
  return rows.filter((r) => r.some((v) => v.trim() !== ""));
}

/** Parse CSV text into objects keyed by the header row. */
export function parseCsvObjects(text: string): { headers: string[]; records: Record<string, string>[] } {
  const [headerRow = [], ...body] = parseCsv(text);
  const headers = headerRow.map((h) => h.trim());
  const records = body.map((cells) => {
    const rec: Record<string, string> = {};
    headers.forEach((h, i) => {
      rec[h] = (cells[i] ?? "").trim();
    });
    return rec;
  });
  return { headers, records };
}

function escapeField(v: string): string {
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function stringifyCsv(headers: string[], records: Record<string, string>[]): string {
  const lines = [headers.map(escapeField).join(",")];
  for (const r of records) lines.push(headers.map((h) => escapeField(r[h] ?? "")).join(","));
  return lines.join("\n") + "\n";
}
