function stripCodeFencesAndPreamble(rawText: string): string {
  let txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!txt) return '';

  const fenced = txt.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    txt = fenced[1].trim();
  } else {
    txt = txt.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  }

  const firstObj = txt.indexOf('{');
  const firstArr = txt.indexOf('[');
  let start = -1;
  if (firstObj !== -1 && firstArr !== -1) {
    start = Math.min(firstObj, firstArr);
  } else {
    start = Math.max(firstObj, firstArr);
  }
  if (start > 0) {
    txt = txt.slice(start);
  }
  return txt.trim();
}

function stripTrailingCommas(jsonLike: string): string {
  return jsonLike.replace(/,\s*([}\]])/g, '$1');
}

function repairTruncatedJson(input: string): string | null {
  const s = stripTrailingCommas(input.trim());
  if (!s || (s[0] !== '{' && s[0] !== '[')) return null;

  const stack: string[] = [];
  let inString = false;
  let escaped = false;
  let lastTopCommaOrBracket = -1;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === '{' || ch === '[') {
      stack.push(ch);
      if (stack.length <= 3 && ch === '[') {
        lastTopCommaOrBracket = i;
      }
    } else if (ch === '}' || ch === ']') {
      if (stack.length > 0) stack.pop();
    } else if (ch === ',' && stack.length <= 2) {
      lastTopCommaOrBracket = i;
    }
  }

  const isMidElementTruncation = inString || stack.length >= 3 || /[,:\s]$/.test(s);

  let direct = s;
  if (inString) {
    if (direct.endsWith('\\')) direct = direct.slice(0, -1);
    direct += '"';
  }
  direct = direct.replace(/,\s*$/, '').replace(/:\s*$/, ': null');
  const closeSuffix = stack
    .slice()
    .reverse()
    .map((open) => (open === '{' ? '}' : ']'))
    .join('');
  const directCandidate = stripTrailingCommas(direct + closeSuffix);

  let prefixCandidate: string | null = null;
  if (lastTopCommaOrBracket > 0) {
    const prefix = s.slice(0, lastTopCommaOrBracket).replace(/,\s*$/, '');
    const prefixStack: string[] = [];
    let pStr = false;
    let pEsc = false;
    for (let i = 0; i < prefix.length; i++) {
      const ch = prefix[i];
      if (pEsc) {
        pEsc = false;
        continue;
      }
      if (ch === '\\' && pStr) {
        pEsc = true;
        continue;
      }
      if (ch === '"') {
        pStr = !pStr;
        continue;
      }
      if (pStr) continue;
      if (ch === '{' || ch === '[') prefixStack.push(ch);
      else if ((ch === '}' || ch === ']') && prefixStack.length > 0) prefixStack.pop();
    }
    const prefixClose = prefixStack
      .slice()
      .reverse()
      .map((open) => (open === '{' ? '}' : ']'))
      .join('');
    prefixCandidate = stripTrailingCommas(prefix + prefixClose);
  }

  const hasSubstantialData = (parsed: unknown): boolean => {
    if (Array.isArray(parsed)) return parsed.length > 0;
    if (!parsed || typeof parsed !== 'object') return false;
    const obj = parsed as Record<string, unknown>;
    const collectionKeys = ['shots', 'ideas', 'items', 'data', 'results', 'lines'];
    let sawCollection = false;
    for (const key of collectionKeys) {
      if (Array.isArray(obj[key])) {
        sawCollection = true;
        if ((obj[key] as unknown[]).length > 0) return true;
      }
    }
    return !sawCollection && Object.keys(obj).length > 0;
  };

  if (isMidElementTruncation && prefixCandidate) {
    try {
      const parsedPrefix = JSON.parse(prefixCandidate);
      if (hasSubstantialData(parsedPrefix)) {
        return prefixCandidate;
      }
    } catch {
      // fall through to directCandidate
    }
  }

  const candidates = prefixCandidate ? [directCandidate, prefixCandidate] : [directCandidate];
  for (const candidate of candidates) {
    try {
      JSON.parse(candidate);
      return candidate;
    } catch {
      // try next repair candidate
    }
  }
  return null;
}

export function extractAndRepairJson(rawText: string): unknown {
  const cleaned = stripCodeFencesAndPreamble(rawText);
  if (!cleaned) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  const normalized = stripTrailingCommas(cleaned);
  try {
    return JSON.parse(normalized);
  } catch (err) {
    const repaired = repairTruncatedJson(cleaned);
    if (repaired) {
      return JSON.parse(repaired);
    }
    throw err instanceof Error ? err : new SyntaxError('UNRECOVERABLE_JSON');
  }
}

export function unwrapIdeasArray(parsed: unknown): Array<Record<string, unknown>> {
  let list: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    const candidate = obj.ideas ?? obj.items ?? obj.data ?? obj.results;
    if (Array.isArray(candidate)) {
      list = candidate;
    }
  }

  const objects = (list || []).filter(
    (item): item is Record<string, unknown> =>
      Boolean(item && typeof item === 'object' && !Array.isArray(item))
  );
  if (objects.length === 0) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }
  return objects;
}

const DEFAULT_FALLBACK_EMOTIONS = [
  '[surprise]',
  '[curiosity]',
  '[amusement]',
  '[anxiety]',
  '[excitement]',
  '[shock]',
];

const ENGLISH_TO_ARABIC_TERMS: Array<[RegExp, string]> = [
  [/\bvs\.?\b/gi, 'ضد'],
  [/\bboom!?/gi, 'بوم'],
  [/\bcrash!?/gi, 'طاخ'],
  [/\bbang!?/gi, 'بام'],
  [/\bslam!?/gi, 'طراخ'],
  [/\bpow!?/gi, 'بوو'],
  [/\bstop!?/gi, 'قف'],
  [/\bwait!?/gi, 'استنى'],
  [/\bopen\b/gi, 'مفتوح'],
  [/\bclosed\b/gi, 'مقفول'],
  [/\boff\b/gi, 'مقفول'],
  [/\bon\b/gi, 'شغال'],
  [/\bsale\b/gi, 'خصم'],
  [/\btax\b/gi, 'ضريبة'],
  [/\berror\b/gi, 'خطأ'],
  [/\bfree\b/gi, 'مجاني'],
  [/\bfail\b/gi, 'فشل'],
  [/\bwin\b/gi, 'فوز'],
  [/\bgame\s+over\b/gi, 'انتهت اللعبة'],
  [/\bhelp!?/gi, 'النجدة'],
  [/\brun!?/gi, 'اجري'],
  [/\bno!?/gi, 'لأ'],
  [/\byes!?/gi, 'أيوه'],
  [/\bok(ay)?\b/gi, 'تمام'],
  [/\bwow!?/gi, 'يا سلام'],
  [/\bshock\b/gi, 'صدمة'],
  [/\bpop\b/gi, 'فرقعة'],
  [/\btick\b/gi, 'تكتكة'],
  [/\balarm\b/gi, 'منبه'],
  [/\btaxi\b/gi, 'تاكسي'],
  [/\batm\b/gi, 'صراف'],
  [/\bvip\b/gi, 'مميز'],
  [/\bhero\b/gi, 'البطل'],
  [/\bdoctor\b/gi, 'الدكتور'],
  [/\bgiant\b/gi, 'العملاق'],
  [/\bdwarf\b/gi, 'القزم'],
  [/\bprincess\b/gi, 'الأميرة'],
  [/\bmonster\b/gi, 'الوحش'],
  [/\bdragon\b/gi, 'التنين'],
  [/\bpharaoh\b/gi, 'الفرعون'],
  [/\bwizard\b/gi, 'الساحر'],
  [/\bknight\b/gi, 'الفارس'],
  [/\bdriver\b/gi, 'السواق'],
  [/\bchef\b/gi, 'الشيف'],
  [/\bcaptain\b/gi, 'الكابتن'],
  [/\bpolice\b/gi, 'الشرطة'],
  [/\bstudent\b/gi, 'الطالب'],
  [/\bteacher\b/gi, 'الأستاذ'],
  [/\bgrandpa\b/gi, 'الجد'],
  [/\bmom\b/gi, 'ماما'],
  [/\bdad\b/gi, 'بابا'],
  [/\bgym\b/gi, 'الجيم'],
  [/\bvar\b/gi, 'الفار'],
  [/\bpart\s*(\d+)/gi, 'الجزء $1'],
  [/\bchapter\s*(\d+)/gi, 'الفصل $1'],
  [/\bscene\s*(\d+)/gi, 'مشهد $1'],
  [/\bshot\s*(\d+)/gi, 'لقطة $1'],
  [/\bday\s*(\d+)/gi, 'يوم $1'],
  [/\blevel\s*(\d+)/gi, 'مستوى $1'],
];

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

/**
 * Cleans stray English stage directions, leaked bracket tags, and common English words
 * from visible/spoken Arabic text inside movies (titles, labels, lines, captions,
 * effectText, propText, actor names) while keeping Arabic text and digits intact.
 */
export function cleanArabicTextField(raw: unknown, fallback = ''): string {
  let txt = String(raw ?? '').trim();
  if (!txt) return fallback;

  // Strip stray English bracketed/parenthesized directions like [laughs] or (whispering)
  txt = txt.replace(/\[[a-z_ -]+\]\s*/gi, '');
  txt = txt.replace(/\([a-zA-Z0-9_ /,-]+\)/g, '');

  // Translate common leaked English UI/SFX/role terms into natural Egyptian Arabic
  for (const [pattern, replacement] of ENGLISH_TO_ARABIC_TERMS) {
    txt = txt.replace(pattern, replacement);
  }

  // Strip remaining stray Latin words (e.g. accidental catalog IDs like pyramid_construction)
  // while keeping pure digits, punctuation, and Arabic words.
  if (ARABIC_CHAR_REGEX.test(txt)) {
    txt = txt.replace(/[A-Za-z][A-Za-z0-9_'-]*/g, '');
  } else {
    // Pure English/non-Arabic string: strip Latin letters; if only punctuation/numbers remain keep them
    const stripped = txt.replace(/[A-Za-z][A-Za-z0-9_'-]*/g, '').trim();
    if (stripped) {
      txt = stripped;
    } else {
      return fallback;
    }
  }

  // Clean up leftover empty slashes/colons/spaces
  txt = txt
    .replace(/\s*\/\s*$/g, '')
    .replace(/^\s*\/\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[-–—:,.\s]+$/, '')
    .trim();

  return txt || fallback;
}

export function cleanArabicHashtag(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const body = s.replace(/^#+/, '').trim();
  if (/[A-Za-z]/.test(body) && !ARABIC_CHAR_REGEX.test(body)) {
    return '';
  }
  const cleaned = body.replace(/[A-Za-z]+/g, '').replace(/_+/g, '_').replace(/^_|_$/g, '').trim();
  return cleaned ? `#${cleaned}` : '';
}

export function validateScriptPayload(parsed: unknown): {
  lines: string[];
  ttsLines: string[];
} {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }
  const root = parsed as Record<string, unknown>;
  const obj =
    root.script && typeof root.script === 'object' && !Array.isArray(root.script)
      ? (root.script as Record<string, unknown>)
      : root;

  let lines: string[] = Array.isArray(obj.lines)
    ? obj.lines.map((l) => String(l || '').trim()).filter(Boolean)
    : [];

  if (lines.length === 0 && typeof obj.plainText === 'string') {
    lines = obj.plainText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
  }

  // Strip stray [emotion] tags, English stage directions, and leaked English words from plain lines
  lines = lines
    .map((l) => cleanArabicTextField(l))
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  const rawTts: string[] = Array.isArray(obj.ttsLines)
    ? obj.ttsLines.map((l) => String(l || '').trim()).filter(Boolean)
    : [];

  const ttsLines = lines.map((plainLine, idx) => {
    const candidate = rawTts[idx];
    if (candidate && candidate.length > 0) {
      // Preserve allowed leading/inline [emotion] tags while translating/removing leaked English prose
      const tagTokens = candidate.match(/\[[a-z_]+\]/gi) || [];
      const bodyOnly = cleanArabicTextField(candidate);
      if (tagTokens.length > 0 && bodyOnly) {
        return `${tagTokens.slice(0, 3).join(' ')} ${bodyOnly}`;
      }
      if (bodyOnly) return `${DEFAULT_FALLBACK_EMOTIONS[idx % DEFAULT_FALLBACK_EMOTIONS.length]} ${bodyOnly}`;
    }
    const emo = DEFAULT_FALLBACK_EMOTIONS[idx % DEFAULT_FALLBACK_EMOTIONS.length];
    return `${emo} ${plainLine}`;
  });

  return { lines, ttsLines };
}

export function validateProducePayload(parsed: unknown): Record<string, unknown> {
  let obj: Record<string, unknown>;
  if (Array.isArray(parsed)) {
    obj = { shots: parsed };
  } else if (parsed && typeof parsed === 'object') {
    const root = parsed as Record<string, unknown>;
    obj =
      root.project && typeof root.project === 'object' && !Array.isArray(root.project)
        ? (root.project as Record<string, unknown>)
        : root;
  } else {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  const shots = Array.isArray(obj.shots)
    ? obj.shots.filter((s) => Boolean(s && typeof s === 'object'))
    : [];

  if (shots.length === 0) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  return { ...obj, shots };
}
