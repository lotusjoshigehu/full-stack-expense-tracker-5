const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const { createOrder } = require("./services/cashfreeservices");

const app = express();
app.use(cors());
app.use(express.json());

const users = [];
const expenses = [];
const orders = [];

app.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;

    const exists = users.find(u => u.email === email);
    if (exists) return res.status(409).json("User already exists");

    const hash = await bcrypt.hash(password, 10);

    users.push({
        name,
        email,
        password: hash,
        isPremium: false
    });

    res.status(201).json("Signup successful");
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) return res.status(404).json("User not found");

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json("Invalid password");

    res.json({
        message: "Login successful",
        email,
        isPremium: user.isPremium
    });
});

app.post("/expense", (req, res) => {
    expenses.push(req.body);
    res.json("Expense added");
});

app.get("/expense/:email", (req, res) => {
    const userExpenses = expenses.filter(
        e => e.email === req.params.email
    );
    res.json(userExpenses);
});

app.delete("/expense/:email/:index", (req, res) => {
    const { email, index } = req.params;

    const userExpenses = expenses.filter(e => e.email === email);
    const expenseToDelete = userExpenses[index];

    if (!expenseToDelete) {
        return res.status(404).json("Expense not found");
    }

    const realIndex = expenses.indexOf(expenseToDelete);
    expenses.splice(realIndex, 1);

    res.json("Deleted");
});

app.post("/create-order", async (req, res) => {
    const { email } = req.body;

    const data = await createOrder(email);

    orders.push({
        orderId: data.order_id,
        email,
        amount: 499,
        status: "PENDING"
    });

    res.json(data);
});

app.get("/payment-success", (req, res) => {
    const orderId = req.query.order_id;

    const order = orders.find(o => o.orderId === orderId);
    if (!order) return res.send("Invalid order");

    order.status = "SUCCESS";

    const user = users.find(u => u.email === order.email);
    if (user) user.isPremium = true;

    res.send(`
        <script>
            alert("Transaction successful");
            window.location.href = "http://127.0.0.1:5500/expense.html";
        </script>
    `);
});

app.get("/payment-failed", (req, res) => {
    const orderId = req.query.order_id;

    const order = orders.find(o => o.orderId === orderId);
    if (order) order.status = "FAILED";

    res.send(`
        <script>
            alert("TRANSACTION FAILED");
            window.location.href = "http://127.0.0.1:5500/expense.html";
        </script>
    `);
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
