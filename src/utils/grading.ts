import type { Exam, Question } from '../types/exam';
import type { Attempt, AttemptAnswer, QuestionGrade } from '../types/attempt';

export function isQuestionAnswered(question: Question, answer?: AttemptAnswer): boolean {
  if (!answer) return false;
  if (question.type === 'short_answer') {
    return Boolean(answer.textAnswer && answer.textAnswer.trim().length > 0);
  }
  return Array.isArray(answer.selectedChoiceIds) && answer.selectedChoiceIds.length > 0;
}

function normalizeTextAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/(\d),(\d)/g, '$1.$2');
}

export function gradeQuestion(question: Question, answer?: AttemptAnswer): QuestionGrade {
  const maxPoints = Number(question.points) > 0 ? Number(question.points) : 1;

  if (!isQuestionAnswered(question, answer)) {
    return {
      questionId: question.id,
      earnedPoints: 0,
      maxPoints,
      status: 'unanswered',
    };
  }

  if (question.type === 'short_answer') {
    const userVal = normalizeTextAnswer(answer?.textAnswer ?? '');
    const accepted = (question.acceptedAnswers ?? []).map(normalizeTextAnswer).filter(Boolean);
    const matched = accepted.some((acc) => acc === userVal);
    return {
      questionId: question.id,
      earnedPoints: matched ? maxPoints : 0,
      maxPoints,
      status: matched ? 'correct' : 'incorrect',
    };
  }

  const selected = new Set(answer?.selectedChoiceIds ?? []);
  const correctIds = new Set(question.choices.filter((c) => c.isCorrect).map((c) => c.id));

  if (question.type === 'single' || question.type === 'true_false') {
    const isExact =
      selected.size === 1 &&
      correctIds.size >= 1 &&
      Array.from(selected).every((id) => correctIds.has(id));
    return {
      questionId: question.id,
      earnedPoints: isExact ? maxPoints : 0,
      maxPoints,
      status: isExact ? 'correct' : 'incorrect',
    };
  }

  // Multiple choice: Moodle-style partial credit with wrong-selection deduction
  if (correctIds.size === 0) {
    return {
      questionId: question.id,
      earnedPoints: 0,
      maxPoints,
      status: 'incorrect',
    };
  }

  let rightHits = 0;
  let wrongHits = 0;
  for (const id of selected) {
    if (correctIds.has(id)) rightHits++;
    else wrongHits++;
  }

  if (rightHits === correctIds.size && wrongHits === 0) {
    return {
      questionId: question.id,
      earnedPoints: maxPoints,
      maxPoints,
      status: 'correct',
    };
  }

  const fraction = Math.max(0, (rightHits - wrongHits) / correctIds.size);
  const earnedPoints = Math.round(fraction * maxPoints * 100) / 100;

  return {
    questionId: question.id,
    earnedPoints,
    maxPoints,
    status: earnedPoints > 0 ? 'partial' : 'incorrect',
  };
}

export function gradeAttempt(exam: Exam, attempt: Attempt): Attempt {
  const questionMap = new Map<string, Question>(exam.questions.map((q) => [q.id, q]));
  const questionGrades: Record<string, QuestionGrade> = {};

  let totalEarned = 0;
  let totalMax = 0;

  const orderedIds =
    attempt.questionOrder.length > 0
      ? attempt.questionOrder
      : exam.questions.map((q) => q.id);

  for (const qId of orderedIds) {
    const q = questionMap.get(qId);
    if (!q) continue;
    const grade = gradeQuestion(q, attempt.answers[qId]);
    questionGrades[qId] = grade;
    totalEarned += grade.earnedPoints;
    totalMax += grade.maxPoints;
  }

  totalEarned = Math.round(totalEarned * 100) / 100;
  totalMax = Math.round(totalMax * 100) / 100;

  const scale = exam.settings.gradeScale > 0 ? exam.settings.gradeScale : 10;
  const gradeScaled =
    totalMax > 0 ? Math.round((totalEarned / totalMax) * scale * 100) / 100 : 0;

  return {
    ...attempt,
    status: 'submitted',
    submittedAt: attempt.submittedAt ?? new Date().toISOString(),
    totalEarnedPoints: totalEarned,
    totalMaxPoints: totalMax,
    gradeScaled,
    questionGrades,
  };
}
