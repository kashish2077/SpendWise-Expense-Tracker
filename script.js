// Get previously saved expenses
let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

let expenseChart;
let editingIndex = null;

const form = document.getElementById("expenseForm");


// Add expense
form.addEventListener("submit", function(event) {

    event.preventDefault();

    let name = document.getElementById("expenseName").value;
    let amount = Number(document.getElementById("expenseAmount").value);
    let category = document.getElementById("expenseCategory").value;
    let date = document.getElementById("expenseDate").value;

    let expense = {
        name: name,
        amount: amount,
        category: category,
        date: date
    };

    if (editingIndex === null) {

    expenses.push(expense);

} else {

    expenses[editingIndex] = expense;

    editingIndex = null;

}

    // Save expenses
    localStorage.setItem("expenses", JSON.stringify(expenses));

    displayExpenses();

    form.reset();

});


// Display expenses
function displayExpenses() {

    let list = document.getElementById("expenseList");

    let total = expenses.reduce(function(sum, expense) {
        return sum + Number(expense.amount);
    }, 0);

    list.innerHTML = "";

    let filter = document.getElementById("filterCategory").value;
let searchText = document.getElementById("searchExpense").value.toLowerCase();

    expenses.forEach(function(expense, index) {

       if (
    (filter !== "All" && expense.category !== filter) ||
    !expense.name.toLowerCase().includes(searchText)
) {
    return;
}
        let item = document.createElement("li");

        item.textContent =
            expense.name + " - ₹" + expense.amount +
            " - " + expense.category +
            " - " + expense.date;
// Create edit button
let editBtn = document.createElement("button");

editBtn.textContent = "Edit";

editBtn.addEventListener("click", function() {

    editingIndex = index;

    document.getElementById("expenseName").value = expense.name;
    document.getElementById("expenseAmount").value = expense.amount;
    document.getElementById("expenseCategory").value = expense.category;
    document.getElementById("expenseDate").value = expense.date;

});
editBtn.addEventListener("click", function() {

    document.getElementById("expenseName").value = expense.name;
    document.getElementById("expenseAmount").value = expense.amount;
    document.getElementById("expenseCategory").value = expense.category;
    document.getElementById("expenseDate").value = expense.date;

});

item.appendChild(editBtn);
       
 // Create delete button
        let deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {

            expenses.splice(index, 1);

            localStorage.setItem("expenses", JSON.stringify(expenses));

            displayExpenses();

        });

        item.appendChild(deleteBtn);

        list.appendChild(item);

    });

    // Update total
    document.getElementById("totalAmount").textContent = total;

    // Update pie chart
   // Update pie chart
updateChart();

// Update budget
updateBudget();

// Update monthly history
updateMonthlyHistory();

// Update spending insights
updateSpendingInsights();}


// Category filter
document.getElementById("filterCategory").addEventListener("change", function() {

    displayExpenses();

});
// Search expenses
document.getElementById("searchExpense").addEventListener("input", function() {

    displayExpenses();

});

// Update pie chart
function updateChart() {

    let categories = {};

    expenses.forEach(function(expense) {

        if (categories[expense.category]) {

            categories[expense.category] += Number(expense.amount);

        } else {

            categories[expense.category] = Number(expense.amount);

        }

    });

    let labels = Object.keys(categories);

    let values = Object.values(categories);

    let ctx = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {

        type: "pie",

        data: {

            labels: labels,

            datasets: [{

                data: values,

                backgroundColor: [
                    "#879B83",
                    "#D9AAA2",
                    "#E8D9AE",
                    "#A7B7C5",
                    "#B9A8C9"
                ],

                borderWidth: 2,

                borderColor: "#FFFEFA"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false

        }

    });

}


// Display saved expenses when page loads

// MONTHLY BUDGET FEATURE


// Set budget
document.getElementById("setBudget").addEventListener("click", function() {

    let budgetInput = Number(document.getElementById("budgetAmount").value);

    if (budgetInput <= 0) {
        alert("Please enter a valid budget!");
        return;
    }

    monthlyBudget = budgetInput;

    localStorage.setItem("monthlyBudget", monthlyBudget);

    updateBudget();

    document.getElementById("budgetAmount").value = "";

});


// Update budget details
function updateBudget() {

    let currentMonth = new Date().getMonth();
    let currentYear = new Date().getFullYear();

    let monthlySpent = expenses.reduce(function(sum, expense) {

        let expenseDate = new Date(expense.date + "T00:00:00");

        if (
            expenseDate.getMonth() === currentMonth &&
            expenseDate.getFullYear() === currentYear
        ) {
            return sum + Number(expense.amount);
        }

        return sum;

    }, 0);

    let remaining = monthlyBudget - monthlySpent;
// Calculate budget usage percentage
let percentage = 0;

if (monthlyBudget > 0) {
    percentage = (monthlySpent / monthlyBudget) * 100;
}

// Update progress bar
let progress = document.getElementById("budgetProgress");

progress.style.width = Math.min(percentage, 100) + "%";

// Update percentage text
document.getElementById("budgetPercentage").textContent =
    percentage.toFixed(1) + "% used";

// Change color when budget is exceeded
if (percentage > 100) {
    progress.style.backgroundColor = "#D9AAA2";
} else {
    progress.style.backgroundColor = "#879B83";
}

    document.getElementById("budgetDisplay").textContent = monthlyBudget;

    document.getElementById("monthlySpent").textContent = monthlySpent;

    document.getElementById("remainingBudget").textContent = remaining;

    let message = document.getElementById("budgetMessage");

    if (monthlyBudget === 0) {

        message.textContent = "Set your monthly budget to get started!";

    } else if (remaining < 0) {

        message.textContent = "⚠️ You have exceeded your monthly budget!";

    } else {

        message.textContent = "Great! You are within your budget. 🌿";

    }

}


// Show saved budget when website loads
updateBudget();
// EXPORT EXPENSES TO CSV

document.getElementById("exportCSV").addEventListener("click", function() {

    let csvContent = "Expense Name,Amount,Category,Date\n";

    expenses.forEach(function(expense) {

        csvContent +=
            expense.name + "," +
            expense.amount + "," +
            expense.category + "," +
            expense.date + "\n";

    });

    let blob = new Blob([csvContent], {
        type: "text/csv"
    });

    let link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "SpendWise-Expenses.csv";

    link.click();

});
// DARK MODE TOGGLE

const darkModeToggle = document.getElementById("darkModeToggle");

darkModeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        darkModeToggle.textContent = "☀️ Light Mode";

    } else {

        darkModeToggle.textContent = "🌙 Dark Mode";

    }

});
// MONTHLY EXPENSE HISTORY

const historyMonth = document.getElementById("historyMonth");

// Select current month automatically
let today = new Date();

historyMonth.value =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");


// Calculate monthly expenses
function updateMonthlyHistory() {

    let selectedMonth = historyMonth.value;

    let historyTotal = expenses.reduce(function(sum, expense) {

        if (expense.date.startsWith(selectedMonth)) {
    return sum + Number(expense.amount);
}

return sum;
    }, 0);

    document.getElementById("historyTotal").textContent = historyTotal;

}


// Update when month changes
historyMonth.addEventListener("change", function() {

    updateMonthlyHistory();

});


// Show history when website loads
updateMonthlyHistory();
// SPENDING INSIGHTS

function updateSpendingInsights() {

    if (expenses.length === 0) {

        document.getElementById("highestCategory").textContent = "No data yet";
        document.getElementById("largestExpense").textContent = "No data yet";
        document.getElementById("averageExpense").textContent = "0";
        document.getElementById("spendingSummary").textContent =
            "Add expenses to see your spending insights.";

        return;
    }

    // Calculate category spending
    let categoryTotals = {};

    expenses.forEach(function(expense) {

        if (categoryTotals[expense.category]) {
            categoryTotals[expense.category] += Number(expense.amount);
        } else {
            categoryTotals[expense.category] = Number(expense.amount);
        }

    });

    // Find highest spending category
    let highestCategory = Object.keys(categoryTotals).reduce(function(a, b) {
        return categoryTotals[a] > categoryTotals[b] ? a : b;
    });

    document.getElementById("highestCategory").textContent =
        highestCategory + " (₹" + categoryTotals[highestCategory] + ")";


    // Find largest expense
    let largest = expenses.reduce(function(a, b) {
        return Number(a.amount) > Number(b.amount) ? a : b;
    });

    document.getElementById("largestExpense").textContent =
        largest.name + " (₹" + largest.amount + ")";


    // Calculate average expense
    let total = expenses.reduce(function(sum, expense) {
        return sum + Number(expense.amount);
    }, 0);

    let average = total / expenses.length;

    document.getElementById("averageExpense").textContent =
        average.toFixed(2);


    // Spending summary
    document.getElementById("spendingSummary").textContent =
        "You have recorded " + expenses.length +
        " expenses, with total spending of ₹" + total + ".";
}
// Display everything when page loads
displayExpenses();