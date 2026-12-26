
const addButton = document.getElementById("add-customer");
const form = document.getElementById("customer-form");
const saveButton = document.getElementById("save-customer");
const cancelButton = document.getElementById("cancel-customer");


// CUSTOMER FORM
addButton.addEventListener("click", function() {
    form.hidden = false;
});

cancelButton.addEventListener("click", function() {
    form.hidden = true;
});


// SAVE CUSTOMER
saveButton.addEventListener("click", async function() {

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();

    const balanceInput = document.getElementById("opening-balance").value;
    const balance = balanceInput === "" ? 0 : Number(balanceInput);

    if (!name) {
        alert("Please enter customer name!");
        return;
    }

    if (!Number.isFinite(balance) || balance < 0) {
        alert("Enter a valid opening balance!");
        return;
    }

    saveButton.disabled = true;

    try {

        await addCustomer({
            name,
            phone,
            address,
            openingBalance: Math.round(balance * 100),
            createdAt: new Date().toISOString()
        });

        alert("Customer saved successfully!");

        document.getElementById("customer-name").value = "";
        document.getElementById("customer-phone").value = "";
        document.getElementById("customer-address").value = "";
        document.getElementById("opening-balance").value = "";

        form.hidden = true;

        await renderCustomers();

    } catch(error) {

        console.error("CUSTOMER ERROR:", error);
        alert("Unable to save customer: " + error.message);

    } finally {
        saveButton.disabled = false;
    }

});


// BACK TO CUSTOMER LIST

document.getElementById("back-to-customers")
.addEventListener("click", async function() {

    document.getElementById("ledger-panel").hidden = true;

    document.getElementById("customer-section").hidden = false;

    document.querySelector(".actions").hidden = false;

    document.querySelector(".dashboard").hidden = false;

    selectedCustomer = null;

    await renderCustomers();

});


// OPEN CREDIT FORM
let transactionType = "";

document.getElementById("add-credit")
.addEventListener("click", function() {

    transactionType = "CREDIT";

    document.getElementById("transaction-heading").textContent =
        "Add Credit Sale / उधार बिक्री";

    document.getElementById("transaction-form").hidden = false;

});


// OPEN PAYMENT FORM
document.getElementById("add-payment")
.addEventListener("click", function() {

    transactionType = "PAYMENT";

    document.getElementById("transaction-heading").textContent =
        "Record Payment / भुगतान दर्ज करें";

    document.getElementById("transaction-form").hidden = false;

});


// CANCEL TRANSACTION
document.getElementById("cancel-transaction")
.addEventListener("click", function() {

    document.getElementById("transaction-form").hidden = true;

    document.getElementById("transaction-amount").value = "";
    document.getElementById("transaction-note").value = "";

});


// SAVE TRANSACTION
document.getElementById("save-transaction")
.addEventListener("click", async function() {

    if (!selectedCustomer || !transactionType) {
        alert("Please select a customer first.");
        return;
    }

    const amountInput =
        document.getElementById("transaction-amount").value;

    const amount = Number(amountInput);

    const note =
        document.getElementById("transaction-note").value.trim();

    if (
        amountInput.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Enter a valid transaction amount.");
        return;
    }

    const button = document.getElementById("save-transaction");
    button.disabled = true;

    try {

        await addTransaction({

            customerId: selectedCustomer.id,

            type: transactionType,

            amount: Math.round(amount * 100),

            note: note,

            date: new Date().toISOString()

        });

        alert("Transaction saved successfully!");

        document.getElementById("transaction-amount").value = "";
        document.getElementById("transaction-note").value = "";

        document.getElementById("transaction-form").hidden = true;

        await renderLedger();

    } catch(error) {

        console.error("TRANSACTION ERROR:", error);

        alert("Unable to save transaction: " + error.message);

    } finally {

        button.disabled = false;

    }

});


// INITIAL LOAD
renderCustomers().catch(error => {
    console.error("INITIAL LOAD ERROR:", error);
});
document.getElementById("customer-search")
    .addEventListener("input", () => {
        renderCustomers();
    });