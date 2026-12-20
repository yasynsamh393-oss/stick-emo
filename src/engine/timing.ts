import type { LineTiming, ShotConfig } from '../types/stickman.ts';

/**
 * Computes Egyptian Arabic narration word & line budgets per section 2C:
 * ~2.4 words per second with short pauses.
 */
export function calculateWordBudget(seconds: number): {
  minWords: number;
  maxWords: number;
  minLines: number;
  maxLines: number;
  targetWords: number;
} {
  const safeSeconds = Math.max(10, Math.min(900, Math.round(seconds)));
  if (safeSeconds === 30) {
    return { minWords: 65, maxWords: 75, minLines: 8, maxLines: 11, targetWords: 70 };
  }
  if (safeSeconds === 45) {
    return { minWords: 100, maxWords: 110, minLines: 12, maxLines: 16, targetWords: 105 };
  }
  if (safeSeconds === 60) {
    return { minWords: 135, maxWords: 150, minLines: 16, maxLines: 21, targetWords: 142 };
  }
  const targetWords = Math.round(safeSeconds * (safeSeconds > 120 ? 2.1 : 2.4));
  const spread = safeSeconds > 120 ? Math.round(targetWords * 0.08) : 8;
  const minWords = Math.max(18, targetWords - spread);
  const maxWords = targetWords + spread;
  if (safeSeconds <= 120) {
    const minLines = Math.max(4, Math.round(safeSeconds / 3.6));
    const maxLines = Math.max(minLines + 2, Math.round(safeSeconds / 2.7));
    return { minWords, maxWords, minLines, maxLines, targetWords };
  }
  // Long-form (2–15 minutes): longer, chapter-paced shots (~9-12s per shot) so multi-chapter rendering stays fast & coherent
  const minLines = Math.max(18, Math.round(18 + (safeSeconds - 120) / 14));
  const maxLines = Math.max(minLines + 4, Math.round(24 + (safeSeconds - 120) / 11.5));
  return { minWords, maxWords, minLines, maxLines, targetWords };
}

/**
 * Recommended shot count bounds for wordless reels (up to 120s) and long-form stories (up to 900s).
 */
export function getWordlessShotRange(seconds: number): { min: number; max: number } {
  const safeSeconds = Math.max(10, Math.min(900, Math.round(seconds)));
  if (safeSeconds <= 34) return { min: 10, max: 13 };
  if (safeSeconds <= 50) return { min: 14, max: 17 };
  if (safeSeconds <= 120) {
    const min = Math.round(16 + (safeSeconds - 50) / 5);
    const max = Math.round(20 + (safeSeconds - 50) / 5);
    return { min, max };
  }
  const min = Math.round(30 + (safeSeconds - 120) / 17);
  const max = Math.round(34 + (safeSeconds - 120) / 14);
  return { min, max };
}

export function formatDurationLabel(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} ثانية`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (rem === 0) return mins === 1 ? 'دقيقة واحدة' : mins === 2 ? 'دقيقتين' : `${mins} دقيقة`;
  return `${mins}د ${rem}ث`;
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/\[[a-z_]+\]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').filter(Boolean).length;
}

export function estimateNarrationSeconds(text: string): number {
  const words = countWords(text);
  if (words === 0) return 0;
  return Number((words / 2.4).toFixed(1));
}

export interface SpeechSegment {
  start: number;
  end: number;
}

/**
 * Converts ffmpeg silencedetect pause intervals into contiguous speech segments.
 */
export function buildSpeechSegmentsFromSilences(
  totalDuration: number,
  silences: Array<{ start: number; end: number }>
): SpeechSegment[] {
  const dur = Math.max(0.2, totalDuration);
  const sorted = [...silences]
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);

  const segments: SpeechSegment[] = [];
  let cursor = 0;

  for (const sil of sorted) {
    const s = Math.max(0, Math.min(dur, sil.start));
    const e = Math.max(s, Math.min(dur, sil.end));
    if (s - cursor > 0.08) {
      segments.push({ start: Number(cursor.toFixed(2)), end: Number(s.toFixed(2)) });
    }
    cursor = Math.max(cursor, e);
  }

  if (dur - cursor > 0.08) {
    segments.push({ start: Number(cursor.toFixed(2)), end: Number(dur.toFixed(2)) });
  }

  if (segments.length === 0) {
    return [{ start: 0, end: Number(dur.toFixed(2)) }];
  }
  return segments;
}

/**
 * Maps script lines in order to detected speech segments, splitting or merging
 * proportionally by character length when line count != segment count (Section 3B.2).
 */
export function mapLinesToSegments(
  lines: string[],
  segments: SpeechSegment[],
  totalDuration: number
): LineTiming[] {
  const cleanLines = lines.map((l) => l.trim()).filter(Boolean);
  if (cleanLines.length === 0) return [];
  const dur = Math.max(0.5, totalDuration);

  if (segments.length === 0) {
    const totalChars = cleanLines.reduce((acc, l) => acc + Math.max(1, l.length), 0);
    let cursor = 0;
    return cleanLines.map((text, idx) => {
      const share = (Math.max(1, text.length) / totalChars) * dur;
      const start = Number(cursor.toFixed(2));
      const end = Number(
        (idx === cleanLines.length - 1 ? dur : Math.min(dur, cursor + share)).toFixed(2)
      );
      cursor = end;
      return { i: idx + 1, text, start, end };
    });
  }

  // Exact match: 1-to-1 ordered mapping
  if (cleanLines.length === segments.length) {
    return cleanLines.map((text, idx) => ({
      i: idx + 1,
      text,
      start: segments[idx].start,
      end: segments[idx].end,
    }));
  }

  // Fewer lines than segments: group adjacent segments proportionally by char weight
  if (cleanLines.length < segments.length) {
    const totalChars = cleanLines.reduce((acc, l) => acc + Math.max(1, l.length), 0);
    const totalSpeechDur = segments.reduce((acc, s) => acc + (s.end - s.start), 0);
    const result: LineTiming[] = [];
    let segIdx = 0;

    for (let i = 0; i < cleanLines.length; i++) {
      const text = cleanLines[i];
      const remainingLines = cleanLines.length - i;
      const remainingSegs = segments.length - segIdx;

      if (remainingLines === remainingSegs) {
        result.push({
          i: i + 1,
          text,
          start: segments[segIdx].start,
          end: segments[segIdx].end,
        });
        segIdx++;
        continue;
      }

      const targetWeight = (Math.max(1, text.length) / totalChars) * totalSpeechDur;
      const start = segments[segIdx].start;
      let accDur = 0;
      let end = segments[segIdx].end;

      while (segIdx < segments.length) {
        const seg = segments[segIdx];
        accDur += seg.end - seg.start;
        end = seg.end;
        segIdx++;
        const leftSegs = segments.length - segIdx;
        const leftLines = cleanLines.length - (i + 1);
        if (leftSegs <= leftLines || accDur >= targetWeight * 0.85) {
          break;
        }
      }

      result.push({ i: i + 1, text, start, end });
    }
    return result;
  }

  // More lines than segments: split longer segments proportionally by character count
  const totalChars = cleanLines.reduce((acc, l) => acc + Math.max(1, l.length), 0);
  const segWeights = segments.map((s) => Math.max(0.1, s.end - s.start));
  const totalSegWeight = segWeights.reduce((a, b) => a + b, 0);

  const result: LineTiming[] = [];
  let lineIdx = 0;

  for (let sIdx = 0; sIdx < segments.length; sIdx++) {
    const seg = segments[sIdx];
    const segShare = segWeights[sIdx] / totalSegWeight;
    const isLastSeg = sIdx === segments.length - 1;

    const assignedLines: string[] = [];
    let assignedChars = 0;
    const targetChars = segShare * totalChars;

    while (lineIdx < cleanLines.length) {
      const remainingSegs = segments.length - sIdx - 1;
      const remainingLinesAfterThis = cleanLines.length - (lineIdx + 1);
      if (!isLastSeg && assignedLines.length > 0 && remainingLinesAfterThis < remainingSegs) {
        break;
      }
      assignedLines.push(cleanLines[lineIdx]);
      assignedChars += Math.max(1, cleanLines[lineIdx].length);
      lineIdx++;
      if (!isLastSeg && assignedChars >= targetChars && cleanLines.length - lineIdx >= remainingSegs) {
        break;
      }
    }

    const segDur = Math.max(0.1, seg.end - seg.start);
    let cursor = seg.start;
    const groupCharTotal = Math.max(
      1,
      assignedLines.reduce((acc, l) => acc + Math.max(1, l.length), 0)
    );

    assignedLines.forEach((text, j) => {
      const portion = (Math.max(1, text.length) / groupCharTotal) * segDur;
      const start = Number(cursor.toFixed(2));
      const end = Number(
        (j === assignedLines.length - 1 ? seg.end : Math.min(seg.end, cursor + portion)).toFixed(2)
      );
      cursor = end;
      result.push({
        i: result.length + 1,
        text,
        start,
        end,
      });
    });
  }

  return result;
}

/**
 * Retimes a ShotConfig[] array to follow recorded voice line timings (Section 3B.3):
 * Each cut lands on the start of its line (up to 0.12s anticipation), with a 0.6s tail after the last line.
 */
export function retimeShotsToVoice(
  shots: ShotConfig[],
  timings: LineTiming[],
  voiceDuration: number
): { shots: ShotConfig[]; duration: number } {
  const totalDur = Number((voiceDuration + 0.6).toFixed(2));
  if (shots.length === 0 || timings.length === 0) {
    return { shots, duration: totalDur };
  }

  const nextShots = shots.map((sh, idx) => {
    const timing = timings[Math.min(idx, timings.length - 1)];
    const nextTiming = timings[idx + 1];
    const start =
      idx === 0
        ? 0
        : Number(Math.max(0, timing.start - 0.1).toFixed(2));
    const end =
      idx === shots.length - 1
        ? totalDur
        : nextTiming
          ? Number(Math.max(start + 0.35, nextTiming.start - 0.1).toFixed(2))
          : totalDur;

    return {
      ...sh,
      start,
      end,
      voiceLine: timing.text,
    };
  });

  // Ensure monotonic non-overlapping boundaries
  for (let i = 1; i < nextShots.length; i++) {
    if (nextShots[i].start < nextShots[i - 1].end) {
      nextShots[i].start = nextShots[i - 1].end;
    }
    if (nextShots[i].end <= nextShots[i].start) {
      nextShots[i].end = Number((nextShots[i].start + 0.4).toFixed(2));
    }
  }
  nextShots[nextShots.length - 1].end = totalDur;

  return { shots: nextShots, duration: totalDur };
}

export function formatTimecode(seconds: number): string {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = (s % 60).toFixed(1).padStart(4, '0');
  return `${mins}:${secs}`;
}
