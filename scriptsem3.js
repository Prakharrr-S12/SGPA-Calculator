function validateInput(id, min, max) {
    const el = document.getElementById(id);
    const raw = el.value.trim();
    const value = Number(raw);

    if (raw === "" || Number.isNaN(value) || value < min || value > max) {
        el.classList.add("error");
        alert(`Enter value between ${min} and ${max}`);
        el.focus();
        return false;
    }

    el.classList.remove("error");
    return true;
}

document.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", function () {
        this.classList.remove("error");
    });
});

// Semester III Examination Scheme (CSE IoT & CSIBCT):
// 80-mark ESE (3 hrs) scales to 60; 60-mark ESE (2 hrs) scales to 45.
const SUBJECTS = [
    {
        code: "CSEC301",
        name: "Applied Mathematics III",
        type: "theory",
        credits: 3,
        internalId: "am2isemsemrksobt",
        internalMax: 40,
        eseId: "am2esemrksobt",
        eseRawMax: 80,
        eseScaledMax: 60,
        totalMarks: 100
    },
    {
        code: "CSEC302",
        name: "Data Structures & Algorithms",
        type: "theory",
        credits: 3,
        internalId: "apisemsemrksobt",
        internalMax: 40,
        eseId: "apesemrksobt",
        eseRawMax: 80,
        eseScaledMax: 60,
        totalMarks: 100
    },
    {
        code: "CSEC303",
        name: "Discrete Structure and Automata Theory",
        type: "theory",
        credits: 3,
        internalId: "pctisemsemrksobt",
        internalMax: 40,
        eseId: "pctesemrksobt",
        eseRawMax: 80,
        eseScaledMax: 60,
        totalMarks: 100
    },
    {
        code: "CSEC304",
        name: "Database Management System",
        type: "theory",
        credits: 3,
        internalId: "dsdisemsemrksobt",
        internalMax: 40,
        eseId: "dsdesemrksobt",
        eseRawMax: 80,
        eseScaledMax: 60,
        totalMarks: 100
    },
    {
        code: "CSEC305",
        name: "Computer Organization and Architecture",
        type: "theory",
        credits: 2,
        internalId: "egisemsemrksobt",
        internalMax: 30,
        eseId: "egesemrksobt",
        eseRawMax: 60,
        eseScaledMax: 45,
        totalMarks: 75
    },
    {
        code: "CSEC306",
        name: "Engineering Economics",
        type: "single",
        subLabel: "ISE",
        credits: 2,
        inputs: [{ id: "pctlciapmrksobt", max: 50 }],
        totalMarks: 50
    },
    {
        code: "CSEL301",
        name: "Data Structures & Algorithms Lab",
        type: "lab2",
        credits: 1,
        inputs: [
            { id: "aplciapmrksobt", max: 25 },
            { id: "aplesepmrksobt", max: 25 }
        ],
        totalMarks: 50
    },
    {
        code: "CSEL302",
        name: "Database Management System Lab",
        type: "lab2",
        credits: 1,
        inputs: [
            { id: "eglciapmrksobt", max: 25 },
            { id: "eglesepmrksobt", max: 25 }
        ],
        totalMarks: 50
    },
    {
        code: "CSEL303",
        name: "Computer Organization and Architecture Lab",
        type: "single",
        subLabel: "CIAP",
        credits: 1,
        inputs: [{ id: "ew2ciapmrksobt", max: 25 }],
        totalMarks: 25
    },
    {
        code: "CSEL304",
        name: "Skill Base Lab Course (Python Programming)",
        type: "lab2",
        credits: 2,
        inputs: [
            { id: "dsdlciapmrksobt", max: 25 },
            { id: "dsdlesepmrksobt", max: 25 }
        ],
        totalMarks: 50
    },
    {
        code: "CSEM301",
        name: "Mini Project 1A",
        type: "lab2",
        credits: 1,
        inputs: [
            { id: "oopmlciapmrksobt", max: 25 },
            { id: "oopmlesepmrksobt", max: 25 }
        ],
        totalMarks: 50
    }
];

function formatMark(val) {
    return Number.isInteger(val) ? String(val) : parseFloat(val.toFixed(2)).toString();
}

function validateAll() {
    for (const subj of SUBJECTS) {
        if (subj.type === "theory") {
            if (!validateInput(subj.internalId, 0, subj.internalMax)) return false;
            if (!validateInput(subj.eseId, 0, subj.eseRawMax)) return false;
        } else {
            for (const inp of subj.inputs) {
                if (!validateInput(inp.id, 0, inp.max)) return false;
            }
        }
    }
    return true;
}

function getSubColSpan(subj) {
    if (subj.type === "theory" || subj.type === "lab2") return 3;
    return 1;
}

function calculateSGPA() {
    if (!validateAll()) return;

    document.querySelector(".Theorysubjects").style.display = "none";
    document.querySelector(".labsubjects").style.display = "none";
    document.querySelector(".calculatebutton").style.display = "none";
    document.getElementById("resultSection").style.display = "block";

    let totalCredits = 0;
    let totalCreditsEarned = 0;
    let grandTotalMarks = 0;
    let grandMaxMarks = 0;
    let hasFailed = false;

    const evaluated = SUBJECTS.map(subj => {
        let components = [];
        let obtainedTotal = 0;

        if (subj.type === "theory") {
            const internal = parseFloat(document.getElementById(subj.internalId).value);
            const rawEse = parseFloat(document.getElementById(subj.eseId).value);
            const scaledEse = rawEse * (subj.eseScaledMax / subj.eseRawMax);
            obtainedTotal = internal + scaledEse;
            components = [scaledEse, internal, obtainedTotal];
        } else if (subj.type === "lab2") {
            const ciap = parseFloat(document.getElementById(subj.inputs[0].id).value);
            const esep = parseFloat(document.getElementById(subj.inputs[1].id).value);
            obtainedTotal = ciap + esep;
            components = [ciap, esep, obtainedTotal];
        } else {
            obtainedTotal = parseFloat(document.getElementById(subj.inputs[0].id).value);
            components = [obtainedTotal];
        }

        const percentage = (obtainedTotal / subj.totalMarks) * 100;
        const grade = getGradePoint(percentage);
        const pointer = getPointer(percentage);
        const creditsEarned = pointer * subj.credits;

        if (grade === "F") hasFailed = true;

        totalCredits += subj.credits;
        totalCreditsEarned += creditsEarned;
        grandTotalMarks += obtainedTotal;
        grandMaxMarks += subj.totalMarks;

        return { subj, components, grade, pointer, creditsEarned };
    });

    const sgpa = totalCreditsEarned / totalCredits;
    const resultStatus = hasFailed ? "F" : "P";

    const codeCells = evaluated.map(({ subj }) =>
        `<th colspan="${getSubColSpan(subj)}">${subj.code}</th>`
    ).join("");

    const nameCells = evaluated.map(({ subj }) =>
        `<th colspan="${getSubColSpan(subj)}" class="gazette-subj-name">${subj.name}</th>`
    ).join("");

    const subHeaderCells = evaluated.map(({ subj }) => {
        if (subj.type === "theory") {
            return `<th>ESE</th><th>ISE+MSE</th><th>TOT</th>`;
        }
        if (subj.type === "lab2") {
            return `<th>CIAP</th><th>ESEP</th><th>TOT</th>`;
        }
        return `<th>${subj.subLabel}</th>`;
    }).join("");

    const maxCells = evaluated.map(({ subj }) => {
        if (subj.type === "theory") {
            return `<td>${subj.eseScaledMax}</td><td>${subj.internalMax}</td><td>${subj.totalMarks}</td>`;
        }
        if (subj.type === "lab2") {
            return `<td>${subj.inputs[0].max}</td><td>${subj.inputs[1].max}</td><td>${subj.totalMarks}</td>`;
        }
        return `<td>${subj.totalMarks}</td>`;
    }).join("");

    const minCells = evaluated.map(({ subj }) => {
        if (subj.type === "theory") {
            const eseMin = Math.round(subj.eseScaledMax * 0.4);
            const intMin = Math.round(subj.internalMax * 0.4);
            const totMin = Math.round(subj.totalMarks * 0.4);
            return `<td>${eseMin}</td><td>${intMin}</td><td>${totMin}</td>`;
        }
        if (subj.type === "lab2") {
            return `<td>10</td><td>10</td><td>20</td>`;
        }
        const singleMin = Math.round(subj.totalMarks * 0.4);
        return `<td>${singleMin}</td>`;
    }).join("");

    const obtainedCells = evaluated.map(({ components }) =>
        components.map((val, idx) =>
            `<td class="${idx === components.length - 1 ? "gazette-tot-cell" : ""}">${formatMark(val)}</td>`
        ).join("")
    ).join("");

    const gradeCells = evaluated.map(({ subj, grade }) => {
        if (subj.type === "theory" || subj.type === "lab2") {
            return `<td></td><td></td><td class="gazette-bold">${grade}</td>`;
        }
        return `<td class="gazette-bold">${grade}</td>`;
    }).join("");

    const pointerCells = evaluated.map(({ subj, pointer }) => {
        if (subj.type === "theory" || subj.type === "lab2") {
            return `<td></td><td></td><td>${pointer}</td>`;
        }
        return `<td>${pointer}</td>`;
    }).join("");

    const creditCells = evaluated.map(({ subj }) => {
        if (subj.type === "theory" || subj.type === "lab2") {
            return `<td></td><td></td><td>${subj.credits}</td>`;
        }
        return `<td>${subj.credits}</td>`;
    }).join("");

    const cpGpCells = evaluated.map(({ subj, creditsEarned }) => {
        if (subj.type === "theory" || subj.type === "lab2") {
            return `<td></td><td></td><td>${formatMark(creditsEarned)}</td>`;
        }
        return `<td>${formatMark(creditsEarned)}</td>`;
    }).join("");

    document.getElementById("gazetteTable").innerHTML = `
        <thead>
            <tr>
                <th rowspan="5" class="gazette-sr-col">Sr.<br>No.</th>
                <th rowspan="3" class="gazette-student-col">
                    Semester III<br><br>
                    <span class="gazette-small">CSE (IoT &amp; CSIBCT)</span><br>
                    <span class="gazette-small">R-24 Scheme</span>
                </th>
                <th rowspan="3" class="gazette-label-col"></th>
                ${codeCells}
                <th rowspan="3" colspan="3" class="gazette-right-head">
                    Out of<br>${grandMaxMarks}<br><br>Result
                </th>
            </tr>
            <tr>
                ${nameCells}
            </tr>
            <tr>
                ${subHeaderCells}
            </tr>
            <tr>
                <th rowspan="2" class="gazette-student-col"></th>
                <th class="gazette-label-col">Maximum</th>
                ${maxCells}
                <th rowspan="2">EC</th>
                <th rowspan="2">ECG</th>
                <th rowspan="2">SGPA</th>
            </tr>
            <tr>
                <th class="gazette-label-col">Minimum</th>
                ${minCells}
            </tr>
        </thead>
        <tbody>
            <tr>
                <td rowspan="5" class="gazette-bold">1</td>
                <td rowspan="5" class="gazette-student-name">
                    SEMESTER III<br>MARKSHEET<br><br>
                    <span class="gazette-small">ESE Scaled:<br>80 &rarr; 60<br>60 &rarr; 45</span>
                </td>
                <td class="gazette-row-label">Marks<br>Obtained</td>
                ${obtainedCells}
                <td colspan="3" class="gazette-bold">${formatMark(grandTotalMarks)}</td>
            </tr>
            <tr>
                <td class="gazette-row-label">Grade</td>
                ${gradeCells}
                <td rowspan="3" colspan="3" class="gazette-bold gazette-pass-cell">${resultStatus}</td>
            </tr>
            <tr>
                <td class="gazette-row-label">Grade Pt.</td>
                ${pointerCells}
            </tr>
            <tr>
                <td class="gazette-row-label">Credit Pt.</td>
                ${creditCells}
            </tr>
            <tr>
                <td class="gazette-row-label">CP*GP</td>
                ${cpGpCells}
                <td class="gazette-bold">${totalCredits}</td>
                <td class="gazette-bold">${formatMark(totalCreditsEarned)}</td>
                <td class="gazette-bold">${sgpa.toFixed(2)}</td>
            </tr>
        </tbody>
    `;
}

function getGradePoint(percentage) {
    if (percentage >= 80) return "O";
    if (percentage >= 75) return "A+";
    if (percentage >= 70) return "A";
    if (percentage >= 60) return "B+";
    if (percentage >= 50) return "B";
    if (percentage >= 40) return "C";
    return "F";
}

function getPointer(percentage) {
    if (percentage >= 80) return 10;
    if (percentage >= 75) return 9;
    if (percentage >= 70) return 8;
    if (percentage >= 60) return 7;
    if (percentage >= 50) return 6;
    if (percentage >= 40) return 5;
    return 0;
}
