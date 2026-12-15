
const $ = (id) => document.getElementById(id);

const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);

const inputIds = [
    "basic", "hra", "da", "allowances",
    "pf", "tax", "otherDeduction"
];

function calculateSalary() {
    $("error").textContent = "";

    const name = $("employeeName").value.trim();
    const employeeId = $("employeeId").value.trim();
    const department = $("department").value.trim();
    const designation = $("designation").value.trim();
    const month = $("salaryMonth").value;

    if (!name || !employeeId || !department || !month) {
        $("error").textContent =
            "Please enter employee name, ID, department and salary month.";
        return;
    }

    const values = {};

    for (const id of inputIds) {
        const raw = $(id).value;

        if (raw.trim() === "") {
            $("error").textContent =
                "Please fill in all salary fields. Enter 0 if not applicable.";
            return;
        }

        const value = Number(raw);

        if (!Number.isFinite(value) || value < 0) {
            $("error").textContent =
                "Salary amounts must be valid non-negative numbers.";
            return;
        }

        values[id] = value;
    }

    const gross =
        values.basic + values.hra + values.da + values.allowances;

    const deductions =
        values.pf + values.tax + values.otherDeduction;

    if (deductions > gross) {
        $("error").textContent =
            "Total deductions cannot exceed gross salary.";
        return;
    }

    const net = gross - deductions;
    const annual = net * 12;

    // Update dashboard cards
    $("basicCard").textContent = money(values.basic);
    $("grossCard").textContent = money(gross);
    $("deductionCard").textContent = money(deductions);
    $("netCard").textContent = money(net);

    // Update salary breakdown
    $("grossResult").textContent = money(gross);
    $("deductionResult").textContent = money(deductions);
    $("netResult").textContent = money(net);
    $("annualResult").textContent = money(annual);

    const salaryMonth = new Date(month + "-01T00:00:00")
        .toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    // Create printable salary slip
    $("printSlip").innerHTML = `
        <h3>EMPLOYEE SALARY SLIP</h3>
        <p><strong>Employee Name:</strong> ${escapeHTML(name)}</p>
        <p><strong>Employee ID:</strong> ${escapeHTML(employeeId)}</p>
        <p><strong>Department:</strong> ${escapeHTML(department)}</p>
        <p><strong>Designation:</strong> ${escapeHTML(designation || "N/A")}</p>
        <p><strong>Salary Month:</strong> ${salaryMonth}</p>

        <table>
            <tr><td>Basic Salary</td><td>${money(values.basic)}</td></tr>
            <tr><td>HRA</td><td>${money(values.hra)}</td></tr>
            <tr><td>DA</td><td>${money(values.da)}</td></tr>
            <tr><td>Other Allowances</td><td>${money(values.allowances)}</td></tr>
            <tr><td><strong>Gross Salary</strong></td><td><strong>${money(gross)}</strong></td></tr>
            <tr><td>Provident Fund</td><td>${money(values.pf)}</td></tr>
            <tr><td>Professional Tax</td><td>${money(values.tax)}</td></tr>
            <tr><td>Other Deductions</td><td>${money(values.otherDeduction)}</td></tr>
            <tr><td><strong>Total Deductions</strong></td><td><strong>${money(deductions)}</strong></td></tr>
            <tr><td><strong>Net Monthly Salary</strong></td><td><strong>${money(net)}</strong></td></tr>
            <tr><td><strong>Annual Net Salary (12 months)</strong></td><td><strong>${money(annual)}</strong></td></tr>
        </table>
        <p><strong>Note:</strong> This is a calculated salary statement, not an official payslip.</p>
    `;

    $("results").hidden = false;
}

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function resetCalculator() {
    document.querySelectorAll("input").forEach(input => {
        input.value = "";
    });

    ["basicCard", "grossCard", "deductionCard", "netCard",
     "grossResult", "deductionResult", "netResult", "annualResult"
    ].forEach(id => {
        $(id).textContent = money(0);
    });

    $("error").textContent = "";
    $("results").hidden = true;
    $("printSlip").innerHTML = "";
}

$("calculateBtn").addEventListener("click", calculateSalary);
$("resetBtn").addEventListener("click", resetCalculator);
$("printBtn").addEventListener("click", () => window.print());

// Allow Enter to calculate from any input
document.querySelectorAll("input").forEach(input => {
    input.addEventListener("keydown", event => {
        if (event.key === "Enter") calculateSalary();
    });
});
