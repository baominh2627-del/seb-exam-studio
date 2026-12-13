import { DEFAULT_EXAM_SETTINGS, type Exam, type Question } from '../types/exam';
import csdlBundledExams from '../data/csdlExams.json';

function makeSingleQuestion(
  num: number,
  prompt: string,
  options: [string, string, string, string],
  correctIdx: 0 | 1 | 2 | 3,
  explanation: string
): Question {
  const ids = ['a', 'b', 'c', 'd'];
  return {
    id: `seed-csdl-q${num}`,
    type: 'single',
    prompt,
    points: 1,
    choices: options.map((text, idx) => ({
      id: `q${num}-${ids[idx]}`,
      text,
      isCorrect: idx === correctIdx,
    })),
    explanation,
  };
}

export function createSeedDatabaseExam(): Exam {
  const now = '2026-12-13T12:00:00.000Z';
  const questions: Question[] = [
    makeSingleQuestion(
      1,
      'Cho R(A, B, C, D) đã đạt 1NF và F = {AB → C; C → B; AB → D}. Dạng chuẩn cao nhất của R là gì?',
      ['2NF', '3NF', '1NF', 'BCNF'],
      1,
      'Khóa ứng viên của R là AB và AC (vì AB⁺ = ABCD và AC⁺ = ABCD). Thuộc tính khóa là {A, B, C}, không khóa là {D}. Không có phụ thuộc bộ phận vào D nên đạt 2NF. Phụ thuộc C → B có C không là siêu khóa nhưng B là thuộc tính khóa nên thỏa 3NF và vi phạm BCNF.'
    ),
    makeSingleQuestion(
      2,
      'Cho lược đồ quan hệ R(A, B, C, D, E) và tập phụ thuộc hàm F = {A → BC; CD → E; B → D; E → A}. Bao đóng của tập thuộc tính {B, C} là gì?',
      ['{B, C, D}', '{A, B, C, D, E}', '{B, C, D, E}', '{A, B, C}'],
      1,
      'Từ {B, C}: do B → D nên có {B, C, D}; do CD → E nên có {B, C, D, E}; do E → A nên có {A, B, C, D, E}. Vậy {B, C} cũng là một khóa ứng viên.'
    ),
    makeSingleQuestion(
      3,
      'Một lược đồ quan hệ R ở dạng chuẩn BCNF (Boyce-Codd) khi và chỉ khi đạt 1NF và mọi phụ thuộc hàm không tầm thường X → Y trong F⁺ đều thỏa mãn điều kiện nào?',
      [
        'Y là thuộc tính khóa',
        'X là một siêu khóa của R',
        'X không chứa thuộc tính không khóa',
        'Y phụ thuộc đầy đủ vào khóa chính',
      ],
      1,
      'Định nghĩa BCNF: Với mọi phụ thuộc hàm không tầm thường X → Y (Y không thuộc X), X bắt buộc phải là một siêu khóa của R.'
    ),
    makeSingleQuestion(
      4,
      'Trong đại số quan hệ, phép toán nào dùng để trích xuất một tập con các cột (thuộc tính) từ một quan hệ và tự động loại bỏ các bộ trùng lặp?',
      ['Phép chọn (σ)', 'Phép chiếu (π)', 'Phép kết tự nhiên (⋈)', 'Phép chia (÷)'],
      1,
      'Phép chiếu π (Projection) lấy danh sách các cột chỉ định từ quan hệ và loại bỏ các dòng trùng nhau theo lý thuyết tập hợp.'
    ),
    makeSingleQuestion(
      5,
      'Trong SQL chuẩn, mệnh đề nào được sử dụng để lọc các nhóm dữ liệu sau khi đã gom nhóm bằng GROUP BY?',
      ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
      1,
      'WHERE lọc từng dòng trước khi gom nhóm; HAVING lọc các nhóm sau khi thực hiện GROUP BY (thường đi kèm hàm tổng hợp COUNT, SUM, AVG...).'
    ),
    makeSingleQuestion(
      6,
      'Tính chất nào trong bộ quy tắc ACID của giao dịch (Transaction) đảm bảo rằng một giao dịch hoặc được thực hiện trọn vẹn tất cả các thao tác, hoặc không có thao tác nào được ghi nhận?',
      ['Consistency (Tính nhất quán)', 'Isolation (Tính cô lập)', 'Atomicity (Tính nguyên tử)', 'Durability (Tính bền vững)'],
      2,
      'Atomicity (Tính nguyên tử - "All or Nothing") đảm bảo nếu có bất kỳ lỗi nào xảy ra giữa chừng, toàn bộ thay đổi của giao dịch sẽ được rollback.'
    ),
    makeSingleQuestion(
      7,
      'Cho hai quan hệ R(A, B) có 5 bộ và S(C, D) có 4 bộ. Phép tích Đề-các R × S sẽ tạo ra quan hệ có bao nhiêu thuộc tính và bao nhiêu bộ?',
      ['4 thuộc tính và 9 bộ', '2 thuộc tính và 20 bộ', '4 thuộc tính và 20 bộ', '4 thuộc tính và 5 bộ'],
      2,
      'Tích Đề-các R × S có bậc bằng tổng số thuộc tính (2 + 2 = 4) và lực lượng bằng tích số bộ (5 × 4 = 20).'
    ),
    makeSingleQuestion(
      8,
      'Ràng buộc toàn vẹn tham chiếu (Referential Integrity) phát biểu điều gì đối với giá trị của khóa ngoại (Foreign Key)?',
      [
        'Khóa ngoại không bao giờ được phép nhận giá trị NULL',
        'Giá trị khóa ngoại phải là duy nhất trong bảng chứa nó',
        'Giá trị khóa ngoại phải khớp với một giá trị khóa chính ở bảng được tham chiếu hoặc bằng NULL',
        'Khóa ngoại bắt buộc phải có cùng tên cột với khóa chính',
      ],
      2,
      'Theo ràng buộc toàn vẹn tham chiếu, giá trị FK hoặc phải tồn tại trong tập giá trị PK của quan hệ cha, hoặc là NULL (nếu cột FK cho phép NULL).'
    ),
    makeSingleQuestion(
      9,
      'Hệ tiên đề Armstrong cơ bản cho phụ thuộc hàm bao gồm 3 quy tắc gốc nào?',
      [
        'Phản xạ, Tăng trưởng, Bắc cầu',
        'Phản xạ, Hợp, Phân rã',
        'Tăng trưởng, Giả bắc cầu, Phân rã',
        'Giao hoán, Kết hợp, Bắc cầu',
      ],
      0,
      'Ba tiên đề Armstrong cơ bản là: Phản xạ (Reflexivity), Tăng trưởng/Bổ sung (Augmentation) và Bắc cầu (Transitivity). Các quy tắc Hợp, Phân rã, Giả bắc cầu là hệ quả suy diễn.'
    ),
    makeSingleQuestion(
      10,
      'Lược đồ R(A, B, C) với F = {A → B; B → C} vi phạm dạng chuẩn 3NF vì lý do nào?',
      [
        'Có thuộc tính đa trị chưa đạt 1NF',
        'Có phụ thuộc hàm bộ phận vào khóa chính',
        'Có phụ thuộc hàm bắc cầu từ khóa A sang thuộc tính không khóa C qua B',
        'Lược đồ không có khóa chính',
      ],
      2,
      'Khóa duy nhất là A. Thuộc tính không khóa C phụ thuộc bắc cầu vào A thông qua thuộc tính không khóa B (A → B và B → C, trong khi B không là siêu khóa và C không là thuộc tính khóa).'
    ),
    makeSingleQuestion(
      11,
      'Phép phân rã lược đồ R(A, B, C) thành R1(A, B) và R2(B, C) là kết nối không mất mát thông tin (Lossless-join) khi nào?',
      [
        'Khi A → C thuộc F⁺',
        'Khi B → A thuộc F⁺ hoặc B → C thuộc F⁺',
        'Khi R1 và R2 không có thuộc tính chung',
        'Khi AB → C thuộc F⁺',
      ],
      1,
      'Định lý phân rã không mất mát cho 2 lược đồ: (R1 ∩ R2) → R1 hoặc (R1 ∩ R2) → R2 phải thuộc F⁺. Ở đây R1 ∩ R2 = {B}, nên cần B → A hoặc B → C.'
    ),
    makeSingleQuestion(
      12,
      'Trong SQL, sự khác biệt chính giữa lệnh DELETE FROM SinhVien; và TRUNCATE TABLE SinhVien; là gì?',
      [
        'DELETE xóa luôn cả cấu trúc bảng còn TRUNCATE chỉ xóa dữ liệu',
        'TRUNCATE cho phép dùng mệnh đề WHERE còn DELETE thì không',
        'DELETE xóa từng dòng và có thể lọc bằng WHERE, còn TRUNCATE giải phóng nhanh toàn bộ dữ liệu bảng mà không dùng WHERE',
        'Hai câu lệnh hoàn toàn giống hệt nhau về mọi mặt',
      ],
      2,
      'DELETE là lệnh DML hỗ trợ mệnh đề WHERE và ghi log từng bản ghi; TRUNCATE là lệnh DDL giải phóng nhanh các trang dữ liệu của bảng và không hỗ trợ WHERE.'
    ),
    makeSingleQuestion(
      13,
      'Trong mô hình Thực thể - Mối kết hợp (ER), một thực thể yếu (Weak Entity) có đặc điểm nào sau đây?',
      [
        'Không có bất kỳ thuộc tính nào',
        'Không có đủ thuộc tính để tự tạo khóa chính riêng mà phụ thuộc định danh vào thực thể chủ',
        'Chỉ tham gia vào các mối kết hợp nhiều - nhiều (N:M)',
        'Luôn được chuyển thành một cột duy nhất khi ánh xạ sang mô hình quan hệ',
      ],
      1,
      'Thực thể yếu chỉ có khóa bộ phận (partial key) và phải kết hợp với khóa chính của thực thể chủ thông qua mối kết hợp xác định (identifying relationship).'
    ),
    makeSingleQuestion(
      14,
      'Khi chuyển đổi mối kết hợp nhiều - nhiều (N:M) giữa hai tập thực thể SinhVien(MaSV, ...) và MonHoc(MaMH, ...) sang lược đồ quan hệ, ta cần làm gì?',
      [
        'Thêm cột MaMH vào bảng SinhVien',
        'Thêm cột MaSV vào bảng MonHoc',
        'Tạo một bảng trung gian mới có khóa chính gồm cặp (MaSV, MaMH) tham chiếu đến hai bảng',
        'Gộp hai bảng SinhVien và MonHoc thành một bảng duy nhất',
      ],
      2,
      'Mối kết hợp N:M luôn được ánh xạ thành một quan hệ mới chứa khóa ngoại tham chiếu tới khóa chính của hai thực thể tham gia.'
    ),
    makeSingleQuestion(
      15,
      'Câu lệnh SQL nào trả về danh sách các sinh viên chưa đăng ký bất kỳ môn học nào (giả sử bảng DangKy có cột MaSV không chứa NULL)?',
      [
        'SELECT * FROM SinhVien WHERE MaSV IN (SELECT MaSV FROM DangKy);',
        'SELECT * FROM SinhVien WHERE MaSV NOT IN (SELECT MaSV FROM DangKy);',
        'SELECT * FROM SinhVien INNER JOIN DangKy ON SinhVien.MaSV = DangKy.MaSV;',
        'SELECT * FROM SinhVien WHERE EXISTS (SELECT 1 FROM DangKy WHERE DangKy.MaSV = SinhVien.MaSV);',
      ],
      1,
      'NOT IN (khi cột con không có NULL) hoặc NOT EXISTS / LEFT JOIN ... WHERE DangKy.MaSV IS NULL sẽ lọc ra các sinh viên chưa xuất hiện trong bảng DangKy.'
    ),
    makeSingleQuestion(
      16,
      'Trong SQL, hàm COUNT(*) khác với COUNT(TenCot) ở điểm nào?',
      [
        'COUNT(*) chỉ đếm các dòng không trùng nhau',
        'COUNT(*) đếm tất cả các dòng kể cả NULL, trong khi COUNT(TenCot) bỏ qua các dòng có TenCot là NULL',
        'COUNT(TenCot) luôn lớn hơn hoặc bằng COUNT(*)',
        'COUNT(*) chỉ dùng được khi có GROUP BY',
      ],
      1,
      'COUNT(*) đếm tổng số bộ trong nhóm/bảng bất kể giá trị NULL; COUNT(TenCot) chỉ đếm những dòng mà cột TenCot có giá trị khác NULL.'
    ),
    makeSingleQuestion(
      17,
      'Cấu trúc dữ liệu nào được hầu hết các hệ quản trị CSDL quan hệ (MySQL InnoDB, PostgreSQL, SQL Server) sử dụng mặc định cho chỉ mục (Index) để tối ưu cả truy vấn điểm lẫn truy vấn khoảng (Range Query)?',
      ['Bảng băm tĩnh (Static Hash Table)', 'Cây B+ (B+ Tree)', 'Cây nhị phân tìm kiếm (BST)', 'Danh sách liên kết đơn'],
      1,
      'B+ Tree lưu toàn bộ con trỏ dữ liệu ở các nút lá được nối với nhau thành danh sách liên kết có thứ tự, giúp tìm kiếm O(log n) và quét khoảng cực nhanh.'
    ),
    makeSingleQuestion(
      18,
      'Hiện tượng "Đọc dữ liệu bẩn" (Dirty Read) xảy ra khi nào trong xử lý đồng thời các giao dịch?',
      [
        'Giao dịch T1 đọc dữ liệu vừa được T2 sửa đổi nhưng T2 chưa COMMIT (và sau đó T2 có thể ROLLBACK)',
        'Giao dịch T1 đọc cùng một dòng hai lần và nhận hai giá trị khác nhau do T2 đã COMMIT ở giữa',
        'Giao dịch T1 thực hiện lại câu truy vấn khoảng và thấy xuất hiện thêm dòng mới',
        'Hai giao dịch chờ khóa của nhau dẫn đến treo vĩnh viễn',
      ],
      0,
      'Dirty Read là việc đọc dữ liệu chưa được xác nhận (uncommitted data) từ giao dịch khác. Mức cô lập READ COMMITTED trở lên sẽ ngăn chặn hiện tượng này.'
    ),
    makeSingleQuestion(
      19,
      'Cho quan hệ NhanVien(MaNV, Luong). Kết quả của biểu thức điều kiện WHERE Luong = NULL trong SQL chuẩn là gì?',
      ['TRUE cho các dòng có lương rỗng', 'FALSE', 'UNKNOWN (không có dòng nào thỏa mãn)', 'Lỗi cú pháp không thể chạy'],
      2,
      'Trong logic 3 giá trị của SQL, mọi phép so sánh bằng (=, <>) với NULL đều trả về UNKNOWN. Để kiểm tra NULL phải dùng IS NULL hoặc IS NOT NULL.'
    ),
    makeSingleQuestion(
      20,
      'Phép kết nối LEFT OUTER JOIN giữa bảng A (bên trái) và bảng B (bên phải) sẽ trả về kết quả như thế nào?',
      [
        'Chỉ các dòng khớp điều kiện kết nối ở cả A và B',
        'Tất cả các dòng của bảng A; nếu không có dòng khớp ở B thì các cột của B nhận giá trị NULL',
        'Tất cả các dòng của bảng B; nếu không có dòng khớp ở A thì các cột của A nhận giá trị NULL',
        'Chỉ các dòng của A không xuất hiện trong B',
      ],
      1,
      'LEFT OUTER JOIN giữ lại toàn bộ các bộ từ quan hệ bên trái (A) và điền NULL cho các thuộc tính bên phải (B) khi không tìm thấy bộ khớp.'
    ),
    makeSingleQuestion(
      21,
      'Cho lược đồ R(A, B, C, D) với F = {A → B; C → D}. Khóa chính (khóa ứng viên duy nhất) của R là gì và R đạt dạng chuẩn cao nhất nào?',
      ['Khóa là AC; đạt 1NF', 'Khóa là AC; đạt 2NF', 'Khóa là AB; đạt 3NF', 'Khóa là ABCD; đạt BCNF'],
      0,
      'A và C không xuất hiện ở vế phải nên mọi khóa phải chứa AC; mà AC⁺ = ABCD nên AC là khóa duy nhất. Do A → B và C → D là các phụ thuộc bộ phận của thuộc tính không khóa vào một phần của khóa AC nên R vi phạm 2NF (chỉ đạt 1NF).'
    ),
    makeSingleQuestion(
      22,
      'Phép chia trong đại số quan hệ R(A, B) ÷ S(B) thường được dùng để giải quyết dạng câu hỏi truy vấn nào?',
      [
        'Tìm các giá trị A liên kết với ít nhất một giá trị B trong S',
        'Tìm các giá trị A liên kết với TẤT CẢ các giá trị B có trong S',
        'Tìm các giá trị A không liên kết với bất kỳ giá trị B nào trong S',
        'Đếm tổng số bộ của R chia cho số bộ của S',
      ],
      1,
      'Phép chia R ÷ S tương ứng với lượng từ với mọi (∀), ví dụ: "Tìm sinh viên đã học TẤT CẢ các môn của khoa CNTT".'
    ),
    makeSingleQuestion(
      23,
      'Khung nhìn (VIEW) tiêu chuẩn (không phải Materialized View) trong SQL có bản chất là gì?',
      [
        'Một bảng vật lý độc lập sao chép toàn bộ dữ liệu tại thời điểm tạo',
        'Một bảng ảo được định nghĩa bởi một câu truy vấn SELECT lưu trong từ điển dữ liệu',
        'Một chỉ mục tăng tốc độ ghi dữ liệu',
        'Một thủ tục lưu trữ (Stored Procedure) có tham số đầu vào',
      ],
      1,
      'VIEW tiêu chuẩn không lưu trữ dữ liệu vật lý riêng mà chỉ lưu định nghĩa câu lệnh SELECT; khi truy vấn VIEW, hệ quản trị sẽ thực thi truy vấn trên các bảng cơ sở.'
    ),
    makeSingleQuestion(
      24,
      'Một phủ tối thiểu (Minimal Cover / Canonical Cover) Fc của tập phụ thuộc hàm F KHÔNG yêu cầu điều kiện nào sau đây?',
      [
        'Vế phải của mọi phụ thuộc hàm trong Fc chỉ gồm đúng 1 thuộc tính đơn',
        'Không có phụ thuộc hàm dư thừa nào trong Fc',
        'Không có thuộc tính dư thừa ở vế trái của bất kỳ phụ thuộc hàm nào trong Fc',
        'Vế trái của mọi phụ thuộc hàm trong Fc bắt buộc chỉ có 1 thuộc tính đơn',
      ],
      3,
      'Phủ tối thiểu chỉ yêu cầu vế phải là 1 thuộc tính, không có thuộc tính dư ở vế trái và không có PTH dư thừa. Vế trái vẫn có thể gồm nhiều thuộc tính (ví dụ AB → C).'
    ),
    makeSingleQuestion(
      25,
      'Mức cô lập giao dịch (Isolation Level) cao nhất trong chuẩn SQL nhằm loại bỏ cả Dirty Read, Non-repeatable Read và Phantom Read là mức nào?',
      ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
      3,
      'SERIALIZABLE là mức cô lập nghiêm ngặt nhất, đảm bảo kết quả thực thi đồng thời tương đương với một lịch biểu thực thi tuần tự.'
    ),
    makeSingleQuestion(
      26,
      'Tình huống Deadlock (Khóa chết) giữa hai giao dịch T1 và T2 xảy ra khi nào?',
      [
        'T1 giữ khóa trên X và chờ khóa trên Y, đồng thời T2 giữ khóa trên Y và chờ khóa trên X',
        'T1 và T2 cùng đọc một trang dữ liệu bằng Shared Lock (khóa chia sẻ)',
        'T1 chạy quá lâu khiến bộ nhớ đệm bị đầy',
        'T2 đọc dữ liệu sau khi T1 đã COMMIT hoàn tất',
      ],
      0,
      'Deadlock xuất hiện khi đồ thị chờ đợi (Wait-for Graph) có chu trình: T1 chờ tài nguyên T2 đang giữ và T2 lại chờ tài nguyên T1 đang giữ.'
    ),
  ];

  return {
    id: 'seed-exam-csdl-26',
    title: 'Cơ sở dữ liệu',
    subject: 'Công nghệ thông tin',
    description:
      'Đề kiểm tra trắc nghiệm môn Cơ sở dữ liệu (26 câu - Chuẩn giao diện Safe Exam Browser + Moodle Quiz). Bao gồm: Phụ thuộc hàm, Dạng chuẩn 1NF/2NF/3NF/BCNF, Đại số quan hệ, SQL, Mô hình ER, Giao dịch ACID & Chỉ mục.',
    createdAt: now,
    updatedAt: now,
    settings: {
      ...DEFAULT_EXAM_SETTINGS,
      durationMinutes: 45,
      questionsPerPage: 1,
      gradeScale: 10,
      passScore: 5,
      uiLanguage: 'moodle_bilingual',
      seb: {
        ...DEFAULT_EXAM_SETTINGS.seb,
        mode: 'kiosk',
        quitPassword: '1234',
      },
    },
    questions,
  };
}

export function createSeedPhysicsExam(): Exam {
  const now = '2026-12-13T12:05:00.000Z';
  const questions: Question[] = [
    {
      id: 'seed-phys-q1',
      type: 'single',
      prompt:
        'Phương trình trạng thái của một lượng khí lý tưởng xác định (phương trình Clapeyron - Mendeleev) có dạng nào sau đây?',
      points: 1,
      choices: [
        { id: 'pq1-a', text: '$pV = nRT$', isCorrect: true },
        { id: 'pq1-b', text: '$\\frac{pT}{V} = nR$', isCorrect: false },
        { id: 'pq1-c', text: '$p = \\frac{nT}{RV}$', isCorrect: false },
        { id: 'pq1-d', text: '$pV^2 = nRT$', isCorrect: false },
      ],
      explanation:
        'Phương trình Clapeyron - Mendeleev cho $n$ mol khí lý tưởng là $pV = nRT$, với $R \\approx 8{,}31\\text{ J/(mol}\\cdot\\text{K)}$.',
    },
    {
      id: 'seed-phys-q2',
      type: 'single',
      prompt:
        'Một khối khí lý tưởng nhận nhiệt lượng $Q = 500\\text{ J}$ và thực hiện một công $A\' = 200\\text{ J}$ đẩy pít-tông đi lên. Độ biến thiên nội năng $\\Delta U$ của khối khí là bao nhiêu?',
      points: 1,
      choices: [
        { id: 'pq2-a', text: '$\\Delta U = 700\\text{ J}$', isCorrect: false },
        { id: 'pq2-b', text: '$\\Delta U = 300\\text{ J}$', isCorrect: true },
        { id: 'pq2-c', text: '$\\Delta U = -300\\text{ J}$', isCorrect: false },
        { id: 'pq2-d', text: '$\\Delta U = -700\\text{ J}$', isCorrect: false },
      ],
      explanation:
        'Theo nguyên lý I nhiệt động lực học: $\\Delta U = Q + A$. Khí nhận nhiệt nên $Q = +500\\text{ J}$, khí thực hiện công nên $A = -200\\text{ J} \\Rightarrow \\Delta U = 500 - 200 = 300\\text{ J}$.',
    },
    {
      id: 'seed-phys-q3',
      type: 'single',
      prompt:
        'Động năng tịnh tiến trung bình $\\overline{E_d}$ của phân tử khí lý tưởng phụ thuộc vào nhiệt độ tuyệt đối $T$ theo hệ thức nào?',
      points: 1,
      choices: [
        { id: 'pq3-a', text: '$\\overline{E_d} = \\frac{1}{2}kT$', isCorrect: false },
        { id: 'pq3-b', text: '$\\overline{E_d} = kT$', isCorrect: false },
        { id: 'pq3-c', text: '$\\overline{E_d} = \\frac{3}{2}kT$', isCorrect: true },
        { id: 'pq3-d', text: '$\\overline{E_d} = \\frac{5}{2}kT$', isCorrect: false },
      ],
      explanation:
        'Động năng tịnh tiến trung bình của phân tử khí lý tưởng tỉ lệ thuận với nhiệt độ tuyệt đối $T$: $\\overline{E_d} = \\frac{3}{2}kT$ với $k = 1{,}38 \\times 10^{-23}\\text{ J/K}$.',
    },
    {
      id: 'seed-phys-q4',
      type: 'multiple',
      prompt:
        'Chọn TẤT CẢ các phát biểu đúng về quá trình đẳng nhiệt của một lượng khí lý tưởng xác định:',
      points: 1,
      choices: [
        { id: 'pq4-a', text: 'Áp suất $p$ tỉ lệ nghịch với thể tích $V$ ($p_1V_1 = p_2V_2$)', isCorrect: true },
        { id: 'pq4-b', text: 'Nội năng của lượng khí lý tưởng không đổi ($\\Delta U = 0$)', isCorrect: true },
        { id: 'pq4-c', text: 'Đường đẳng nhiệt trong hệ tọa độ $(p, V)$ là một đường thẳng đi qua gốc tọa độ', isCorrect: false },
        { id: 'pq4-d', text: 'Đường đẳng nhiệt trong hệ tọa độ $(p, V)$ là một nhánh hypebol', isCorrect: true },
      ],
      explanation:
        'Trong quá trình đẳng nhiệt ($T = \\text{const}$): $pV = \\text{const}$ (định luật Boyle), đồ thị $(p, V)$ là đường hypebol, và vì nội năng khí lý tưởng chỉ phụ thuộc $T$ nên $\\Delta U = 0$.',
    },
    {
      id: 'seed-phys-q5',
      type: 'short_answer',
      prompt:
        'Ở nhiệt độ $27^\\circ\\text{C}$, nhiệt độ tương ứng theo thang Kelvin ($\\text{K}$) bằng bao nhiêu? (Chỉ điền số nguyên)',
      points: 1,
      choices: [],
      acceptedAnswers: ['300', '300K', '300 K'],
      explanation: 'Ta có $T(\\text{K}) = t(^\\circ\\text{C}) + 273 = 27 + 273 = 300\\text{ K}$.',
    },
  ];

  return {
    id: 'seed-exam-phys12-5',
    title: 'Vật Lý 12 - Khí lý tưởng & Nhiệt học (Mẫu KaTeX)',
    subject: 'Vật Lý 12',
    description:
      'Đề mẫu minh họa công thức Toán/Lý bằng KaTeX ($pV = nRT$, $\\Delta U = Q + A$) cùng nhiều dạng câu hỏi: 1 đáp án, nhiều đáp án và điền đáp án ngắn.',
    createdAt: now,
    updatedAt: now,
    settings: {
      ...DEFAULT_EXAM_SETTINGS,
      durationMinutes: 15,
      questionsPerPage: 1,
      gradeScale: 10,
      passScore: 5,
    },
    questions,
  };
}

export function createDefaultSeedExams(): Exam[] {
  const csdlSets = csdlBundledExams as Exam[];
  return [...csdlSets, createSeedDatabaseExam(), createSeedPhysicsExam()];
}
