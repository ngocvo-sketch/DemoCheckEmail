(function () {
  var form = document.getElementById("checkForm");
  var input = document.getElementById("emailInput");
  var btnClear = document.getElementById("btnClear");
  var btnClearHistory = document.getElementById("btnClearHistory");
  var resultBox = document.getElementById("resultBox");
  var historyBox = document.getElementById("historyBox");

  if (!form || form.dataset.bound === "true") {
    return;
  }
  form.dataset.bound = "true";

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function showResult(type, text) {
    resultBox.className = "result " + type;
    resultBox.textContent = text;
  }

  function addHistory(email, valid) {
    var li = document.createElement("li");
    var left = document.createElement("span");
    var right = document.createElement("strong");

    left.textContent = email;
    right.textContent = valid ? "Hợp lệ" : "Sai định dạng";
    right.style.color = valid ? "#166534" : "#991b1b";

    li.appendChild(left);
    li.appendChild(right);
    historyBox.insertBefore(li, historyBox.firstChild);
  }

  function runCheck(e) {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    var val = (input.value || "").trim();

    if (val === "") {
      showResult("err", "Lỗi: Bạn chưa nhập email!");
      input.focus();
      return;
    }

    if (!emailRegex.test(val)) {
      showResult("err", "Lỗi: Email '" + val + "' chưa đúng định dạng!");
      addHistory(val, false);
      return;
    }

    showResult("ok", "Thành công: Email '" + val + "' hợp lệ!");
    addHistory(val, true);
  }

  function runClear() {
    input.value = "";
    showResult("neutral", "Đã xóa nội dung. Hãy nhập email mới.");
    input.focus();
  }

  function runClearHistory() {
    historyBox.innerHTML = "";
  }

  form.addEventListener("submit", runCheck);

  if (btnClear) {
    btnClear.addEventListener("click", runClear);
  }

  if (btnClearHistory) {
    btnClearHistory.addEventListener("click", runClearHistory);
  }
})();
