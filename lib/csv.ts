export type CsvRow = Record<string, string>;

export type NormalizedRevenueRow = {
  title: string;
  artist: string;
  isrc: string;
  upc: string;
  platform: string;
  country: string;
  streams: number | null;
  revenue: number;
  currency: string;
  period: string;
  raw: CsvRow;
};

function parseLine(line: string): string[] {
  const out: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const next = line[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      out.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  out.push(current.trim());
  return out;
}

export function parseCsv(text: string): CsvRow[] {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) return [];

  const headers = parseLine(lines[0]).map((h) => h.trim().toLowerCase());

  return lines.slice(1).map((line) => {
    const values = parseLine(line);
    const row: CsvRow = {};

    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });

    return row;
  });
}

const aliases = {
  title: [
    "title",
    "track title",
    "track_title",
    "song title",
    "song_title",
    "asset title",
    "asset_title",
    "recording title",
    "release title",
  ],
  artist: [
    "artist",
    "artist name",
    "artist_name",
    "primary artist",
    "primary_artist",
    "performer",
    "creator",
  ],
  isrc: [
    "isrc",
    "track isrc",
    "track_isrc",
    "recording isrc",
    "recording_isrc",
    "song isrc",
    "song_isrc",
  ],
  upc: ["upc", "ean", "barcode", "release upc", "release_upc"],
  platform: [
    "platform",
    "store",
    "dsp",
    "service",
    "retailer",
    "channel",
    "source",
  ],
  country: ["country", "territory", "market", "region"],
  streams: [
    "streams",
    "stream",
    "quantity",
    "units",
    "plays",
    "views",
    "downloads",
  ],
  revenue: [
    "revenue",
    "net revenue",
    "net_revenue",
    "royalty",
    "royalties",
    "earnings",
    "amount",
    "payable",
    "usd amount",
    "usd_amount",
    "net payable",
    "net_payable",
  ],
  currency: ["currency", "curr", "payment currency"],
  period: ["period", "month", "reporting period", "sales month", "statement period"],
};

function get(row: CsvRow, keys: string[]) {
  for (const key of keys) {
    const found = row[key.toLowerCase()];
    if (found != null && String(found).trim() !== "") return String(found).trim();
  }
  return "";
}

function parseNumber(value: string): number {
  const cleaned = String(value || "")
    .replace(/[$€£¥₫]/g, "")
    .replace(/,/g, "")
    .replace(/\s/g, "")
    .trim();

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export function normalizeRevenueRows(rows: CsvRow[]): NormalizedRevenueRow[] {
  return rows.map((row) => {
    const revenueRaw = get(row, aliases.revenue);
    const streamsRaw = get(row, aliases.streams);

    return {
      title: get(row, aliases.title),
      artist: get(row, aliases.artist),
      isrc: get(row, aliases.isrc),
      upc: get(row, aliases.upc),
      platform: get(row, aliases.platform),
      country: get(row, aliases.country),
      streams: streamsRaw ? parseNumber(streamsRaw) : null,
      revenue: parseNumber(revenueRaw),
      currency: get(row, aliases.currency) || "USD",
      period: get(row, aliases.period),
      raw: row,
    };
  });
}
