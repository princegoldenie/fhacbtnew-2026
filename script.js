// =======================================================
// FHA CBT 2026
// FIRST HARVARD ACADEMY
// CBT ENGINE
// PART 1
// =======================================================



// =======================================================
// SUBJECT LISTS
// =======================================================

const seniorSubjects = [

"Physics",
"Commerce",
"Government",
"Chemistry",
"Accounting",
"Literature",
"Digital Technologies",
"CHS",
"CRS",
"Biology",
"Economics",
"Marketing",
"Agriculture",
"Mathematics",
"Further Maths",
"English Language",
"Nigerian History",
"Geography",
"Coding",
];



const juniorSubjects = [

"Intermediate Science",
"Home Economics",
"SCS",
"Digital Technology",
"CRS",
"PHE",
"Business Studies",
"Agric Science",
"Home Economics",
"Coding",
"Agric Science",
"Nigerian History",
"CCA",
"Mathematics",
"English Studies"

];



const primary4to6Subjects = [

"Basic Science & Tech",
"Pre-Vocational Studies",
"Social & Citizenship Studies",
"Basic Digital Literacy",
"Coding",
"CRS",
"PHE",
"Cultural & Creative Arts",
"Nigerian History",
"Mathematics",
"English Studies"

];



const primary1to3Subjects = [

"Basic Science",
"Coding",
"Hand Writing",
"SCS",
"Social Studies",
"CRS",
"PHE",
"Cultural & Creative Arts",
"Nigerian History",
"Mathematics",
"English Studies"

];



// =======================================================
// GLOBAL VARIABLES
// =======================================================

let examQuestions = [];

let currentQuestion = 0;

let studentAnswers = [];

let timer;

let timeLeft = 20 * 60; // 20-minute objective section

let examFinished = false;

/*
 * Merge the imported SSS question banks on every page load.
 * exam.html and theory.html are separate page loads, so this must not
 * depend only on loadSubjects() having run on index.html.
 */
function mergeImportedSeniorBanks() {
    if (typeof questionBank === "undefined" || typeof sssQuestionBank === "undefined") return;

    Object.keys(sssQuestionBank).forEach(function (className) {
        questionBank[className] = Object.assign(
            {},
            questionBank[className] || {},
            sssQuestionBank[className] || {}
        );
    });
}

mergeImportedSeniorBanks();




// =======================================================
// LOAD SUBJECTS
// =======================================================


// =======================================================
// CODING: THEORY-ONLY PAPER FOR PRIMARY 1 TO SS 3
// =======================================================
const codingTheoryPaper = [
    { type: "theory", question: "1. Define Scratch and state two uses of Scratch." },
    { type: "theory", question: "2. Mention and explain three major elements of the Scratch interface." },
    { type: "theory", question: "3. What are Scratch code blocks? List five categories of code blocks." },
    { type: "theory", question: "4. Explain the steps involved in creating an animation that makes a car move in Scratch." },
    { type: "theory", question: "5. Identify and list five examples of sprites that can be used in Scratch." },
    { type: "theory", question: "6. Explain what a sprite is and state three functions of sprites in Scratch." }
];

function installCodingTheoryPapers() {
    if (typeof questionBank === "undefined") return;
    ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6",
     "JSS 1", "JSS 2", "JSS 3", "SS 1", "SS 2", "SS 3"].forEach(function (className) {
        questionBank[className] = questionBank[className] || {};
        questionBank[className]["Coding"] = codingTheoryPaper.map(function (q) {
            return Object.assign({}, q);
        });
    });
}
installCodingTheoryPapers();

function loadSubjects(){


let selectedClass =
document.getElementById("studentClass").value;


let subjectBox =
document.getElementById("subject");


subjectBox.innerHTML =
"<option value=''>Select Subject</option>";


let list = [];



if(selectedClass === "JSS 3"){

list = [
"English Studies",
"Mathematics",
"Intermediate Science",
"PHE",
"Digital Technology",
"CRS",
"Nigerian History",
"SCS",
"CCA",
"Business Studies",
"Agric Science",
"Home Economics",
"Coding",
];

}
else if(selectedClass.startsWith("JSS")){

list = juniorSubjects;

}

else if(selectedClass === "SS 3"){

// SSS 3 shared subjects use one common paper for Art and Science.
// Mathematics, English Language, CHS and Digital Technologies are NOT split by stream.
list = [
"Physics",
"Commerce",
"Government",
"Chemistry",
"Accounting",
"Literature",
"Digital Technologies",
"CHS",
"CRS",
"Biology",
"Economics",
"Marketing",
"Agriculture",
"Mathematics",
"Further Maths",
"English Language",
"Nigerian History",
"Geography",
"Coding",
];

}
else if(selectedClass.startsWith("SS")){

list = seniorSubjects;

}

else if(

selectedClass=="Primary 1" ||
selectedClass=="Primary 2" ||
selectedClass=="Primary 3"

){

list = primary1to3Subjects;

}

else if(

selectedClass=="Primary 4" ||
selectedClass=="Primary 5" ||
selectedClass=="Primary 6"

){

list = primary4to6Subjects;

}


// For every senior class, show only subjects with an actual question bank.
// This keeps the dropdown aligned with the papers loaded from question_bank.js
// and sss_question_bank.js (including imported SS 1 Government and Physics papers).
if (selectedClass.startsWith("SS")) {
    // Merge imported senior papers here as a safeguard before building the dropdown.
    // This ensures subjects such as SS 1 Commerce are available even if the main
    // question-bank merge has not populated questionBank yet.
    const importedSeniorBanks = (typeof sssQuestionBank !== "undefined" && sssQuestionBank[selectedClass]) || {};
    if (typeof questionBank !== "undefined") {
        questionBank[selectedClass] = Object.assign(
            questionBank[selectedClass] || {},
            importedSeniorBanks
        );
    }

    const availableSeniorBanks = Object.assign(
        {},
        (typeof questionBank !== "undefined" && questionBank[selectedClass]) || {},
        importedSeniorBanks
    );
    const availableSubjects = Object.keys(availableSeniorBanks).filter(function (subject) {
        return Array.isArray(availableSeniorBanks[subject]) && availableSeniorBanks[subject].length > 0;
    });

    // Keep the intended subject order while excluding subjects without papers.
    list = seniorSubjects.filter(function (subject) {
        return availableSubjects.includes(subject);
    });

    // Include any valid bank subject not already in the standard senior list.
    availableSubjects.forEach(function (subject) {
        if (!list.includes(subject)) list.push(subject);
    });
}



list.forEach(function(subject){

let option =
document.createElement("option");

option.value = subject;

option.textContent = subject;

subjectBox.appendChild(option);

});


}



// =======================================================
// START EXAM
// =======================================================

function startExam(){


let name =
document.getElementById("studentName").value.trim();


let studentClass =
document.getElementById("studentClass").value;


let subject =
document.getElementById("subject").value;



if(name===""){

alert("Please enter student's name.");

return;

}



if(studentClass===""){

alert("Please select a class.");

return;

}



if(subject===""){

alert("Please select a subject.");

return;

}



// Confirm that this class/subject has a question bank before starting.
const selectedBank = (typeof questionBank !== "undefined" &&
    questionBank[studentClass] && questionBank[studentClass][subject]) || [];
if (!Array.isArray(selectedBank) || selectedBank.length === 0) {
    alert("Questions for this class and subject have not been added yet. Please select another subject or contact the administrator.");
    return;
}

// Save Details

localStorage.setItem("name",name);

localStorage.setItem("class",studentClass);

localStorage.setItem("subject",subject);

// Start a completely fresh attempt for this student.
["theoryEndTime", "objectiveEndTime", "theoryFinished", "score", "total", "percentage", "correctAnswers", "questionCount", "status", "examPhase", "fhacbtObjectiveQuestions", "fhacbtObjectiveAnswers", "fhacbtObjectiveCurrent", "fhacbtNeedsStaffResume", "fhacbtTabLeaveCount", "fhacbtIntegrityFinished", "fhacbtObjectiveTabLeaveCount", "fhacbtObjectiveIntegrityFinished", "fhacbtTheoryTabLeaveCount", "fhacbtTheoryIntegrityFinished"].forEach(function (key) {
    localStorage.removeItem(key);
});

// Some classes/subjects may currently have theory questions only.
// Send those students directly to the theory page instead of blocking them
// with the objective-only exam screen.
const hasObjective = selectedBank.some(function (q) {
    return q && !q.type && q.a !== undefined && q.b !== undefined &&
        q.c !== undefined && q.d !== undefined && q.correct !== undefined;
});
const hasWritten = selectedBank.some(function (q) {
    return q && (q.type === "theory" || q.type === "caseStudy");
});
const theoryOnly = !hasObjective && hasWritten;
localStorage.setItem("examPhase", theoryOnly ? "theory" : "objective");
if (theoryOnly) {
    localStorage.setItem("theoryEndTime", String(Date.now() + 30 * 60 * 1000));
}



// Success Tick

let success =
document.getElementById("success");

if(success){

success.style.display="block";

}



// Redirect

setTimeout(function(){

window.location.href=theoryOnly ? "theory.html" : "exam.html";

},800);


}
// =======================================================
// PART 2
// LOAD EXAM
// =======================================================

function loadExam() {
    const phase = localStorage.getItem("examPhase");
    if (phase !== "objective") {
        window.location.replace(phase === "result" ? "result.html" :
            (phase === "theory" || phase === "theoryFinished") ? "theory.html" : "index.html");
        return;
    }
    const nameBox = document.getElementById("studentName");
    const classBox = document.getElementById("studentClass");
    const subjectBox = document.getElementById("studentSubject");
    if (nameBox) nameBox.textContent = localStorage.getItem("name") || "";
    if (classBox) classBox.textContent = localStorage.getItem("class") || "";
    if (subjectBox) subjectBox.textContent = localStorage.getItem("subject") || "";

    const studentClass = localStorage.getItem("class");
    const subject = localStorage.getItem("subject");
    let bank = [];

    if (typeof questionBank !== "undefined" && questionBank[studentClass] && questionBank[studentClass][subject]) {
        bank = questionBank[studentClass][subject];
    }

    if (!Array.isArray(bank) || bank.length === 0) {
        alert("No questions have been added for this subject yet.");
        window.location.href = "index.html";
        return;
    }

    const objectiveQuestions = bank.filter(function (q) {
        return q && !q.type && q.a !== undefined && q.b !== undefined &&
            q.c !== undefined && q.d !== undefined && q.correct !== undefined;
    });

    // Remove exact repeated question prompts before shuffling so a student
    // never receives the same objective question twice in one attempt.
    const seenPrompts = new Set();
    const uniqueObjectiveQuestions = objectiveQuestions.filter(function (q) {
        const prompt = String(q.question || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (!prompt || seenPrompts.has(prompt)) return false;
        seenPrompts.add(prompt);
        return true;
    });

    const objectiveLimit = 46;

    if (uniqueObjectiveQuestions.length < objectiveLimit) {
        console.warn("This paper has only " + uniqueObjectiveQuestions.length +
            " unique objective questions; duplicate prompts were excluded.");
    }

    // Restore the same question order and answers after staff-authorised resumption.
    let restored = false;
    try {
        const savedQuestions = JSON.parse(localStorage.getItem("fhacbtObjectiveQuestions") || "null");
        const savedAnswers = JSON.parse(localStorage.getItem("fhacbtObjectiveAnswers") || "null");
        if (Array.isArray(savedQuestions) && savedQuestions.length &&
            Array.isArray(savedAnswers) && savedAnswers.length === savedQuestions.length &&
            savedQuestions.every(q => q && Array.isArray(q.options))) {
            examQuestions = savedQuestions;
            studentAnswers = savedAnswers;
            currentQuestion = Math.min(Math.max(Number(localStorage.getItem("fhacbtObjectiveCurrent")) || 0, 0), examQuestions.length - 1);
            restored = true;
        }
    } catch (_) {}

    if (!restored) {
        for (let i = uniqueObjectiveQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [uniqueObjectiveQuestions[i], uniqueObjectiveQuestions[j]] =
                [uniqueObjectiveQuestions[j], uniqueObjectiveQuestions[i]];
        }
        examQuestions = uniqueObjectiveQuestions.slice(0, objectiveLimit);
        if (examQuestions.length === 0) {
            alert("No objective questions are available for this subject.");
            window.location.href = "index.html";
            return;
        }
        currentQuestion = 0;
        studentAnswers = new Array(examQuestions.length).fill("");
        prepareQuestions();
        persistObjectiveState();
    }

    examFinished = false;
    let objectiveEndTime = Number(localStorage.getItem("objectiveEndTime"));
    if (!objectiveEndTime || !Number.isFinite(objectiveEndTime)) {
        objectiveEndTime = Date.now() + 20 * 60 * 1000;
        localStorage.setItem("objectiveEndTime", String(objectiveEndTime));
    }
    timeLeft = Math.max(0, Math.ceil((objectiveEndTime - Date.now()) / 1000));
    createNumbers();
    showQuestion();
    if (timeLeft <= 0) finishExam();
    else startTimer();
}


// =======================================================
// PREPARE QUESTIONS
// Shuffle Options Once Only
// =======================================================

function prepareQuestions() {
    examQuestions.forEach(function (q) {
        q.options = [
            { letter: "a", text: q.a },
            { letter: "b", text: q.b },
            { letter: "c", text: q.c },
            { letter: "d", text: q.d }
        ];
        for (let i = q.options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [q.options[i], q.options[j]] = [q.options[j], q.options[i]];
        }
    });
}


// =======================================================
// CREATE QUESTION NUMBERS
// =======================================================

function createNumbers(){


let box =
document.getElementById("numbers");


if(!box) return;


box.innerHTML="";



examQuestions.forEach(function(q,index){


let btn =
document.createElement("button");


btn.textContent =
index+1;


btn.className =
"number";


btn.onclick=function(){

currentQuestion=index;

showQuestion();

};



box.appendChild(btn);


});



updateNumbers();

}



// =======================================================
// UPDATE QUESTION NUMBER COLOURS
// =======================================================

function updateNumbers(){


let buttons =
document.querySelectorAll(".number");



buttons.forEach(function(btn,index){


btn.classList.remove(
"current",
"answered"
);



if(index===currentQuestion){

btn.classList.add("current");

}

else if(studentAnswers[index]!=""){

btn.classList.add("answered");

}


});


}
// =======================================================
// PART 3
// DISPLAY QUESTION
// =======================================================

function showQuestion() {
    if (!examQuestions.length) return;
    const q = examQuestions[currentQuestion];
    if (!q) return;
    const box = document.getElementById("questionBox");
    if (!box) return;

    let html = `<h2 class="question-count">Question ${currentQuestion + 1} of ${examQuestions.length}</h2>`;
    if (q.passage) {
        html += `<section class="comprehension-passage">
            <h3>COMPREHENSION PASSAGE</h3>
            <p>${escapeHTML(formatStudentMath(q.passage))}</p>
        </section>`;
    }
    html += `<h3 class="question-text">${escapeHTML(formatStudentMath(q.question || ""))}</h3>`;

    q.options.forEach(function (option) {
        const checked = studentAnswers[currentQuestion] === option.letter ? "checked" : "";
        html += `<label class="option">
            <input type="radio" name="answer" value="${option.letter}" ${checked}
                onclick="saveAnswer('${option.letter}')">
            <b>${option.letter.toUpperCase()}.</b>
            <span>${escapeHTML(formatStudentMath(option.text))}</span>
        </label>`;
    });

    box.innerHTML = html;
    if (localStorage.getItem("examPhase") === "objective") persistObjectiveState();
    updateNumbers();
    updateNavigation();
}

function formatStudentMath(value) {
    // Convert common LaTeX fraction commands into plain text students can read.
    // Examples: \frac{1}{2} -> 1/2, \dfrac{3}{4} -> 3/4.
    return String(value == null ? "" : value)
        .replace(/\\(?:dfrac|tfrac|frac)\s*\{\s*([^{}]+?)\s*\}\s*\{\s*([^{}]+?)\s*\}/g, "$1/$2")
        .replace(/\\(?:left|right)\b/g, "")
        .replace(/\s+/g, " ");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
        return {"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[character];
    });
}


// =======================================================
// SAVE ANSWER
// =======================================================

function persistObjectiveState() {
    if (!Array.isArray(examQuestions) || !examQuestions.length) return;
    localStorage.setItem("fhacbtObjectiveQuestions", JSON.stringify(examQuestions));
    localStorage.setItem("fhacbtObjectiveAnswers", JSON.stringify(studentAnswers));
    localStorage.setItem("fhacbtObjectiveCurrent", String(currentQuestion));
}

function saveAnswer(answer) {
    studentAnswers[currentQuestion] = answer;
    persistObjectiveState();
    updateNumbers();
}




// =======================================================
// NEXT QUESTION
// =======================================================

function nextQuestion(){

if(currentQuestion < examQuestions.length-1){

currentQuestion++;
persistObjectiveState();

showQuestion();

}

else{

reviewExam();

}

}




// =======================================================
// PREVIOUS QUESTION
// =======================================================

function previousQuestion(){

if(currentQuestion>0){

currentQuestion--;
persistObjectiveState();

showQuestion();

}

}




// =======================================================
// ENABLE/DISABLE BUTTONS
// =======================================================

function updateNavigation(){

let previous =
document.getElementById("previousBtn");

let next =
document.getElementById("nextBtn");

if(previous){

previous.disabled =
(currentQuestion===0);

}

if(next){

if(currentQuestion===examQuestions.length-1){

next.textContent="REVIEW EXAM";

}else{

next.textContent="NEXT QUESTION";

}

}

}




// =======================================================
// TIMER
// =======================================================

function startTimer() {
    clearInterval(timer);
    const display = document.getElementById("timer");
    const endTime = Number(localStorage.getItem("objectiveEndTime")) || (Date.now() + 20 * 60 * 1000);
    localStorage.setItem("objectiveEndTime", String(endTime));

    function tick() {
        timeLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        if (display) display.textContent = "Time Left : " + minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert("Time Up! Your examination will now be submitted.");
            finishExam();
        }
    }
    tick();
    timer = setInterval(tick, 1000);
}



// REVIEW PAGE
// =======================================================

function reviewExam(){

let answered=0;

studentAnswers.forEach(function(answer){

if(answer!=""){

answered++;

}

});

let unanswered=
examQuestions.length-answered;

// Temporarily pause exam restrictions while the student confirms submission.
window.fhacbtReviewMode = true;
let submit =
confirm(

"Review Examination\n\n"

+

"Answered: "

+

answered

+

"\n"

+

"Unanswered: "

+

unanswered

+

"\n\n"

+

"Press OK to Submit\n"

+

"Press Cancel to Continue Reviewing."

);

if(submit){

finishExam();

} else {
    window.fhacbtReviewMode = false;
}

}
// =======================================================
// PART 4
// FINISH EXAM
// =======================================================

function finishExam() {
    if (examFinished) return;
    examFinished = true;
    clearInterval(timer);

    let correctAnswers = 0;
    examQuestions.forEach(function (q, index) {
        if (studentAnswers[index] === q.correct) correctAnswers++;
    });

    const questionCount = examQuestions.length;
    const isJSS3AgricOrHomeEcons = localStorage.getItem("class") === "JSS 3" &&
        ["Agric Science", "Home Economics"].includes(localStorage.getItem("subject"));
    const total = isJSS3AgricOrHomeEcons ? 50 : 30;
    const score = questionCount ? Math.round((correctAnswers / questionCount) * total * 100) / 100 : 0;
    const percentage = Math.round((score / total) * 100);
    const status = isJSS3AgricOrHomeEcons ? "OBJECTIVE EXAM COMPLETED" : "OBJECTIVE SCORE ONLY";

    localStorage.setItem("score", score.toFixed(2).replace(/\.00$/, ""));
    localStorage.setItem("total", total);
    localStorage.setItem("percentage", percentage);
    localStorage.setItem("status", status);
    localStorage.setItem("correctAnswers", correctAnswers);
    localStorage.setItem("questionCount", questionCount);
    localStorage.setItem("examPhase", "result");
    ["objectiveEndTime", "fhacbtObjectiveQuestions", "fhacbtObjectiveAnswers", "fhacbtObjectiveCurrent"].forEach(function (key) {
        localStorage.removeItem(key);
    });

    const WEB_APP_URL = "/api/submit-result";
    fetch(WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
            name: localStorage.getItem("name"),
            class: localStorage.getItem("class"),
            subject: localStorage.getItem("subject"),
            score: localStorage.getItem("score"),
            total: total,
            percentage: percentage,
            status: status
        })
    }).then(function (response) {
        if (!response.ok) throw new Error("The result submission endpoint returned an error.");
        return response.json();
    }).then(function () {
        window.location.href = "result.html";
    }).catch(function (error) {
        console.log("Google Sheets submission error:", error);
        alert("Your result has been calculated, but it could not be confirmed as saved to Google Sheets. Please inform the examination administrator.");
        window.location.href = "result.html";
    });
}


// =======================================================
// RESULT PAGE
// =======================================================

function loadResult() {
    const phase = localStorage.getItem("examPhase");
    if (phase !== "result") {
        window.location.replace(phase === "theory" || phase === "theoryFinished" ? "theory.html" :
            phase === "objective" ? "exam.html" : "index.html");
        return;
    }
    const fields = {
        resultName: localStorage.getItem("name") || "",
        resultClass: localStorage.getItem("class") || "",
        resultSubject: localStorage.getItem("subject") || "",
        resultScore: (localStorage.getItem("score") || "0") + " / " + (localStorage.getItem("total") || "30"),
        resultPercentage: (localStorage.getItem("percentage") || "0") + "%",
        resultStatus: localStorage.getItem("status") || "OBJECTIVE SCORE ONLY"
    };

    Object.keys(fields).forEach(function (id) {
        const element = document.getElementById(id);
        if (element) element.textContent = fields[id];
    });

    const status = document.getElementById("resultStatus");
    if (status) status.style.color = "#8b6414";

    const message = document.getElementById("resultMessage");
    const isJSS3AgricOrHomeEcons = localStorage.getItem("class") === "JSS 3" &&
        ["Agric Science", "Home Economics"].includes(localStorage.getItem("subject"));
    if (message) {
        message.textContent = isJSS3AgricOrHomeEcons
            ? "This is your final computer-marked objective score out of 50. This JSS 3 subject has no theory or case-study section."
            : "This is your computer-marked objective score out of 30. The theory and case-study section carries 20 marks and will be marked by your teacher on paper.";
    }

    const correct = document.getElementById("resultCorrect");
    if (correct) {
        correct.textContent = (localStorage.getItem("correctAnswers") || "0") +
            " correct out of " + (localStorage.getItem("questionCount") || "0") + " questions";
    }
    const continueButton = document.getElementById("continueTheoryBtn");
    if (continueButton) continueButton.style.display = isJSS3AgricOrHomeEcons ? "none" : "inline-block";
}

function continueToTheory() {
    // Only the result page can start theory. Returning here cannot reset its deadline.
    if (localStorage.getItem("examPhase") !== "result") {
        window.location.replace(localStorage.getItem("examPhase") === "theory" ||
            localStorage.getItem("examPhase") === "theoryFinished" ? "theory.html" : "index.html");
        return;
    }
    if (!localStorage.getItem("theoryEndTime")) {
        localStorage.setItem("theoryEndTime", String(Date.now() + 30 * 60 * 1000));
    }
    localStorage.removeItem("theoryFinished");
    localStorage.removeItem("fhacbtTheoryTabLeaveCount");
    localStorage.removeItem("fhacbtTheoryIntegrityFinished");
    localStorage.setItem("examPhase", "theory");
    window.location.replace("theory.html");
}

function cleanTheoryText(value) {
    return String(value || "")
        .replace(/<\s*PAGE[^>]*>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/^\s*\d+\.\s*/, "")
        .replace(/^\s*Case Study:\s*/i, "")
        .replace(/\s*Marking guide\s*:[\s\S]*$/i, "")
        .replace(/\(\s*[\d½¼⅓⅕¾]+\s*marks?\s*\)/gi, "")
        .replace(/\s+/g, " ")
        .trim();
}

// Case-study prompts are stored before "— Answer:" in the answer field.
// Extract only the prompts; never expose the answer key or marking notes.
function extractCaseStudyQuestions(answerText) {
    // Supports both bullet-form marking guides ("· (a) ...") and plain
    // labels ("(a) ... (b) ..."). Only the prompt before the answer is shown.
    const source = String(answerText || "")
        .replace(/<\s*PAGE[^>]*>/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

    const parts = [];
    const pattern = /(?:^|[·•]\s*|\s+)\(([a-h])\)\s*([\s\S]*?)(?=(?:\s*[·•]\s*|\s+)\([a-h]\)\s*|$)/gi;
    let match;

    while ((match = pattern.exec(source)) !== null) {
        let prompt = match[2]
            .split(/\s*(?:—|–)\s*(?:Answer\s*:\s*)?/i)[0]
            .replace(/\(\s*[\d½¼⅓⅕¾]+\s*marks?\s*\)/gi, "")
            .replace(/\s+/g, " ")
            .trim();

        if (prompt && !/^Answer\s*:/i.test(prompt)) {
            parts.push({ label: match[1].toUpperCase(), text: prompt });
        }
    }
    return parts;
}

function loadTheory() {
    const phase = localStorage.getItem("examPhase");
    if (phase !== "theory" && phase !== "theoryFinished") {
        window.location.replace(phase === "result" ? "result.html" :
            phase === "objective" ? "exam.html" : "index.html");
        return;
    }
    const studentClass = localStorage.getItem("class");
    const subject = localStorage.getItem("subject");
    const bank = (typeof questionBank !== "undefined" &&
        questionBank[studentClass] &&
        questionBank[studentClass][subject]) || [];

    const theoryQuestions = bank.filter(function (q) {
        return q && (q.type === "theory" || q.type === "caseStudy");
    });

    const list = document.getElementById("theoryQuestions");
    const empty = document.getElementById("theoryEmpty");
    if (!list) return;

    if (!theoryQuestions.length) {
        if (empty) empty.style.display = "block";
    } else {
        let theoryNumber = 0;
        let caseNumber = 0;

        list.innerHTML = theoryQuestions.map(function (q) {
            const isCase = q.type === "caseStudy";
            const heading = isCase
                ? "Case Study " + (++caseNumber)
                : "Theory Question " + (++theoryNumber);
            const marks = 5;
            const questionText = cleanTheoryText(q.question);
            let scenarioText = questionText;
            let body = "";

            if (isCase) {
                // Prefer subquestions written with the case-study scenario.
                // Older papers store prompts in the marking guide as "(a) Prompt — Answer: ...".
                const questionsInScenario = /\([a-h]\)\s*/i.test(questionText);
                const answerContainsPrompts = /\([a-h]\)\s*/i.test(String(q.answer || "")) &&
                    /[—–]/.test(String(q.answer || ""));
                const subQuestions = questionsInScenario
                    ? extractCaseStudyQuestions(questionText)
                    : (answerContainsPrompts ? extractCaseStudyQuestions(q.answer) : []);

                if (questionsInScenario) {
                    scenarioText = questionText.split(/\([a-h]\)\s*/i)[0].trim();
                }

                body = '<p class="theory-prompt">' + escapeHTML(formatStudentMath(scenarioText)) + '</p>';

                if (subQuestions.length) {
                    body += '<ol class="case-study-parts">' + subQuestions.map(function (part) {
                        return '<li><strong>(' + part.label.toLowerCase() + ')</strong> ' +
                            escapeHTML(formatStudentMath(part.text)) + '</li>';
                    }).join("") + '</ol>';
                } else {
                    body += '<p class="case-study-missing">The case-study questions for this item have not yet been added. Please inform your teacher.</p>';
                }
            } else {
                body = '<p class="theory-prompt">' + escapeHTML(formatStudentMath(questionText)) + '</p>';
            }

            return '<article class="theory-question ' +
                (isCase ? 'case-study-question' : 'written-theory-question') + '">' +
                '<div class="theory-question-heading"><h3>' + heading + '</h3>' +
                '<span class="theory-marks">' + marks + ' Marks</span></div>' +
                body + '</article>';
        }).join("");
    }

    const totalNote = document.querySelector(".theory-total-note");
    if (totalNote) {
        totalNote.textContent = "TOTAL: " + (theoryQuestions.length * 5) +
            " MARKS (" + theoryQuestions.length + " QUESTIONS × 5 MARKS)";
    }

    const name = document.getElementById("theoryStudentName");
    const className = document.getElementById("theoryStudentClass");
    const subjectName = document.getElementById("theoryStudentSubject");
    if (name) name.textContent = localStorage.getItem("name") || "";
    if (className) className.textContent = studentClass || "";
    if (subjectName) subjectName.textContent = subject || "";

    if (localStorage.getItem("theoryFinished") === "true") {
        showTheoryFinished();
        return;
    }
    startTheoryTimer();
}

function startTheoryTimer() {
    clearInterval(timer);
    let endTime = Number(localStorage.getItem("theoryEndTime"));
    if (!endTime || !Number.isFinite(endTime)) {
        endTime = Date.now() + 30 * 60 * 1000;
        localStorage.setItem("theoryEndTime", String(endTime));
    }

    function tick() {
        const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        const minutes = Math.floor(remaining / 60);
        const seconds = remaining % 60;
        const display = document.getElementById("theoryTimer");
        if (display) display.textContent = minutes + ":" + (seconds < 10 ? "0" : "") + seconds;
        if (remaining <= 0) finishTheory();
    }
    tick();
    timer = setInterval(tick, 1000);
}

function endTheoryEarly() {
    if (confirm("Are you sure you want to end the theory section now? You will not be able to return to it.")) {
        finishTheory();
    }
}

function finishTheory() {
    clearInterval(timer);
    localStorage.setItem("theoryFinished", "true");
    localStorage.setItem("examPhase", "theoryFinished");
    showTheoryFinished();
}

function showTheoryFinished() {
    const content = document.getElementById("theoryContent");
    const completed = document.getElementById("theoryCompleted");
    if (content) content.style.display = "none";
    if (completed) completed.style.display = "block";
}


// =======================================================
// START NEXT EXAM
// =======================================================

function newExam(){
    ["theoryEndTime", "objectiveEndTime", "theoryFinished", "examPhase", "fhacbtObjectiveQuestions", "fhacbtObjectiveAnswers", "fhacbtObjectiveCurrent", "fhacbtNeedsStaffResume", "score", "total", "percentage", "correctAnswers", "questionCount", "status"].forEach(function (key) {
        localStorage.removeItem(key);
    });
    window.location.href = "index.html";
}





// =======================================================
// TYPEWRITER EFFECT
// =======================================================

let typingText =
"FIRST HARVARD ACADEMY CBT 2026 • FIRST TERM EXAMINATION";

let typingIndex = 0;

function typeWriter(){

let display =
document.getElementById("typing");

if(!display){

return;

}

if(typingIndex < typingText.length){

display.innerHTML +=

typingText.charAt(typingIndex);

typingIndex++;

setTimeout(typeWriter,60);

}

}





window.addEventListener("pageshow", function () {
    const phase = localStorage.getItem("examPhase");
    const path = window.location.pathname;
    const isHome = path === "/" || path.endsWith("/index.html");
    if (isHome && ["objective", "result", "theory", "theoryFinished"].includes(phase)) {
        window.location.replace(phase === "objective" ? "exam.html" :
            phase === "result" ? "result.html" : "theory.html");
    } else if (path.endsWith("/exam.html") && phase !== "objective") {
        window.location.replace(phase === "result" ? "result.html" :
            (phase === "theory" || phase === "theoryFinished") ? "theory.html" : "index.html");
    } else if (path.endsWith("/result.html") && phase !== "result") {
        window.location.replace(phase === "theory" || phase === "theoryFinished" ? "theory.html" :
            phase === "objective" ? "exam.html" : "index.html");
    } else if (path.endsWith("/theory.html") && phase !== "theory" && phase !== "theoryFinished") {
        window.location.replace(phase === "result" ? "result.html" :
            phase === "objective" ? "exam.html" : "index.html");
    }
});

// =======================================================
// AUTO RUN
// =======================================================

window.addEventListener("load",function(){
const phase = localStorage.getItem("examPhase");
const path = window.location.pathname;
const isHome = path === "/" || path.endsWith("/index.html");
if (isHome && ["objective", "result", "theory", "theoryFinished"].includes(phase)) {
    window.location.replace(phase === "objective" ? "exam.html" :
        phase === "result" ? "result.html" : "theory.html");
    return;
}

if(document.getElementById("typing")){
typeWriter();
}

if(window.location.pathname.includes("exam.html")){
loadExam();
}

if(window.location.pathname.includes("result.html")){
loadResult();
}

if(window.location.pathname.includes("theory.html")){
loadTheory();
}
});


