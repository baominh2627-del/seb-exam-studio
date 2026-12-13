import { describe, expect, it } from 'vitest';
import { parseBulkExamText } from '../src/utils/bulkParser';
import { gradeAttempt, gradeQuestion } from '../src/utils/grading';
import { formatCountdown } from '../src/utils/format';
import { createDefaultSeedExams, createSeedDatabaseExam } from '../src/utils/seedExamData';
import type { Attempt } from '../src/types/attempt';
import type { Question } from '../src/types/exam';

describe('formatCountdown', () => {
  it('formats seconds identically to Moodle SEB timer (0:41:56)', () => {
    expect(formatCountdown(41 * 60 + 56)).toBe('0:41:56');
    expect(formatCountdown(0)).toBe('0:00:00');
    expect(formatCountdown(3661)).toBe('1:01:01');
  });
});

describe('createSeedDatabaseExam', () => {
  it('contains 26 questions and Question 1 matches the reference screenshot', () => {
    const exam = createSeedDatabaseExam();
    expect(exam.title).toBe('Cơ sở dữ liệu');
    expect(exam.questions).toHaveLength(26);

    const q1 = exam.questions[0];
    expect(q1.prompt).toContain('Cho R(A, B, C, D) đã đạt 1NF');
    expect(q1.prompt).toContain('AB → C; C → B; AB → D');
    expect(q1.choices.map((c) => c.text)).toEqual(['2NF', '3NF', '1NF', 'BCNF']);
    expect(q1.choices.find((c) => c.isCorrect)?.text).toBe('3NF');
  });

  it('bundles the 40, 45, and 50-question UET CSDL exams cleanly with zero overlaps', () => {
    const all = createDefaultSeedExams();
    const e40 = all.find((e) => e.id === 'csdl-uet-de-40-cau');
    const e45 = all.find((e) => e.id === 'csdl-uet-de-45-cau');
    const e50 = all.find((e) => e.id === 'csdl-uet-de-50-cau');

    expect(e40?.questions).toHaveLength(40);
    expect(e45?.questions).toHaveLength(45);
    expect(e50?.questions).toHaveLength(50);

    const seen = new Set<string>();
    for (const ex of [e40!, e45!, e50!]) {
      expect(ex.settings.seb.mode).toBe('kiosk');
      for (const q of ex.questions) {
        expect(q.choices).toHaveLength(4);
        expect(q.choices.filter((c) => c.isCorrect)).toHaveLength(1);
        expect(q.explanation?.length).toBeGreaterThan(10);
        const norm = q.prompt.toLowerCase().replace(/\s+/g, ' ');
        expect(seen.has(norm)).toBe(false);
        seen.add(norm);
      }
    }
    expect(seen.size).toBe(135);
  });
});

describe('parseBulkExamText', () => {
  it('parses asterisk marker, per-question Đáp án line, inline choices, and Giải thích', () => {
    const raw = `
Câu 1: Cho R(A, B, C, D) đã đạt 1NF và F = {AB → C; C → B; AB → D}. Dạng chuẩn cao nhất của R là gì?
a. 2NF
*b. 3NF
c. 1NF
d. BCNF
Giải thích: Khóa ứng viên là AB và AC.

Câu 2: Mệnh đề lọc nhóm sau GROUP BY là gì?
A. WHERE   B. HAVING   C. ORDER BY   D. DISTINCT
Đáp án: B

Câu 3: Chọn tất cả câu đúng về khóa chính:
*A. Không chứa NULL
*B. Xác định duy nhất mỗi bộ
C. Có thể trùng lặp
D. Không thể gồm nhiều cột
`;

    const res = parseBulkExamText(raw);
    expect(res.warnings).toHaveLength(0);
    expect(res.questions).toHaveLength(3);

    expect(res.questions[0].type).toBe('single');
    expect(res.questions[0].choices.filter((c) => c.isCorrect).map((c) => c.text)).toEqual(['3NF']);
    expect(res.questions[0].explanation).toContain('Khóa ứng viên');

    expect(res.questions[1].choices).toHaveLength(4);
    expect(res.questions[1].choices.filter((c) => c.isCorrect).map((c) => c.text)).toEqual(['HAVING']);

    expect(res.questions[2].type).toBe('multiple');
    expect(res.questions[2].choices.filter((c) => c.isCorrect)).toHaveLength(2);
  });

  it('parses footer answer key block (ĐÁP ÁN: 1B 2A)', () => {
    const raw = `
1. Thủ đô Việt Nam là gì?
A. TP.HCM
B. Hà Nội
C. Đà Nẵng
D. Huế

2. Nước sôi ở áp suất chuẩn tại nhiệt độ nào?
A. 100°C
B. 50°C
C. 0°C
D. 80°C

ĐÁP ÁN:
1B 2A
`;
    const res = parseBulkExamText(raw);
    expect(res.warnings).toHaveLength(0);
    expect(res.questions).toHaveLength(2);
    expect(res.questions[0].choices.find((c) => c.isCorrect)?.text).toBe('Hà Nội');
    expect(res.questions[1].choices.find((c) => c.isCorrect)?.text).toBe('100°C');
  });

  it('emits warning when a question has no correct answer marked', () => {
    const raw = `
Câu 1: Câu hỏi chưa chọn đáp án đúng
A. Một
B. Hai
`;
    const res = parseBulkExamText(raw);
    expect(res.questions).toHaveLength(1);
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0].questionIndex).toBe(1);
  });
});

describe('grading engine', () => {
  it('grades single, multiple (full & partial), and short_answer accurately', () => {
    const qMulti: Question = {
      id: 'qm',
      type: 'multiple',
      prompt: 'Multi',
      points: 2,
      choices: [
        { id: 'a', text: 'A', isCorrect: true },
        { id: 'b', text: 'B', isCorrect: true },
        { id: 'c', text: 'C', isCorrect: false },
      ],
    };

    // Partial: 1 of 2 correct, 0 wrong -> 1.00 / 2.00
    const partial = gradeQuestion(qMulti, {
      questionId: 'qm',
      selectedChoiceIds: ['a'],
      flagged: false,
      updatedAt: '',
    });
    expect(partial.status).toBe('partial');
    expect(partial.earnedPoints).toBe(1);

    // 1 correct + 1 wrong -> (1-1)/2 = 0
    const penalized = gradeQuestion(qMulti, {
      questionId: 'qm',
      selectedChoiceIds: ['a', 'c'],
      flagged: false,
      updatedAt: '',
    });
    expect(penalized.status).toBe('incorrect');
    expect(penalized.earnedPoints).toBe(0);

    // Short answer decimal & case normalization
    const qShort: Question = {
      id: 'qs',
      type: 'short_answer',
      prompt: 'Short',
      points: 1,
      choices: [],
      acceptedAnswers: ['8.31', '300K'],
    };
    expect(
      gradeQuestion(qShort, {
        questionId: 'qs',
        selectedChoiceIds: [],
        textAnswer: '  8,31 ',
        flagged: false,
        updatedAt: '',
      }).status
    ).toBe('correct');
  });

  it('grades a full attempt and scales grade out of 10', () => {
    const exam = createSeedDatabaseExam();
    const attempt: Attempt = {
      id: 'att-test',
      examId: exam.id,
      examTitleSnapshot: exam.title,
      studentName: 'Test Student',
      sebModeUsed: 'windowed',
      status: 'in_progress',
      startedAt: new Date().toISOString(),
      durationSeconds: 2700,
      remainingSeconds: 2000,
      questionOrder: exam.questions.map((q) => q.id),
      choiceOrders: {},
      answers: {
        // Answer first 13 questions correctly (50% -> 5.00/10)
        ...Object.fromEntries(
          exam.questions.slice(0, 13).map((q) => [
            q.id,
            {
              questionId: q.id,
              selectedChoiceIds: [q.choices.find((c) => c.isCorrect)!.id],
              flagged: false,
              updatedAt: new Date().toISOString(),
            },
          ])
        ),
      },
      currentPage: 1,
      violations: [],
    };

    const graded = gradeAttempt(exam, attempt);
    expect(graded.status).toBe('submitted');
    expect(graded.totalEarnedPoints).toBe(13);
    expect(graded.totalMaxPoints).toBe(26);
    expect(graded.gradeScaled).toBe(5);
  });
});
