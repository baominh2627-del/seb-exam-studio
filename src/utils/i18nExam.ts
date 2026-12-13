import type { ExamUiLanguage } from '../types/exam';

export interface ExamLabels {
  questionTitle: (num: number) => string;
  notYetAnswered: string;
  answerSaved: string;
  markedOutOf: (points: number) => string;
  markResult: (earned: number, max: number) => string;
  flagQuestion: string;
  removeFlag: string;
  clearChoice: string;
  nextPage: string;
  previousPage: string;
  timeLeft: string;
  hide: string;
  show: string;
  quizNavigation: string;
  finishAttempt: string;
  summaryTitle: string;
  colQuestion: string;
  colStatus: string;
  returnToAttempt: string;
  submitAllAndFinish: string;
  startedOn: string;
  stateLabel: string;
  stateFinished: string;
  completedOn: string;
  timeTaken: string;
  marksLabel: string;
  gradeLabel: string;
  finishReview: string;
  correctLabel: string;
  incorrectLabel: string;
  partialLabel: string;
  unansweredLabel: string;
  selectOne: string;
  selectMultiple: string;
  shortAnswerPlaceholder: string;
}

const MOODLE_BILINGUAL: ExamLabels = {
  questionTitle: (num) => `Question ${num}`,
  notYetAnswered: 'Not yet answered',
  answerSaved: 'Answer saved',
  markedOutOf: (pts) => `Marked out of ${pts.toFixed(2)}`,
  markResult: (earned, max) => `Mark ${earned.toFixed(2)} out of ${max.toFixed(2)}`,
  flagQuestion: 'Flag question',
  removeFlag: 'Remove flag',
  clearChoice: 'Clear my choice',
  nextPage: 'Next page',
  previousPage: 'Previous page',
  timeLeft: 'Time left',
  hide: 'Hide',
  show: 'Show',
  quizNavigation: 'Quiz navigation',
  finishAttempt: 'Finish attempt...',
  summaryTitle: 'Summary of attempt',
  colQuestion: 'Question',
  colStatus: 'Status',
  returnToAttempt: 'Return to attempt',
  submitAllAndFinish: 'Submit all and finish',
  startedOn: 'Started on',
  stateLabel: 'State',
  stateFinished: 'Finished',
  completedOn: 'Completed on',
  timeTaken: 'Time taken',
  marksLabel: 'Marks',
  gradeLabel: 'Grade',
  finishReview: 'Finish review',
  correctLabel: 'Correct',
  incorrectLabel: 'Incorrect',
  partialLabel: 'Partially correct',
  unansweredLabel: 'Not answered',
  selectOne: 'Select one:',
  selectMultiple: 'Select one or more:',
  shortAnswerPlaceholder: 'Nhập câu trả lời của bạn...',
};

const VIETNAMESE: ExamLabels = {
  questionTitle: (num) => `Câu ${num}`,
  notYetAnswered: 'Chưa trả lời',
  answerSaved: 'Đã lưu đáp án',
  markedOutOf: (pts) => `Điểm tối đa: ${pts.toFixed(2)}`,
  markResult: (earned, max) => `Đạt ${earned.toFixed(2)} / ${max.toFixed(2)}`,
  flagQuestion: 'Đặt cờ',
  removeFlag: 'Bỏ cờ',
  clearChoice: 'Xóa lựa chọn',
  nextPage: 'Trang tiếp',
  previousPage: 'Trang trước',
  timeLeft: 'Thời gian còn lại',
  hide: 'Ẩn',
  show: 'Hiện',
  quizNavigation: 'Bảng câu hỏi',
  finishAttempt: 'Hoàn thành bài làm...',
  summaryTitle: 'Tổng kết bài làm',
  colQuestion: 'Câu hỏi',
  colStatus: 'Trạng thái',
  returnToAttempt: 'Quay lại làm bài',
  submitAllAndFinish: 'Nộp bài và kết thúc',
  startedOn: 'Bắt đầu lúc',
  stateLabel: 'Trạng thái',
  stateFinished: 'Đã hoàn thành',
  completedOn: 'Nộp bài lúc',
  timeTaken: 'Thời gian thực hiện',
  marksLabel: 'Điểm câu hỏi',
  gradeLabel: 'Điểm tổng kết',
  finishReview: 'Kết thúc xem lại',
  correctLabel: 'Chính xác',
  incorrectLabel: 'Chưa đúng',
  partialLabel: 'Đúng một phần',
  unansweredLabel: 'Chưa trả lời',
  selectOne: 'Chọn một đáp án:',
  selectMultiple: 'Chọn một hoặc nhiều đáp án:',
  shortAnswerPlaceholder: 'Nhập câu trả lời của bạn...',
};

export function getExamLabels(lang: ExamUiLanguage): ExamLabels {
  return lang === 'vietnamese' ? VIETNAMESE : MOODLE_BILINGUAL;
}
