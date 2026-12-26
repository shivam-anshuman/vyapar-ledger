
// DATABASE CONNECTION

const DB_NAME = "VyaparLedgerDB";
const DB_VERSION = 1;

function openDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = function(event) {

            const db = event.target.result;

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

        };

        request.onsuccess = function() {
            resolve(request.result);
        };

        request.onerror = function() {
            reject(request.error);
        };

    });

}


// SAVE CUSTOMER

async function addCustomer(customer) {

    const db = await openDatabase();

    return new Promise((resolve, reject) => {

        const transaction = db.transaction(
            "customers",
            "readwrite"
        );

        transaction.objectStore("customers").add(customer);

        transaction.oncomplete = function() {
            resolve(true);
        };

        transaction.onerror = function() {
            reject(transaction.error);
        };

    });

}


// GET ALL CUSTOMERS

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

        request.onsuccess = function() {
            resolve(request.result);
        };

        request.onerror = function() {
            reject(request.error);
        };

    });

}
