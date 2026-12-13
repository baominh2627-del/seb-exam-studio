import type { Choice, Question } from '../types/exam';
import { generateId } from './format';

export interface ParseWarning {
  questionIndex: number; // 1-based
  message: string;
}

export interface BulkParseResult {
  questions: Question[];
  warnings: ParseWarning[];
}

interface DraftQuestion {
  number?: number;
  promptLines: string[];
  choices: { letter: string; text: string; markedCorrect: boolean }[];
  explicitAnswers: string[];
  explanationLines: string[];
}

const QUESTION_START_RE = /^(?:(?:Câu|Cau|Question|Bài|Bai)\s*(\d+)\s*[:.)\-]?|(\d+)\s*[.)])\s*(.*)$/i;
const CHOICE_LINE_RE = /^(\*)?\s*([A-Ha-h])\s*[.)]\s+(.+)$/;
const ANSWER_LINE_RE = /^(?:Đáp án(?:\s+đúng)?|Dap an(?:\s+dung)?|ĐA|Answer|Ans|Key)\s*[:\-]\s*(.+)$/i;
const EXPLANATION_LINE_RE = /^(?:Giải thích|Giai thich|Lời giải|Loi giai|Hướng dẫn|Huong dan|HD|Explanation|Note)\s*[:\-]\s*(.*)$/i;
const FOOTER_KEY_HEADER_RE = /^(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN|BANG\s+DAP\s+AN|DAP\s+AN|ANSWER\s+KEY)\s*[:\-]?\s*(.*)$/i;

function splitInlineChoices(line: string): { letter: string; text: string; markedCorrect: boolean }[] | null {
  // Detects multiple choices on one line like: "A. 2NF   *B. 3NF   C. 1NF   D. BCNF" or tab-separated
  const markerRe = /(?:^|[\t]|\s{2,})(\*)?\s*([A-Ha-h])\s*[.)]\s+/g;
  const matches: { index: number; contentStart: number; letter: string; marked: boolean }[] = [];
  let m: RegExpExecArray | null;
  while ((m = markerRe.exec(line)) !== null) {
    matches.push({
      index: m.index,
      contentStart: m.index + m[0].length,
      letter: m[2].toLowerCase(),
      marked: Boolean(m[1]),
    });
  }
  if (matches.length < 2) return null;

  // Ensure first match starts near beginning of line
  if (line.slice(0, matches[0].index).trim().length > 0) return null;

  return matches.map((cur, idx) => {
    const end = idx + 1 < matches.length ? matches[idx + 1].index : line.length;
    return {
      letter: cur.letter,
      text: line.slice(cur.contentStart, end).trim(),
      markedCorrect: cur.marked,
    };
  });
}

function parseAnswerLetters(raw: string): string[] {
  const cleaned = raw.trim();
  const letters: string[] = [];
  const tokenMatches = cleaned.match(/[A-Ha-h]/g);
  if (tokenMatches) {
    for (const ch of tokenMatches) {
      const low = ch.toLowerCase();
      if (!letters.includes(low)) letters.push(low);
    }
  }
  return letters;
}

function parseFooterAnswerMap(text: string): Map<number, string[]> {
  const map = new Map<number, string[]>();
  // Matches patterns like "1B", "1. B", "1-B", "1: B,C", "12) A"
  const pairRe = /(\d+)\s*[:.)\-]?\s*([A-Ha-h](?:\s*[,/&+]\s*[A-Ha-h])*)/g;
  let m: RegExpExecArray | null;
  while ((m = pairRe.exec(text)) !== null) {
    const qNum = Number(m[1]);
    const letters = parseAnswerLetters(m[2]);
    if (qNum > 0 && letters.length > 0) {
      map.set(qNum, letters);
    }
  }
  return map;
}

export function parseBulkExamText(rawInput: string): BulkParseResult {
  const normalized = rawInput.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) {
    return { questions: [], warnings: [] };
  }

  const lines = normalized.split('\n');
  const drafts: DraftQuestion[] = [];
  let current: DraftQuestion | null = null;
  let inExplanation = false;
  let footerKeyLines: string[] = [];
  let inFooterKey = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      if (inExplanation && current) {
        inExplanation = false;
      }
      continue;
    }

    if (inFooterKey) {
      footerKeyLines.push(line);
      continue;
    }

    // Check if a standalone footer answer key block begins (after at least 1 question already parsed)
    const footerMatch = line.match(FOOTER_KEY_HEADER_RE);
    if (footerMatch && drafts.length > 0) {
      const remainder = footerMatch[1].trim();
      const looksLikeMultiKey =
        remainder.length === 0 || /\d+\s*[:.)\-]?\s*[A-Ha-h]/i.test(remainder);
      if (looksLikeMultiKey && (!current || current.choices.length > 0)) {
        if (current) {
          drafts.push(current);
          current = null;
        }
        inFooterKey = true;
        if (remainder) footerKeyLines.push(remainder);
        continue;
      }
    }

    // Check explicit per-question answer line
    const ansMatch = line.match(ANSWER_LINE_RE);
    if (ansMatch && current) {
      const val = ansMatch[1].trim();
      // Make sure this isn't a multi-question footer block like "Đáp án: 1B 2A 3C"
      if (/\d+\s*[:.)\-]?\s*[A-Ha-h].*\d+\s*[:.)\-]?\s*[A-Ha-h]/i.test(val)) {
        drafts.push(current);
        current = null;
        inFooterKey = true;
        footerKeyLines.push(val);
        continue;
      }
      current.explicitAnswers.push(...parseAnswerLetters(val));
      inExplanation = false;
      continue;
    }

    // Check explanation line
    const expMatch = line.match(EXPLANATION_LINE_RE);
    if (expMatch && current) {
      inExplanation = true;
      if (expMatch[1].trim()) {
        current.explanationLines.push(expMatch[1].trim());
      }
      continue;
    }

    // Check new question header
    const qMatch = line.match(QUESTION_START_RE);
    if (qMatch) {
      // Avoid misclassifying a numbered line inside explanation unless choices already started or explicit "Câu/Question"
      const isExplicitKeyword = /^(?:Câu|Cau|Question|Bài|Bai)\s*\d+/i.test(line);
      if (isExplicitKeyword || !inExplanation || !current || current.choices.length > 0) {
        if (current) drafts.push(current);
        const qNum = Number(qMatch[1] || qMatch[2]);
        current = {
          number: Number.isFinite(qNum) && qNum > 0 ? qNum : undefined,
          promptLines: qMatch[3]?.trim() ? [qMatch[3].trim()] : [],
          choices: [],
          explicitAnswers: [],
          explanationLines: [],
        };
        inExplanation = false;
        continue;
      }
    }

    // Check inline multiple choices on one line
    if (current) {
      const inline = splitInlineChoices(line);
      if (inline) {
        current.choices.push(...inline);
        inExplanation = false;
        continue;
      }

      // Check single choice line
      const cMatch = line.match(CHOICE_LINE_RE);
      if (cMatch) {
        current.choices.push({
          letter: cMatch[2].toLowerCase(),
          text: cMatch[3].trim(),
          markedCorrect: Boolean(cMatch[1]),
        });
        inExplanation = false;
        continue;
      }

      // Otherwise append to explanation, last choice, or prompt
      if (inExplanation) {
        current.explanationLines.push(line);
      } else if (current.choices.length > 0) {
        current.choices[current.choices.length - 1].text += ' ' + line;
      } else {
        current.promptLines.push(line);
      }
    }
  }

  if (current) {
    drafts.push(current);
  }

  const footerMap =
    footerKeyLines.length > 0 ? parseFooterAnswerMap(footerKeyLines.join(' ')) : new Map<number, string[]>();

  const questions: Question[] = [];
  const warnings: ParseWarning[] = [];

  drafts.forEach((draft, idx) => {
    const qNum = idx + 1;
    const prompt = draft.promptLines.join('\n').trim();
    if (!prompt && draft.choices.length === 0) return;

    const correctLetters = new Set<string>();
    for (const c of draft.choices) {
      if (c.markedCorrect) correctLetters.add(c.letter);
    }
    for (const l of draft.explicitAnswers) {
      correctLetters.add(l);
    }
    const footerHits = footerMap.get(draft.number ?? qNum) ?? footerMap.get(qNum);
    if (footerHits) {
      for (const l of footerHits) correctLetters.add(l);
    }

    const qId = generateId('q');
    const choices: Choice[] = draft.choices.map((c, cIdx) => ({
      id: `${qId}_c${cIdx + 1}`,
      text: c.text,
      isCorrect: correctLetters.has(c.letter),
    }));

    const correctCount = choices.filter((c) => c.isCorrect).length;
    if (choices.length < 2) {
      warnings.push({
        questionIndex: qNum,
        message: `Câu ${qNum} có ít hơn 2 phương án trả lời (${choices.length}).`,
      });
    }
    if (choices.length >= 2 && correctCount === 0) {
      warnings.push({
        questionIndex: qNum,
        message: `Câu ${qNum} chưa được đánh dấu đáp án đúng (thêm dấu * trước đáp án hoặc dòng "Đáp án: ...").`,
      });
    }

    questions.push({
      id: qId,
      type: correctCount > 1 ? 'multiple' : 'single',
      prompt: prompt || `(Câu hỏi ${qNum})`,
      points: 1,
      choices,
      explanation: draft.explanationLines.join('\n').trim() || undefined,
    });
  });

  return { questions, warnings };
}
