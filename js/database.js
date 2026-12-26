
/* ===== DATABASE CONNECTION ===== */

const DB_NAME = "VyaparLedgerDB";
const DB_VERSION = 2;

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = function(event) {

            const db = event.target.result;

            // CUSTOMERS STORE
            if (!db.objectStoreNames.contains("customers")) {

                const store = db.createObjectStore(
                    "customers",
                    {
                        keyPath: "id",
                        autoIncrement: true
                    }
                );

                store.createIndex("name", "name", {
                    unique: false
                });
            }

            // TRANSACTIONS STORE
            if (!db.objectStoreNames.contains("transactions")) {

                const store = db.createObjectStore(
                    "transactions",
                    {
                        keyPath: "id",
                        autoIncrement: true
                    }
                );

                store.createIndex("customerId", "customerId", {
                    unique: false
                });
            }
        };

        request.onsuccess = function() {

            const db = request.result;

            db.onversionchange = function() {
                db.close();
            };

            resolve(db);
        };

        request.onerror = function() {
            reject(request.error);
        };

        request.onblocked = function() {
            reject(new Error("Close other Vyapar Ledger tabs and retry."));
        };
    });
}


/* ===== SAVE CUSTOMER ===== */

async function addCustomer(customer) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            "customers",
            "readwrite"
        );

        transaction.objectStore("customers").add(customer);

        transaction.oncomplete = function() {
            db.close();
            resolve(true);
        };

        transaction.onabort = function() {
            db.close();
            reject(transaction.error);
        };
    });
}


/* ===== GET ALL CUSTOMERS ===== */

async function getCustomers() {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            "customers",
            "readonly"
        );

        const request = transaction
            .objectStore("customers")
            .getAll();

        transaction.oncomplete = function() {
            db.close();
            resolve(request.result);
        };

        transaction.onabort = function() {
            db.close();
            reject(transaction.error);
        };
    });
}


/* ===== SAVE TRANSACTION ===== */

async function addTransaction(data) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            "transactions",
            "readwrite"
        );

        transaction
            .objectStore("transactions")
            .add(data);

        transaction.oncomplete = function() {
            db.close();
            resolve(true);
        };

        transaction.onabort = function() {
            db.close();
            reject(transaction.error);
        };
    });
}


/* ===== GET CUSTOMER TRANSACTIONS ===== */

async function getCustomerTransactions(customerId) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            "transactions",
            "readonly"
        );

        const request = transaction
            .objectStore("transactions")
            .index("customerId")
            .getAll(customerId);

        transaction.oncomplete = function() {
            db.close();
            resolve(request.result);
        };

        transaction.onabort = function() {
            db.close();
            reject(transaction.error);
        };
    });
}
