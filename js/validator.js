// Logic kiểm tra định dạng email và phân tích từng thành phần

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;

const COMMON_DOMAIN_TYPOS = {
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmail.con": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
};

export function validateEmail(rawEmail) {
  const value = (rawEmail || "").trim();

  if (!value) {
    return {
      isValid: false,
      status: "neutral",
      message: "Hãy nhập một địa chỉ email để bắt đầu kiểm tra.",
      normalizedEmail: "",
      rules: {
        hasAt: false,
        hasLocal: false,
        hasDomain: false,
        validTld: false,
      },
    };
  }

  const atParts = value.split("@");
  const hasAt = atParts.length === 2;
  const localPart = hasAt ? atParts[0] : "";
  const domainPart = hasAt ? atParts[1] : "";

  const hasLocal =
    hasAt &&
    localPart.length > 0 &&
    localPart.length <= 64 &&
    !localPart.startsWith(".") &&
    !localPart.endsWith(".") &&
    !localPart.includes("..");

  const domainLabels = domainPart.split(".");
  const hasDomain =
    hasAt &&
    domainPart.length > 0 &&
    domainPart.includes(".") &&
    !domainPart.startsWith(".") &&
    !domainPart.endsWith(".") &&
    !domainPart.includes("..") &&
    domainLabels.every((label) => label.length > 0 && !label.startsWith("-") && !label.endsWith("-"));

  const tld = domainLabels.length >= 2 ? domainLabels[domainLabels.length - 1] : "";
  const validTld = /^[a-zA-Z]{2,}$/.test(tld);

  const rules = { hasAt, hasLocal, hasDomain, validTld };

  if (!hasAt) {
    return {
      isValid: false,
      status: "invalid",
      message: "Thiếu ký tự '@' hoặc có nhiều hơn một ký tự '@'.",
      normalizedEmail: value,
      rules,
    };
  }

  if (!hasLocal) {
    return {
      isValid: false,
      status: "invalid",
      message: "Phần tên trước '@' không hợp lệ (không được trống hoặc bắt đầu/kết thúc bằng dấu '.').",
      normalizedEmail: value,
      rules,
    };
  }

  if (!hasDomain || !validTld) {
    return {
      isValid: false,
      status: "invalid",
      message: "Tên miền sau '@' chưa đúng định dạng (ví dụ: gmail.com, domain.vn).",
      normalizedEmail: value,
      rules,
    };
  }

  if (!EMAIL_REGEX.test(value) || /\s/.test(value)) {
    return {
      isValid: false,
      status: "invalid",
      message: "Email chứa ký tự không hợp lệ hoặc khoảng trắng.",
      normalizedEmail: value,
      rules,
    };
  }

  const lowerDomain = domainPart.toLowerCase();
  if (COMMON_DOMAIN_TYPOS[lowerDomain]) {
    const suggested = `${localPart}@${COMMON_DOMAIN_TYPOS[lowerDomain]}`;
    return {
      isValid: true,
      status: "warning",
      message: `Định dạng hợp lệ, nhưng có thể bạn định gõ "${suggested}"?`,
      normalizedEmail: value,
      rules,
    };
  }

  return {
    isValid: true,
    status: "valid",
    message: "Địa chỉ email hợp lệ!",
    normalizedEmail: value,
    rules,
  };
}
