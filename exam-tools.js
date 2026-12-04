/* FHA CBT 2026 - Exam integrity tools and scientific calculator */
(function () {
    "use strict";

    const isObjective = document.body.classList.contains("exam-page") &&
        !document.body.classList.contains("theory-page");
    const isTheory = document.body.classList.contains("theory-page");
    if (!isObjective && !isTheory) return;

    // Keep the two-departure allowance independent for each exam section.
    const COUNT_KEY = isTheory ? "fhacbtTheoryTabLeaveCount" : "fhacbtObjectiveTabLeaveCount";
    const FINISHED_KEY = isTheory ? "fhacbtTheoryIntegrityFinished" : "fhacbtObjectiveIntegrityFinished";
    let away = false;
    let pendingWarning = false;
    let audioReady = false;
    let audioContext = null;

    function buildResumeGate() {
        if (document.getElementById("staffResumeGate")) return;
        const phase = isObjective ? "objective" : "theory";
        if (localStorage.getItem("examPhase") !== phase ||
            localStorage.getItem("fhacbtNeedsStaffResume") !== phase) return;

        const overlay = document.createElement("div");
        overlay.id = "staffResumeGate";
        overlay.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(10,15,25,.97);display:flex;align-items:center;justify-content:center;padding:20px;color:#fff;font-family:Arial,sans-serif";
        overlay.innerHTML = '<form id="staffResumeForm" style="width:min(420px,100%);background:#fff;color:#222;padding:26px;border-radius:14px;text-align:center"><h2>STAFF AUTHORISATION REQUIRED</h2><p>Enter the examination administrator password to resume. Your original timer and saved answers will continue.</p><input id="staffResumePassword" type="password" name="exam-staff-authorization-1796375756067" autocomplete="off" autocapitalize="none" spellcheck="false" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" required placeholder="Staff password" style="width:100%;padding:12px;margin:12px 0;border:1px solid #bbb;border-radius:6px"><p id="staffResumeError" role="alert" style="color:#b00020"></p><button type="submit" style="padding:12px 20px;background:#8b1e1e;color:#fff;border:0;border-radius:6px;font-weight:bold">AUTHORISE RESUME</button></form>';
        document.body.appendChild(overlay);
        document.getElementById("staffResumeForm").addEventListener("submit", async function (event) {
            event.preventDefault();
            const button = this.querySelector("button");
            const error = document.getElementById("staffResumeError");
            button.disabled = true;
            error.textContent = "";
            try {
                const response = await fetch("/api/exam-override", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ password: document.getElementById("staffResumePassword").value })
                });
                const result = await response.json();
                if (!response.ok || !result.ok) throw new Error(result.error || "Authorisation failed.");
                localStorage.removeItem("fhacbtNeedsStaffResume");
                overlay.remove();
            } catch (err) {
                error.textContent = err.message || "Could not verify the staff password.";
                button.disabled = false;
            }
        });
    }

    window.addEventListener("pagehide", function () {
        const phase = localStorage.getItem("examPhase");
        if ((isObjective && phase === "objective") || (isTheory && phase === "theory")) {
            localStorage.setItem("fhacbtNeedsStaffResume", phase);
        }
    });
    buildResumeGate();

    window.addEventListener("pageshow", function () {
        buildResumeGate();
    });

    function unlockAudio() {
        if (audioReady) return;
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        try {
            audioContext = audioContext || new AudioCtor();
            if (audioContext.state === "suspended") audioContext.resume();
            audioReady = true;
        } catch (_) {}
    }

    document.addEventListener("pointerdown", unlockAudio, { once: true });
    document.addEventListener("keydown", unlockAudio, { once: true });

    function playWarningSound() {
        unlockAudio();
        if (audioContext) {
            try {
                const now = audioContext.currentTime;
                // Three quick "tin tin tin" notes followed by seven longer warning beeps.
                const pattern = [
                    { frequency: 1040, start: 0.00, duration: 0.30 },
                    { frequency: 880,  start: 0.38, duration: 0.30 },
                    { frequency: 1040, start: 0.76, duration: 0.30 },
                    { frequency: 740,  start: 1.25, duration: 0.58 },
                    { frequency: 740,  start: 1.95, duration: 0.58 },
                    { frequency: 740,  start: 2.65, duration: 0.58 },
                    { frequency: 880,  start: 3.35, duration: 0.58 },
                    { frequency: 880,  start: 4.05, duration: 0.58 },
                    { frequency: 880,  start: 4.75, duration: 0.58 },
                    { frequency: 880,  start: 5.45, duration: 0.58 }
                ];
                pattern.forEach(function (note) {
                    const oscillator = audioContext.createOscillator();
                    const gain = audioContext.createGain();
                    oscillator.type = "square";
                    oscillator.frequency.value = note.frequency;
                    gain.gain.setValueAtTime(0.0001, now + note.start);
                    gain.gain.exponentialRampToValueAtTime(0.78, now + note.start + 0.025);
                    gain.gain.setValueAtTime(0.78, now + note.start + note.duration - 0.06);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);
                    oscillator.connect(gain);
                    gain.connect(audioContext.destination);
                    oscillator.start(now + note.start);
                    oscillator.stop(now + note.start + note.duration);
                });
            } catch (_) {}
        }
        // Spoken warning is an additional cue where the browser supports speech synthesis.
        if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
            try {
                window.speechSynthesis.cancel();
                const warning = new SpeechSynthesisUtterance("Warning! Warning! Warning! Return to your examination.");
                warning.rate = 0.82;
                warning.pitch = 1.15;
                warning.volume = 1;
                window.speechSynthesis.speak(warning);
            } catch (_) {}
        }
    }

    function buildWarning() {
        const overlay = document.createElement("div");
        overlay.id = "integrityWarning";
        overlay.className = "integrity-warning-overlay";
        overlay.setAttribute("role", "alertdialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.innerHTML =
            '<div class="integrity-warning-card">' +
            '<div class="integrity-warning-symbol">!</div>' +
            '<h2>EXAM MALPRACTICE WARNING</h2>' +
            '<p id="integrityWarningText"></p>' +
            '<button type="button" id="integrityWarningOkay">I UNDERSTAND — RETURN TO EXAM</button>' +
            '</div>';
        document.body.appendChild(overlay);
        document.getElementById("integrityWarningOkay").addEventListener("click", function () {
            overlay.style.display = "none";
        });
        return overlay;
    }

    const warningOverlay = buildWarning();

    function showWarning(message) {
        document.getElementById("integrityWarningText").textContent = message;
        warningOverlay.style.display = "flex";
        playWarningSound();
    }

    function leaveExam() {
        // Do not count the intentional review/submit confirmation as leaving the exam.
        if (window.fhacbtReviewMode || away || localStorage.getItem(FINISHED_KEY) === "true") return;
        away = true;
        const count = (Number(localStorage.getItem(COUNT_KEY)) || 0) + 1;
        localStorage.setItem(COUNT_KEY, String(count));

        if (count >= 2) {
            localStorage.setItem(FINISHED_KEY, "true");
            pendingWarning = false;
            const message = isObjective
                ? "You have left the examination for the second time. Your objective examination is being submitted automatically."
                : "You have left the theory examination for the second time. Your theory examination has ended.";
            showWarning(message);
            window.setTimeout(function () {
                if (isObjective && typeof window.finishExam === "function") {
                    window.finishExam();
                } else if (isTheory && typeof window.finishTheory === "function") {
                    window.finishTheory();
                }
            }, 1600);
            return;
        }

        pendingWarning = true;
        if (!document.hidden) {
            pendingWarning = false;
            showWarning("You have left the examination tab " + count +
                " time(s). This is warning " + count + " of 2. If you leave for a second time, " +
                (isObjective ? "your objective exam will be submitted automatically." :
                    "your theory examination will end automatically."));
        }
    }

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            leaveExam();
        } else {
            away = false;
            if (pendingWarning) {
                pendingWarning = false;
                showWarning("You have left the examination tab " +
                    (Number(localStorage.getItem(COUNT_KEY)) || 1) +
                    " time(s). This is a warning. A second departure will " +
                    (isObjective ? "submit your objective exam automatically." :
                        "end your theory examination automatically."));
            }
        }
    });

    // Count actual tab/page visibility changes only. Window blur also fires for
    // normal browser dialogs and focus transitions, so it is intentionally ignored.
    window.addEventListener("focus", function () {
        away = false;
        if (pendingWarning && !document.hidden && !window.fhacbtReviewMode) {
            pendingWarning = false;
            showWarning("You have left the examination tab " +
                (Number(localStorage.getItem(COUNT_KEY)) || 1) +
                " time(s). This is a warning. A second departure will " +
                (isObjective ? "submit your objective exam automatically." :
                    "end your theory examination automatically."));
        }
    });

    // Discourage ordinary copy, cut, paste, text selection and context-menu actions.
    ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart"].forEach(function (eventName) {
        document.addEventListener(eventName, function (event) {
            if (window.fhacbtReviewMode ||
                (event.target && event.target.closest &&
                event.target.closest("#examCalculator, #integrityWarning"))) return;
            event.preventDefault();
        }, true);
    });
    document.addEventListener("keydown", function (event) {
        const key = String(event.key || "").toLowerCase();
        if (!window.fhacbtReviewMode && (event.ctrlKey || event.metaKey) && ["c", "x", "v", "a", "s", "p"].includes(key)) {
            event.preventDefault();
        }
    }, true);

    // Calculator: safe recursive-descent parser; no eval/Function.
    const calculatorMarkup =
        '<div id="examCalculator" class="exam-calculator">' +
        '<button type="button" class="calculator-toggle" id="calculatorToggle" aria-label="Open calculator">🖩 CALCULATOR</button>' +
        '<section class="calculator-panel" id="calculatorPanel" hidden>' +
        '<header class="calculator-header"><strong>FHA SCIENTIFIC CALCULATOR</strong>' +
        '<button type="button" id="calculatorClose" aria-label="Close calculator">×</button></header>' +
        '<div class="calculator-mode"><button type="button" class="active" data-mode="basic">BASIC</button>' +
        '<button type="button" data-mode="scientific">SCIENTIFIC</button>' +
        '<button type="button" id="angleMode">DEG</button></div>' +
        '<input id="calculatorDisplay" type="text" value="0" readonly aria-label="Calculator display">' +
        '<div class="calculator-keys" id="calculatorKeys"></div>' +
        '<p class="calculator-help">Scientific mode supports trigonometry, logarithms, powers, roots, factorials and constants.</p>' +
        '</section></div>';
    document.body.insertAdjacentHTML("beforeend", calculatorMarkup);

    const display = document.getElementById("calculatorDisplay");
    const keysBox = document.getElementById("calculatorKeys");
    let expression = "";
    let degreeMode = true;
    let scientificMode = false;
    let justEvaluated = false;

    const basicKeys = ["7","8","9","÷","4","5","6","×","1","2","3","−","0",".","(",")","+","⌫","C","="];
    const scientificKeys = ["sin","cos","tan","asin","acos","atan","√","x²","xʸ","log","ln","!","π","e","%","7","8","9","÷","4","5","6","×","1","2","3","−","0",".","(",")","+","⌫","C","="];

    function renderKeys() {
        keysBox.innerHTML = "";
        (scientificMode ? scientificKeys : basicKeys).forEach(function (key) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = key;
            button.dataset.key = key;
            button.className = ["=","C"].includes(key) ? "calculator-key action" : "calculator-key";
            keysBox.appendChild(button);
        });
        document.querySelectorAll(".calculator-mode [data-mode]").forEach(function (button) {
            button.classList.toggle("active", button.dataset.mode === (scientificMode ? "scientific" : "basic"));
        });
    }

    function factorial(n) {
        if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Invalid factorial");
        let result = 1;
        for (let i = 2; i <= n; i++) result *= i;
        return result;
    }

    function calculate(input) {
        const source = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-")
            .replace(/π/g, "pi").replace(/\s+/g, "");
        const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|(?:asin|acos|atan|sin|cos|tan|sqrt|log|ln|pi|[A-Za-z]+)|[()+\-*/^%!]/gi);
        if (!tokens || tokens.join("") !== source) throw new Error("Invalid expression");
        let pos = 0;
        function peek() { return tokens[pos]; }
        function take() { return tokens[pos++]; }
        function primary() {
            const token = take();
            if (token === undefined) throw new Error("Incomplete");
            if (token === "+") return unary();
            if (token === "-") return -unary();
            if (token === "(") {
                const value = addSub();
                if (take() !== ")") throw new Error("Missing )");
                return value;
            }
            const lower = token.toLowerCase();
            if (lower === "pi") return Math.PI;
            if (lower === "e") return Math.E;
            if (/^(sin|cos|tan|asin|acos|atan|sqrt|log|ln)$/.test(lower)) {
                const value = primary();
                if (lower === "sqrt") return Math.sqrt(value);
                if (lower === "log") return Math.log10(value);
                if (lower === "ln") return Math.log(value);
                if (lower === "sin") return Math.sin(degreeMode ? value * Math.PI / 180 : value);
                if (lower === "cos") return Math.cos(degreeMode ? value * Math.PI / 180 : value);
                if (lower === "tan") return Math.tan(degreeMode ? value * Math.PI / 180 : value);
                const result = lower === "asin" ? Math.asin(value) : lower === "acos" ? Math.acos(value) : Math.atan(value);
                return degreeMode ? result * 180 / Math.PI : result;
            }
            const number = Number(token);
            if (!Number.isFinite(number)) throw new Error("Invalid number");
            return number;
        }
        function postfix() {
            let value = primary();
            while (peek() === "!" || peek() === "%") {
                const op = take();
                value = op === "!" ? factorial(value) : value / 100;
            }
            return value;
        }
        function power() {
            let value = postfix();
            if (peek() === "^") { take(); value = Math.pow(value, unary()); }
            return value;
        }
        function unary() { return power(); }
        function multiply() {
            let value = unary();
            while (peek() === "*" || peek() === "/") {
                const op = take(), right = unary();
                value = op === "*" ? value * right : value / right;
            }
            return value;
        }
        function addSub() {
            let value = multiply();
            while (peek() === "+" || peek() === "-") {
                const op = take(), right = multiply();
                value = op === "+" ? value + right : value - right;
            }
            return value;
        }
        const result = addSub();
        if (pos !== tokens.length || !Number.isFinite(result)) throw new Error("Math error");
        return Number(result.toPrecision(12)).toString();
    }

    keysBox.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-key]");
        if (!button) return;
        const key = button.dataset.key;
        if (key === "C") { expression = ""; display.value = "0"; justEvaluated = false; return; }
        if (key === "⌫") { expression = expression.slice(0, -1); display.value = expression || "0"; return; }
        if (key === "=") {
            try { expression = calculate(expression); display.value = expression; justEvaluated = true; }
            catch (_) { display.value = "Error"; expression = ""; justEvaluated = false; }
            return;
        }
        if (justEvaluated && /^(?:\d|\.|π|e|sin|cos|tan|sqrt|log|ln)$/.test(key)) expression = "";
        justEvaluated = false;
        const insert = {"×":"*","÷":"/","−":"-","√":"sqrt(" ,"x²":"^2","xʸ":"^"}[key] || key;
        expression += insert;
        display.value = expression.replace(/\*/g,"×").replace(/\//g,"÷");
    });

    document.getElementById("calculatorToggle").addEventListener("click", function () {
        const panel = document.getElementById("calculatorPanel");
        panel.hidden = !panel.hidden;
    });
    document.getElementById("calculatorClose").addEventListener("click", function () {
        document.getElementById("calculatorPanel").hidden = true;
    });
    document.querySelectorAll(".calculator-mode [data-mode]").forEach(function (button) {
        button.addEventListener("click", function () {
            scientificMode = button.dataset.mode === "scientific";
            renderKeys();
        });
    });
    document.getElementById("angleMode").addEventListener("click", function (event) {
        degreeMode = !degreeMode;
        event.currentTarget.textContent = degreeMode ? "DEG" : "RAD";
    });
    renderKeys();
})();