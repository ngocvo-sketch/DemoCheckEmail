// Dữ liệu mẫu để test nhanh các trường hợp đúng / sai / cảnh báo

export const SAMPLE_EMAILS = [
  { label: "Hợp lệ (.com)", value: "minh.tran@example.com" },
  { label: "Tên miền .vn", value: "hotro@doanhnghiep.vn" },
  { label: "Gõ nhầm domain", value: "user@gmial.com" },
  { label: "Thiếu @", value: "usergmail.com" },
  { label: "Thiếu đuôi miền", value: "user@domain" },
];
