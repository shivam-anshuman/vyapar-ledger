

// FORMAT MONEY
function formatMoney(paise) {
    return "₹" + (paise / 100).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// CALCULATE CUSTOMER BALANCE
function calculateBalance(customer, transactions) {

    let balance = customer.openingBalance || 0;

    let totalCredit = 0;
    let totalPayments = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "CREDIT") {
            balance += transaction.amount;
            totalCredit += transaction.amount;
        }

        if (transaction.type === "PAYMENT") {
            balance -= transaction.amount;
            totalPayments += transaction.amount;
        }

    });

    return {
        balance,
        totalCredit,
        totalPayments
    };
}


// DISPLAY ALL CUSTOMERS

// DISPLAY CUSTOMERS WITH SEARCH
async function renderCustomers() {

    const customers = await getCustomers();

    const list = document.getElementById("customer-list");
    const searchInput = document.getElementById("customer-search");

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    // Filter customers by name or phone
    const filteredCustomers = customers.filter(customer => {

        const name = (customer.name || "").toLowerCase();
        const phone = (customer.phone || "").toLowerCase();

        return name.includes(searchTerm) ||
               phone.includes(searchTerm);
    });

    list.replaceChildren();

    if (filteredCustomers.length === 0) {

        list.textContent = searchTerm
            ? "No matching customers found."
            : "No customers added yet.";

        await updateDashboard();
        return;
    }

    for (const customer of filteredCustomers) {

        const transactions =
            await getCustomerTransactions(customer.id);

        const totals = calculateBalance(customer, transactions);

        const card = document.createElement("div");

        card.className = "customer-card";

        const name = document.createElement("h4");
        name.textContent = customer.name;

        const phone = document.createElement("p");
        phone.textContent = customer.phone || "No phone number";

        const balance = document.createElement("p");
        balance.textContent =
            "Outstanding: " + formatMoney(totals.balance);

        card.append(name, phone, balance);

        card.addEventListener("click", function() {
            openCustomerLedger(customer.id);
        });

        list.appendChild(card);
    }

    // Dashboard always calculates ALL customers
    await updateDashboard();
}



// UPDATE TOTAL OUTSTANDING
async function updateDashboard() {

    const customers = await getCustomers();

    let total = 0;

    for (const customer of customers) {

        const transactions =
            await getCustomerTransactions(customer.id);

        total += calculateBalance(customer, transactions).balance;
    }

    document.getElementById("total-outstanding").textContent =
        formatMoney(total);
}


// OPEN INDIVIDUAL LEDGER

async function openCustomerLedger(customerId) {

    try {

        const customers = await getCustomers();
    

        selectedCustomer = customers.find(
            customer => customer.id === customerId
        );

        if (!selectedCustomer) {
            alert("Customer not found!");
            return;
        }

        // Hide dashboard sections
        document.getElementById("customer-section").hidden = true;

        document.querySelector(".actions").hidden = true;

        document.querySelector(".dashboard").hidden = true;

        // Show individual ledger
        document.getElementById("ledger-panel").hidden = false;

        // Display customer details
        document.getElementById("ledger-customer-name").textContent =
            selectedCustomer.name;

        document.getElementById("ledger-customer-phone").textContent =
            selectedCustomer.phone || "";

        await renderLedger();

    } catch (error) {

        console.error("LEDGER OPEN ERROR:", error);

        alert("Unable to open customer account.");

    }

}


// DISPLAY LEDGER
async function renderLedger() {

    const transactions =
        await getCustomerTransactions(selectedCustomer.id);

    const totals = calculateBalance(selectedCustomer, transactions);

    document.getElementById("ledger-balance").textContent =
        formatMoney(totals.balance);

    document.getElementById("total-credit").textContent =
        formatMoney(totals.totalCredit);

    document.getElementById("total-payments").textContent =
        formatMoney(totals.totalPayments);

    const list = document.getElementById("transaction-list");

    list.replaceChildren();

    if (transactions.length === 0) {

        list.textContent = "No transactions yet.";

        return;
    }

    transactions.sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    transactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = "transaction-item";

        const title = document.createElement("strong");

        title.textContent =
            transaction.type === "CREDIT"
                ? "Credit Sale / उधार बिक्री"
                : "Payment / भुगतान";

        const amount = document.createElement("p");

        amount.className =
            transaction.type === "CREDIT"
                ? "credit-amount"
                : "payment-amount";

        const sign =
            transaction.type === "CREDIT" ? "+" : "−";

        amount.textContent =
            sign + formatMoney(transaction.amount);

        const note = document.createElement("p");
        note.textContent = transaction.note || "";

        const date = document.createElement("small");
        date.textContent =
            new Date(transaction.date).toLocaleString("en-IN");

        item.append(title, amount, note, date);

        list.appendChild(item);

    });

}
