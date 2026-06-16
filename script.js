(function () {
    "use strict";
  
    // ---- Element references ----
    const inputA = document.getElementById("num-a");
    const inputB = document.getElementById("num-b");
    const opButtons = Array.from(document.querySelectorAll(".op-btn"));
    const resultBox = document.getElementById("result-box");
    const resultEmpty = document.getElementById("result-empty");
    const resultEqual = document.getElementById("result-equal");
    const resultValue = document.getElementById("result-value");
    const resultError = document.getElementById("result-error");
    const resetBtn = document.getElementById("reset-btn");
    const themeToggle = document.getElementById("theme-toggle");
    const historyList = document.getElementById("history-list");
    const historyEmpty = document.getElementById("history-empty");
    const clearHistoryBtn = document.getElementById("clear-history");
  
    const SYMBOLS = { add: "+", subtract: "−", multiply: "×", divide: "÷" };
  
    let activeOp = null;
    let history = [];
  
    // ---- Number formatting (with scientific notation) ----
    function formatNumber(value) {
      if (!Number.isFinite(value)) return "Error";
      if (value === 0) return "0";
  
      const abs = Math.abs(value);
      // Scientific notation for very large or very small magnitudes.
      if (abs >= 1e15 || abs < 1e-6) {
        const exp = value.toExponential(6).replace(/\.?0+e/, "e");
        const parts = exp.split("e");
        const mantissa = parts[0];
        const exponent = Number(parts[1]);
        return mantissa + " × 10^" + exponent;
      }
  
      // Trim long floating-point tails (e.g. 0.1 + 0.2) without losing
      // integer precision for large numbers. toFixed avoids the overflow
      // that "value * 1e10" causes once value exceeds the safe-integer range.
      const rounded = Number(value.toFixed(10));
      return rounded.toLocaleString("en-US", { maximumFractionDigits: 10 });
    }
  
    // ---- Display helpers ----
    function showError(message) {
      resultBox.classList.add("result-box--error");
      resultBox.classList.remove("result-box--empty");
      resultEmpty.classList.add("hidden");
      resultEqual.classList.add("hidden");
      resultValue.classList.add("hidden");
      resultError.textContent = message;
      resultError.classList.remove("hidden");
    }
  
    function showResult(formatted) {
      resultBox.classList.remove("result-box--error");
      resultBox.classList.remove("result-box--empty");
      resultEmpty.classList.add("hidden");
      resultError.classList.add("hidden");
      resultEqual.classList.remove("hidden");
      resultValue.textContent = formatted;
      resultValue.classList.remove("hidden");
      // Re-trigger the pop animation.
      resultValue.classList.remove("animate-pop");
      void resultValue.offsetWidth;
      resultValue.classList.add("animate-pop");
    }
  
    function showPlaceholder() {
      resultBox.classList.remove("result-box--error");
      resultBox.classList.add("result-box--empty");
      resultEqual.classList.add("hidden");
      resultValue.classList.add("hidden");
      resultError.classList.add("hidden");
      resultEmpty.classList.remove("hidden");
    }
  
    function setActiveButton(op) {
      opButtons.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.op === op);
      });
    }
  
    // ---- Core calculation ----
    function calculate(op) {
      activeOp = op;
  
      if (inputA.value.trim() === "" || inputB.value.trim() === "") {
        setActiveButton(null);
        showError("Please enter a number in both fields.");
        return;
      }
  
      const numA = Number(inputA.value);
      const numB = Number(inputB.value);
  
      if (Number.isNaN(numA) || Number.isNaN(numB)) {
        setActiveButton(null);
        showError("Inputs must be valid numbers.");
        return;
      }
  
      let value;
      switch (op) {
        case "add":
          value = numA + numB;
          break;
        case "subtract":
          value = numA - numB;
          break;
        case "multiply":
          value = numA * numB;
          break;
        case "divide":
          if (numB === 0) {
            setActiveButton(null);
            showError("Cannot divide by zero.");
            return;
          }
          value = numA / numB;
          break;
        default:
          return;
      }
  
      const formatted = formatNumber(value);
      const expression =
        formatNumber(numA) + " " + SYMBOLS[op] + " " + formatNumber(numB);
  
      setActiveButton(op);
      showResult(formatted);
      addHistory(expression, formatted);
    }
  
    // ---- History ----
    function addHistory(expression, result) {
      history.unshift({ expression: expression, result: result });
      history = history.slice(0, 8);
      renderHistory();
    }
  
    function renderHistory() {
      historyList.innerHTML = "";
  
      if (history.length === 0) {
        historyEmpty.classList.remove("hidden");
        clearHistoryBtn.classList.add("hidden");
        return;
      }
  
      historyEmpty.classList.add("hidden");
      clearHistoryBtn.classList.remove("hidden");
  
      history.forEach((entry) => {
        const li = document.createElement("li");
        li.className = "history-item";
  
        const expr = document.createElement("span");
        expr.className = "history-expr";
        expr.textContent = entry.expression;
  
        const res = document.createElement("span");
        res.className = "history-result";
        res.textContent = "= " + entry.result;
  
        li.appendChild(expr);
        li.appendChild(res);
        historyList.appendChild(li);
      });
    }
  
    function clearAll() {
      inputA.value = "";
      inputB.value = "";
      activeOp = null;
      setActiveButton(null);
      showPlaceholder();
    }
  
    // ---- Theme ----
    function toggleTheme() {
      const root = document.documentElement;
      const next = !root.classList.contains("dark");
      root.classList.toggle("dark", next);
      try {
        localStorage.setItem("calc-theme", next ? "dark" : "light");
      } catch (e) {}
    }
  
    // ---- Events ----
    opButtons.forEach((btn) => {
      btn.addEventListener("click", () => calculate(btn.dataset.op));
    });
  
    resetBtn.addEventListener("click", clearAll);
    themeToggle.addEventListener("click", toggleTheme);
    clearHistoryBtn.addEventListener("click", () => {
      history = [];
      renderHistory();
    });
  
    // Keyboard support: + - * / for operations, Enter repeats, Escape clears.
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        clearAll();
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        calculate(activeOp || "add");
        return;
      }
      const map = {
        "+": "add",
        "-": "subtract",
        "*": "multiply",
        x: "multiply",
        "/": "divide",
      };
      const op = map[e.key];
      if (op) {
        e.preventDefault();
        calculate(op);
      }
    });
  
    // Initial render.
    renderHistory();
  })();
  