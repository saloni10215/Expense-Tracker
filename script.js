
let expenses = [];
let totalAmount = 0;
let editingId = null;

// Get HTML elements
const expenseName = document.getElementById("expenseName");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const addBtn = document.getElementById("addBtn");
const expenseList = document.getElementById("expenseList");
const total = document.getElementById("total");
const filterCategory = document.getElementById("filterCategory");
const searchInput = document.getElementById("searchInput");

const monthlyTotal = document.getElementById("monthlyTotal");
const transactionCount = document.getElementById("transactionCount");

// Generate unique ID
function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).substring(2, 9);
}

// Save expenses in Local Storage
function saveExpenses() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

// Update Dashboard Cards
function updateDashboard() {

    // Calculate total expenses
    totalAmount = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );

    total.textContent = totalAmount.toFixed(2);

    // Calculate current month expenses
    const now = new Date();

    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthExpenses = expenses.filter(expense => {

        if (!expense.date) return false;

        const expenseDate = new Date(expense.date);

        return (
            expenseDate.getMonth() === currentMonth &&
            expenseDate.getFullYear() === currentYear
        );
    });

    const monthAmount = monthExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );

    monthlyTotal.textContent = "₹" + monthAmount.toFixed(2);

    // Calculate number of transactions
    transactionCount.textContent = expenses.length;
}

// Create Expense Item
function createExpenseItem(expense) {

    const li = document.createElement("li");

    li.setAttribute("data-id", expense.id);
    li.setAttribute("data-name", expense.name.toLowerCase());
    li.setAttribute("data-category", expense.category);

    const info = document.createElement("div");
    info.className = "expense-info";

    const name = document.createElement("strong");
    name.textContent = expense.name;

    const cat = document.createElement("small");
    cat.textContent = expense.category;

    info.appendChild(name);
    info.appendChild(cat);

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const price = document.createElement("span");
    price.className = "amount";
    price.textContent = "₹" + Number(expense.amount).toFixed(2);

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.type = "button";
    editBtn.textContent = "✏️";
    editBtn.title = "Edit expense";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "🗑️";
    deleteBtn.title = "Delete expense";

    actions.appendChild(price);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(actions);

    // Edit Expense
    editBtn.addEventListener("click", () => {

        expenseName.value = expense.name;
        amount.value = expense.amount;
        category.value = expense.category;

        editingId = expense.id;

        addBtn.textContent = "Update Expense";

        expenseName.focus();
    });

    // Delete Expense
    deleteBtn.addEventListener("click", () => {

        expenses = expenses.filter(
            item => item.id !== expense.id
        );

        if (editingId === expense.id) {
            resetForm();
        }

        saveExpenses();
        renderExpenses();
    });

    expenseList.appendChild(li);
}

// Reset Form
function resetForm() {

    expenseName.value = "";
    amount.value = "";
    category.value = "";

    editingId = null;

    addBtn.textContent = "Add Expense";
}

// Render All Expenses
function renderExpenses() {

    expenseList.innerHTML = "";

    expenses.forEach(expense => {
        createExpenseItem(expense);
    });

    updateDashboard();
    filterExpenses();
}

// Add or Update Expense
addBtn.addEventListener("click", (event) => {

    event.preventDefault();

    const name = expenseName.value.trim();
    const amt = Number(amount.value);
    const cat = category.value;

    // Validation
    if (name === "" || !Number.isFinite(amt) || amt <= 0 || cat === "") {
        alert("Please enter a valid name, amount and category.");
        return;
    }

    if (editingId !== null) {

        // Update Existing Expense
        expenses = expenses.map(expense => {

            if (expense.id === editingId) {
                return {
                    ...expense,
                    name: name,
                    amount: amt,
                    category: cat
                };
            }

            return expense;
        });

    } else {

        // Add New Expense
        const newExpense = {
            id: generateId(),
            name: name,
            amount: amt,
            category: cat,
            date: new Date().toISOString()
        };

        expenses.push(newExpense);
    }

    saveExpenses();

    resetForm();

    renderExpenses();
});

// Load Expenses After Refresh
function loadExpenses() {

    try {
        const savedExpenses =
            JSON.parse(localStorage.getItem("expenses")) || [];

        expenses = Array.isArray(savedExpenses)
            ? savedExpenses
                .filter(expense => expense && typeof expense === "object")
                .map(expense => ({
                    ...expense,
                    id: expense.id || generateId(),
                    amount: Number(expense.amount)
                }))
                .filter(expense =>
                    expense.name &&
                    Number.isFinite(expense.amount)
                )
            : [];

        saveExpenses();

    } catch (error) {

        console.error("Unable to load expenses:", error);

        expenses = [];
    }

    renderExpenses();
}

// Search and Category Filter
function filterExpenses() {

    const selectedCategory = filterCategory.value;
    const searchText = searchInput.value.toLowerCase().trim();

    const items = expenseList.querySelectorAll("li");

    items.forEach(item => {

        const itemCategory = item.getAttribute("data-category");
        const itemName = item.getAttribute("data-name");

        const matchesCategory =
            selectedCategory === "All" ||
            itemCategory === selectedCategory;

        const matchesSearch =
            itemName.includes(searchText);

        item.style.display =
            matchesCategory && matchesSearch
                ? "list-item"
                : "none";
    });
}

// Filter Event Listeners
filterCategory.addEventListener("change", filterExpenses);
searchInput.addEventListener("input", filterExpenses);

// Enter Key Support
[expenseName, amount, category].forEach(element => {

    element.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {
            event.preventDefault();
            addBtn.click();
        }
    });
});

// Initialize Application
loadExpenses();
