import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sourceDir = 'C:/Users/DELL/Documents/Downloads/TAI_LIEU_HT/CSDL/ON_THI_CUOI_KY_10_DIEM';

const file50Path = path.join(sourceDir, '06_DE_ON_TAP_50_CAU_CHUAN_FORM_OTS_TU_DE_DEN_VAN_DUNG.md');
const file100Path = path.join(
  sourceDir,
  '05_BO_DE_100_CAU_TRAC_NGHIEM_TONG_ON_CUOI_KY_CSDL_UET_HUST_GATE_STANFORD.md'
);

function parse50(text) {
  const [body, ansSection] = text.split('## ĐÁP ÁN & GIẢI THÍCH CHI TIẾT 50 CÂU');
  if (!ansSection) throw new Error('Không tìm thấy phần đáp án trong file 50 câu');

  const ansMap = new Map();
  const expMap = new Map();
  for (const line of ansSection.split(/\r?\n/)) {
    const m = line.match(/^- \*\*Câu\s+(\d+)\s+—\s+Đáp án đúng:\s+`([a-dA-D])`:\*\*\s*(.+)$/);
    if (m) {
      ansMap.set(Number(m[1]), m[2].toLowerCase());
      expMap.set(Number(m[1]), m[3].trim());
    }
  }

  const chunks = body.split(/^### Câu\s+(\d+)\s*(.*)$/m);
  const qs = [];
  for (let i = 1; i < chunks.length; i += 3) {
    const num = Number(chunks[i]);
    const rawContent = chunks[i + 2]
      .replace(/\n## PHẦN[\s\S]*$/g, '')
      .replace(/\n---\s*$/g, '')
      .trim();

    const lines = rawContent.split(/\r?\n/);
    const promptLines = [];
    const choices = [];
    let inChoices = false;

    for (const ln of lines) {
      if (ln.trim() === '---') continue;
      const cm = ln.match(/^- ([a-d])\.\s+(.+)$/);
      if (cm) {
        inChoices = true;
        choices.push({ letter: cm[1], text: cm[2].trim() });
      } else if (inChoices && choices.length > 0 && ln.trim()) {
        choices[choices.length - 1].text += '\n' + ln.trim();
      } else if (!inChoices) {
        promptLines.push(ln);
      }
    }

    const prompt = promptLines
      .join('\n')
      .replace(/^\*\*Đề bài:\*\*\s*/i, '')
      .trim();

    qs.push({
      sourceNum: num,
      prompt,
      choices,
      answer: ansMap.get(num),
      explanation: expMap.get(num) ?? '',
    });
  }
  return qs;
}

function parse100(text) {
  const [body, ansSection] = text.split('## ĐÁP ÁN & GIẢI THÍCH CHI TIẾT 100 CÂU');
  if (!ansSection) throw new Error('Không tìm thấy phần đáp án trong file 100 câu');

  const ansMap = new Map();
  const expMap = new Map();
  let curExpNum = null;

  for (const line of ansSection.split(/\r?\n/)) {
    const m = line.match(/^- \*\*Câu\s+(\d+)\s+—\s+Đáp án\s+`([A-D])`:\*\*\s*(.+)$/);
    if (m) {
      curExpNum = Number(m[1]);
      ansMap.set(curExpNum, m[2].toLowerCase());
      expMap.set(curExpNum, m[3].trim());
    } else if (curExpNum !== null && /^\s{2,}(-|\d+\.|⇒)\s*/.test(line)) {
      expMap.set(curExpNum, expMap.get(curExpNum) + '\n' + line.trim());
    } else if (line.startsWith('####')) {
      curExpNum = null;
    }
  }

  const chunks = body.split(/^### Câu\s+(\d+)\s*(.*)$/m);
  const qs = [];
  for (let i = 1; i < chunks.length; i += 3) {
    const num = Number(chunks[i]);
    const rawContent = chunks[i + 2]
      .replace(/\n## PHẦN[\s\S]*$/g, '')
      .replace(/\n---\s*$/g, '')
      .trim();

    const lines = rawContent.split(/\r?\n/);
    const promptLines = [];
    const choices = [];
    let inChoices = false;

    for (const ln of lines) {
      if (ln.trim() === '---') continue;
      const cm = ln.match(/^- \*\*([A-D])\.\*\*\s+(.+)$/);
      if (cm) {
        inChoices = true;
        choices.push({ letter: cm[1].toLowerCase(), text: cm[2].trim() });
      } else if (inChoices && choices.length > 0 && ln.trim()) {
        choices[choices.length - 1].text += '\n' + ln.trim();
      } else if (!inChoices) {
        promptLines.push(ln);
      }
    }

    const prompt = promptLines.join('\n').trim();
    qs.push({
      sourceNum: num,
      prompt,
      choices,
      answer: ansMap.get(num),
      explanation: expMap.get(num) ?? '',
    });
  }
  return qs;
}

function toExamQuestion(prefix, idx, raw) {
  if (raw.choices.length !== 4) {
    throw new Error(`${prefix} Q${raw.sourceNum}: expected 4 choices, got ${raw.choices.length}`);
  }
  if (!raw.answer || !['a', 'b', 'c', 'd'].includes(raw.answer)) {
    throw new Error(`${prefix} Q${raw.sourceNum}: missing/invalid answer "${raw.answer}"`);
  }
  const qId = `${prefix}-q${idx + 1}`;
  return {
    id: qId,
    type: 'single',
    prompt: raw.prompt,
    points: 1,
    choices: raw.choices.map((c) => ({
      id: `${qId}-${c.letter}`,
      text: c.text,
      isCorrect: c.letter === raw.answer,
    })),
    explanation: raw.explanation,
  };
}

function buildExamObject({ id, title, description, durationMinutes, questions }) {
  const now = '2026-12-14T01:30:00.000Z';
  return {
    id,
    title,
    subject: 'Cơ sở dữ liệu (UET)',
    description,
    createdAt: now,
    updatedAt: now,
    settings: {
      durationMinutes,
      questionsPerPage: 1,
      gradeScale: 10,
      passScore: 5,
      shuffleQuestions: false,
      shuffleChoices: false,
      showResultImmediately: true,
      allowReviewAfterSubmit: true,
      uiLanguage: 'moodle_bilingual',
      seb: {
        mode: 'kiosk',
        blockCopyPaste: true,
        blockContextMenu: true,
        detectWindowBlur: true,
        requireQuitPassword: false,
        quitPassword: '1234',
      },
    },
    questions,
  };
}

const raw50 = parse50(fs.readFileSync(file50Path, 'utf-8'));
const raw100 = parse100(fs.readFileSync(file100Path, 'utf-8'));

console.log(`Loaded raw50=${raw50.length}, raw100=${raw100.length}`);
if (raw50.length !== 50 || raw100.length !== 100) {
  throw new Error(`Unexpected question counts: raw50=${raw50.length}, raw100=${raw100.length}`);
}

// Stratified non-overlapping split of the 100-question bank into:
// - Exam 45: 45 questions balanced across all 9 topics
// - Exam 40: 40 questions balanced across all 9 topics (completely disjoint from Exam 45!)
const topicRanges = [
  { name: 'P1', start: 1, end: 10, take45: 5, take40: 4 },
  { name: 'P2', start: 11, end: 22, take45: 5, take40: 5 },
  { name: 'P3', start: 23, end: 36, take45: 6, take40: 6 },
  { name: 'P4', start: 37, end: 52, take45: 7, take40: 6 },
  { name: 'P5', start: 53, end: 64, take45: 5, take40: 5 },
  { name: 'P6', start: 65, end: 74, take45: 5, take40: 4 },
  { name: 'P7', start: 75, end: 81, take45: 3, take40: 3 },
  { name: 'P8', start: 82, end: 90, take45: 4, take40: 3 },
  { name: 'P9', start: 91, end: 100, take45: 5, take40: 4 },
];

const picked45 = [];
const picked40 = [];

for (const range of topicRanges) {
  const bucket = raw100.filter((q) => q.sourceNum >= range.start && q.sourceNum <= range.end);
  // Alternate items so both Exam 45 and Exam 40 get a smooth spread of Easy -> Hard within every topic
  const evens = bucket.filter((_, i) => i % 2 === 0);
  const odds = bucket.filter((_, i) => i % 2 === 1);

  const selected45 = evens.slice(0, range.take45);
  let remaining = [...evens.slice(range.take45), ...odds];
  if (selected45.length < range.take45) {
    const need = range.take45 - selected45.length;
    selected45.push(...remaining.slice(0, need));
    remaining = remaining.slice(need);
  }

  const selected40 = remaining.slice(0, range.take40);
  if (selected45.length !== range.take45 || selected40.length !== range.take40) {
    throw new Error(`Topic ${range.name} split mismatch`);
  }

  selected45.sort((a, b) => a.sourceNum - b.sourceNum);
  selected40.sort((a, b) => a.sourceNum - b.sourceNum);
  picked45.push(...selected45);
  picked40.push(...selected40);
}

const exam40 = buildExamObject({
  id: 'csdl-uet-de-40-cau',
  title: 'Cơ sở dữ liệu — Đề 40 câu (Luyện tốc độ & Chống bẫy)',
  description:
    'Trích xuất từ bộ ngân hàng ôn thi cuối kỳ CSDL UET (40 câu phân bổ đều 9 chuyên đề: Mô hình quan hệ, ER/EER, Đại số quan hệ, SQL/UPSERT, FD/Bao đóng, Khóa/Siêu khóa, Phủ tối thiểu, Chuẩn hóa & Chase — không trùng với Đề 45 và Đề 50 câu).',
  durationMinutes: 40,
  questions: picked40.map((q, i) => toExamQuestion('csdl40', i, q)),
});

const exam45 = buildExamObject({
  id: 'csdl-uet-de-45-cau',
  title: 'Cơ sở dữ liệu — Đề 45 câu (Tổng ôn 9 chuyên đề)',
  description:
    'Trích xuất từ bộ ngân hàng tổng ôn cuối kỳ CSDL UET (45 câu phủ đủ 9 chuyên đề từ Cơ bản đến 10/10, có giải thích chi tiết từng câu — không trùng với Đề 40 và Đề 50 câu).',
  durationMinutes: 45,
  questions: picked45.map((q, i) => toExamQuestion('csdl45', i, q)),
});

const exam50 = buildExamObject({
  id: 'csdl-uet-de-50-cau',
  title: 'Cơ sở dữ liệu — Đề 50 câu (Chuẩn Form OTS)',
  description:
    'Trọn bộ 50 câu chuẩn form OTS từ Dễ đến Vận dụng cao (12 câu Dễ · 14 Trung bình · 14 Khá · 10 Vận dụng cao) kiểm chứng toán học & SQLite 100%, kèm lời giải chống bẫy.',
  durationMinutes: 50,
  questions: raw50.map((q, i) => toExamQuestion('csdl50', i, q)),
});

const exams = [exam40, exam45, exam50];

// Sanity check: answer distribution & zero duplicate prompts across all 3 exams
const promptSet = new Set();
for (const ex of exams) {
  const dist = { a: 0, b: 0, c: 0, d: 0 };
  for (const q of ex.questions) {
    const key = q.prompt.toLowerCase().replace(/\s+/g, ' ');
    if (promptSet.has(key)) {
      console.warn(`Warning: duplicate prompt detected in ${ex.id}: ${q.id}`);
    }
    promptSet.add(key);
    const correctIdx = q.choices.findIndex((c) => c.isCorrect);
    if (correctIdx < 0) throw new Error(`No correct choice in ${q.id}`);
    dist[['a', 'b', 'c', 'd'][correctIdx]]++;
  }
  console.log(`${ex.id}: ${ex.questions.length} questions, answer dist=`, dist);
}

// 1. Save into src/data/csdlExams.json (bundled into app seeds)
const dataDir = path.join(rootDir, 'src', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const outJsonPath = path.join(dataDir, 'csdlExams.json');
fs.writeFileSync(outJsonPath, JSON.stringify(exams, null, 2), 'utf-8');
console.log(`Saved bundled exams -> ${outJsonPath}`);

// 2. Also write directly into live user AppData storage so desktop app sees them immediately
const appData = process.env.APPDATA;
if (appData) {
  const liveExamsDir = path.join(appData, 'seb-exam-studio', 'seb-exam-studio-data', 'exams');
  fs.mkdirSync(liveExamsDir, { recursive: true });
  for (const ex of exams) {
    const target = path.join(liveExamsDir, `${ex.id}.json`);
    fs.writeFileSync(target, JSON.stringify(ex, null, 2), 'utf-8');
    console.log(`Synced live exam -> ${target}`);
  }
}
