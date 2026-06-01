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

function cleanCell(value: string) {
  return String(value || "")
    .replace(/^\uFEFF/, "")
    .replace(/^"|"$/g, "")
    .trim();
}

function normalizeHeader(value: string) {
  return cleanCell(value)
    .toLowerCase()
    .replace(/\uFEFF/g, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectDelimiter(line: string) {
  const candidates = [",", "\t", ";", "|"];
  let best = ",";
  let bestCount = -1;

  for (const delimiter of candidates) {
    const count = line.split(delimiter).length - 1;
    if (count > bestCount) {
      best = delimiter;
      bestCount = count;
    }
  }

  return best;
}

function parseLine(line: string, delimiter: string): string[] {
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
    } else if (char === delimiter && !inQuotes) {
      out.push(cleanCell(current));
      current = "";
    } else {
      current += char;
    }
  }

  out.push(cleanCell(current));
  return out;
}

export function parseCsv(text: string): CsvRow[] {
  const lines = text
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) return [];

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseLine(lines[0], delimiter).map(normalizeHeader);

  return lines.slice(1).map((line) => {
    const values = parseLine(line, delimiter);
    const row: CsvRow = {};

    headers.forEach((header, index) => {
      row[header] = cleanCell(values[index] || "");
    });

    return row;
  });
}

const aliases = {
  title: [
    "track",
    "track title",
    "track name",
    "title",
    "track title",
    "track name",
    "song",
    "song title",
    "asset title",
    "recording title",
    "content title",
    "video title",
  ],
  artist: [
    "artist",
    "artists",
    "artist name",
    "primary artist",
    "main artist",
    "performer",
    "creator",
    "content owner",
    "channel artist",
  ],
  isrc: [
    "isrc",
    "track isrc",
    "recording isrc",
    "song isrc",
    "asset isrc",
  ],
  upc: [
    "upc",
    "ean",
    "barcode",
    "release upc",
    "album upc",
    "product code",
  ],
  platform: [
    "platform",
    "store",
    "dsp",
    "service",
    "retailer",
    "channel",
    "source",
    "partner",
    "territory partner",
  ],
  country: [
    "country",
    "territory",
    "market",
    "region",
    "sales country",
  ],
  streams: [
    "streams",
    "stream",
    "quantity",
    "units",
    "plays",
    "views",
    "downloads",
    "creations",
    "uses",
  ],
  revenue: [
    "total",
    "revenue",
    "net revenue",
    "gross revenue",
    "royalty",
    "royalties",
    "earnings",
    "amount",
    "payable",
    "net payable",
    "payable amount",
    "usd amount",
    "your revenue",
    "share",
    "income",
    "net income",
  ],
  currency: [
    "currency",
    "curr",
    "payment currency",
    "reporting currency",
  ],
  period: [
    "period",
    "month",
    "reporting period",
    "sales month",
    "statement period",
    "accounting period",
  ],
};

function getExact(row: CsvRow, keys: string[]) {
  for (const key of keys) {
    const found = row[normalizeHeader(key)];
    if (found != null && String(found).trim() !== "") return String(found).trim();
  }
  return "";
}

function findByKeyword(row: CsvRow, words: string[], exclude: string[] = []) {
  const entries = Object.entries(row);

  for (const [key, value] of entries) {
    const normalized = normalizeHeader(key);
    const hasExcluded = exclude.some((word) => normalized.includes(word));
    if (hasExcluded) continue;

    const matched = words.some((word) => normalized.includes(normalizeHeader(word)));
    if (matched && String(value || "").trim() !== "") {
      return String(value).trim();
    }
  }

  return "";
}

function getSmart(row: CsvRow, keys: string[], fallbackWords: string[], exclude: string[] = []) {
  return getExact(row, keys) || findByKeyword(row, fallbackWords, exclude);
}

function parseNumber(value: string): number {
  let cleaned = String(value || "")
    .replace(/[$€£¥₫]/g, "")
    .replace(/[A-Z]{3}$/i, "")
    .replace(/\s/g, "")
    .trim();

  if (!cleaned) return 0;

  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && !hasDot) {
    cleaned = cleaned.replace(",", ".");
  } else if (hasComma && hasDot) {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");

    if (lastComma > lastDot) {
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      cleaned = cleaned.replace(/,/g, "");
    }
  }

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function detectMonthlyRevenue(row: CsvRow) {
  const monthRegex =
    /^(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)\s*\d{2,4}$/i;

  const monthKeys = Object.keys(row).filter((key) => monthRegex.test(key));

  if (monthKeys.length === 0) return { revenue: 0, period: "" };

  let total = 0;

  for (const key of monthKeys) {
    total += parseNumber(row[key]);
  }

  return {
    revenue: total,
    period: monthKeys.join(" + "),
  };
}

function firstNonEmpty(row: CsvRow) {
  for (const value of Object.values(row)) {
    if (String(value || "").trim()) return String(value).trim();
  }
  return "";
}

export function normalizeRevenueRows(rows: CsvRow[]): NormalizedRevenueRow[] {
  return rows
    .map((row) => {
      const monthly = detectMonthlyRevenue(row);

      const title = getSmart(
        row,
        aliases.title,
        ["track title", "track name", "track", "song title", "song", "recording title"],
        ["release", "album", "artist"]
      );

      const artist = getSmart(row, aliases.artist, ["artist", "performer", "creator", "owner"]);
      const isrc = getSmart(row, aliases.isrc, ["isrc"]);
      const upc = getSmart(row, aliases.upc, ["upc", "barcode", "ean"]);

      const revenueRaw = getSmart(
        row,
        aliases.revenue,
        ["total", "net revenue", "revenue", "royalty", "amount", "payable", "earning"],
        ["streams", "views", "quantity", "units"]
      );

      const streamsRaw = getSmart(row, aliases.streams, ["stream", "play", "view", "download", "quantity", "unit"]);
      const revenue = revenueRaw ? parseNumber(revenueRaw) : monthly.revenue;

      const isTotalRow =
        ["total", "subtotal", "grand total"].includes(normalizeHeader(title)) ||
        (!isrc && !upc && normalizeHeader(title).includes("total"));

      return {
        title,
        artist,
        isrc,
        upc,
        platform: getSmart(row, aliases.platform, ["platform", "store", "dsp", "service", "retailer", "source"]),
        country: getSmart(row, aliases.country, ["country", "territory", "market", "region"]),
        streams: streamsRaw ? parseNumber(streamsRaw) : null,
        revenue,
        currency: getSmart(row, aliases.currency, ["currency", "curr"]) || "USD",
        period: getSmart(row, aliases.period, ["period", "month"]) || monthly.period,
        raw: row,
      };
    })
    .filter((row) => {
      const title = normalizeHeader(row.title);
      const hasTrackIdentity = Boolean(row.title && (row.isrc || row.upc));
      const isTotalRow = ["total", "subtotal", "grand total"].includes(title);
      return hasTrackIdentity && !isTotalRow;
    });
}

