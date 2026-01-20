// 🔒 Protect page
if (!localStorage.getItem("loggedIn")) {
    window.location.href = "login.html";
}

const email = localStorage.getItem("userEmail");
const table = document.getElementById("expenseTable");
const premiumBtn = document.getElementById("premiumBtn");

// ---------------- LOAD EXPENSES ----------------
fetch(`http://localhost:3000/expense/${email}`)
    .then(res => res.json())
    .then(data => {
        table.innerHTML = "";
        data.forEach((exp, index) => addRow(exp, index));
    });

// ---------------- ADD EXPENSE ----------------
document.getElementById("expenseForm").addEventListener("submit", e => {
    e.preventDefault();

    const expense = {
        email,
        amount: amount.value,
        description: description.value,
        category: category.value
    };

    fetch("http://localhost:3000/expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense)
    }).then(() => location.reload());
});

// ---------------- ADD ROW ----------------
function addRow(exp, index) {
    const row = document.createElement("tr");
    row.innerHTML = `
        <td>${exp.amount}</td>
        <td>${exp.description}</td>
        <td>${exp.category}</td>
        <td>
            <button onclick="deleteExpense(${index})">Delete</button>
        </td>
    `;
    table.appendChild(row);
}

// ---------------- DELETE EXPENSE ----------------
function deleteExpense(index) {
    fetch(`http://localhost:3000/expense/${email}/${index}`, {
        method: "DELETE"
    }).then(() => location.reload());
}

// ---------------- CASHFREE PREMIUM ----------------
const cashfree = Cashfree({ mode: "sandbox" });

premiumBtn.addEventListener("click", async () => {
    const res = await fetch("http://localhost:3000/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
    });

    const data = await res.json();

    cashfree.checkout({
        paymentSessionId: data.payment_session_id,
        redirectTarget: "_self"
    });
});
