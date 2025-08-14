const atmScreen = document.getElementById("atm-screen");
const infoDisplay = document.getElementById("atm-information");
const menuDisplay = document.getElementById("atm-menu");
const atmCard = document.getElementById("atm-card");
const cardInsertionSlot = document.getElementById("card-slot");
const cashOutputSlot = document.getElementById("money-slot");
const illustrationContainer = document.getElementById("illustration");
const illustrationImage = document.getElementById("illustration-img");

const beepSound = new Audio("beep.wav");
let cashImageFile = "100000.jpg";

const correctPin = "1234";
let atmState = "insertCard";
let userInput = "";
let accountBalance = 5000000;
let transferRecipient = "";
let withdrawalAmount = "";

const ATM_MESSAGES = {
    confirmAnotherTransaction: `APAKAH ANDA INGIN MELAKUKAN TRANSAKSI LAIN ?<br><br>SALDO ANDA<br>Rp `,
    selectTransaction: `SILAKAN MEMILIH TRANSAKSI<br><br>UNTUK MEMBATALKAN TRANSAKSI<br>TEKAN 'CANCEL'\n`,
    insertCardPrompt: `SILAHKAN MEMASUKKAN KARTU ANDA<br>----------------<br>PLEASE INSERT YOUR CARD`,
    processingCard: `SILAHKAN TUNGGU<br><br>KARTU ANDA SEDANG DIPROSES`,
    withdrawalNotice: `TRANSAKSI TUNAI INI TIDAK MENGELUARKAN STRUK<br>SILAKAN MEMILIH JUMLAH UANG UNTUK MEMBATALKAN TRANSAKSI<br>TEKAN 'CANCEL'\n`,
    chooseBanknote: `SILAKAN MEMILIH PECAHAN UANG YANG DIINGINKAN`,
    ejectCardPrompt: `SILAHKAN MENGAMBIL KARTU ANDA DAN MOHON MENUNGGU SAMPAI UANG ANDA KELUAR`,
    withdrawalFailed: `NOMINAL TIDAK VALID ATAU SALDO TIDAK CUKUP<br><br>SILAHKAN MASUKKAN NOMINAL YANG SESUAI`,
    enterWithdrawalAmount: `SILAHKAN MEMASUKKAN JUMLAH UANG YANG DIINGINKAN`,
    enterPinPrompt: `SILAHKAN MEMASUKKAN PIN ANDA<br>UNTUK MEMBATALKAN TRANSAKSI<br>TEKAN 'CANCEL'\n`,
    incorrectPin: "PIN salah!\nMasukkan PIN:",
    takeCash: `SILAHKAN MENGAMBIL UANG ANDA<br><br>ATM BCA TIDAK MENCETAK STRUK UNTUK TRANSAKSI INI`,
    showBalancePrompt: `ATM BCA TIDAK MENCETAK STRUK UNTUK TRANSAKSI INI<br><br>APAKAH ANDA INGIN SISA SALDO ANDA DITAMPILKAN SETELAH TRANSAKSI ?`,
    balanceDisplay: `SALDO ANDA<br>Rp `,
    takeCardPrompt: `SILAHKAN MENGAMBIL KARTU ANDA`
};

const MAIN_MENU_OPTIONS = [
    ["< SETORAN TUNAI", ""],
    ["< PENARIKAN TUNAI/TRANSAKSI LAINNYA", ""]
];

const WITHDRAWAL_MENU_OPTIONS = [
    ["< Rp 100.000", "Rp 1.500.000 >"],
    ["< Rp 500.000", "Rp 2.000.000 >"],
    ["< Rp 1.000.000", "Rp 2.500.000 >"],
    ["< DAFTAR E-BANKING", "TRANSAKSI LAINNYA >"]
];

const OTHER_TRANSACTIONS_MENU = [
    ["< INFORMASI", "PEMBAYARAN >"],
    ["< PENARIKAN TUNAI", "GANTI PIN >"],
    ["< TRANSFER", "FLAZZ >"],
    ["< VOUCHER ISI ULANG", "PEMBELIAN >"]
];

const BACK_BUTTON = [
    ["", "KEMBALI >"]
];

const CONFIRMATION_BUTTONS = [
    ["", "IYA >"],
    ["", "TIDAK >"]
];

const TRANSACTION_CONFIRM_BUTTONS = [
    ["", "BENAR >"],
    ["", "SALAH >"]
];

const BANKNOTE_OPTIONS = [
    ["< 50.000", ""],
    ["< DIUTAMAKAN 100.000", ""]
];

const CARDLESS_TRANSACTION_BUTTON = [
    ["", "TRANSAKSI TANPA KARTU >"]
];

const SHOW_BALANCE_OPTIONS = [
    ["", "TAMPILKAN SALDO >"],
    ["", "JANGAN TAMPILKAN SALDO >"]
];

function updateATMDisplay(content, menuOptions = []) {
    console.log(userInput);
    beepSound.currentTime = 0;
    beepSound.play();
    infoDisplay.innerHTML = "";
    menuDisplay.innerHTML = "";
    if (atmState === "insertCard") {
        showIllustrationImage("insert-card.jpeg");
    } else if (atmState === "enterPIN") {
        if (content.includes("*")) {
            hideIllustrationImage();
        } else {
            showIllustrationImage("enterpin.jpg");
        }
    } else {
        hideIllustrationImage();
    }
    if (typeof content === "string") {
        infoDisplay.innerHTML = content;
        if (menuOptions.length > 0) {
            buildMenuLayout(menuOptions);
        }
    }
}

function showIllustrationImage(imageUrl) {
    illustrationContainer.classList.add("show");
    illustrationContainer.classList.remove("hidden");
    illustrationImage.src = imageUrl;
}

function hideIllustrationImage() {
    illustrationContainer.classList.add("hidden");
    illustrationContainer.classList.remove("show");
}

function buildMenuLayout(menuOptions) {
    menuOptions.forEach(([leftOption, rightOption]) => {
        let menuLine = document.createElement("div");
        menuLine.className = "menu-line";

        let leftSpan = document.createElement("span");
        leftSpan.textContent = leftOption;
        leftSpan.onclick = () => processMenuSelection(leftOption.trim());

        let rightSpan = document.createElement("span");
        rightSpan.textContent = rightOption;
        rightSpan.onclick = () => processMenuSelection(rightOption.trim());

        menuLine.appendChild(leftSpan);
        menuLine.appendChild(rightSpan);
        menuDisplay.appendChild(menuLine);
    });
}

function processMenuSelection(selection) {
    if (selection.includes("INFORMASI")) {
        atmState = "confirmAnotherTransaction";
        updateATMDisplay(ATM_MESSAGES.confirmAnotherTransaction + `${accountBalance.toLocaleString()}`, CONFIRMATION_BUTTONS);
    } else if (selection.includes("PENARIKAN TUNAI")) {
        confirmBanknoteSelection();
    } else if (atmState === "withdrawMenu" && selection.includes("TRANSAKSI LAINNYA")) {
        atmState = "otherTransactionsMenu";
        updateATMDisplay(ATM_MESSAGES.selectTransaction, OTHER_TRANSACTIONS_MENU);
    } else if (atmState === "withdrawMenu" && selection.includes("000")) {
        withdrawalAmount = parseInt(selection.replace(/[^\d]/g, ''), 10);
        processWithdrawal(withdrawalAmount);
    } else if (atmState === "customWithdraw" || selection.includes("TAMPILKAN SALDO")) {
        handleCustomWithdrawal(selection);
    } else if (selection.includes("KEMBALI")) {
        if (atmState === "cardlessMenu") {
            atmState = "insertCard";
            updateATMDisplay(ATM_MESSAGES.insertCardPrompt, CARDLESS_TRANSACTION_BUTTON);
        } else {
            displayMainMenu();
        }
    } else if (atmState === "confirmAnotherTransaction") {
        if (selection.includes("IYA")) {
            displayMainMenu();
        } else {
            ejectCard("transactionCompleted");
        }
    } else {
        atmState = "menuSelected";
        updateATMDisplay(`ANDA MEMILIH: ${selection}`, BACK_BUTTON);
        if (selection.includes("TANPA KARTU")) {
            atmState = "cardlessMenu";
        }
    }
}

function displayMainMenu() {
    atmState = "mainMenu";
    updateATMDisplay(ATM_MESSAGES.selectTransaction, MAIN_MENU_OPTIONS);
}

function displayWithdrawMenu() {
    atmState = "withdrawMenu";
    updateATMDisplay(ATM_MESSAGES.withdrawalNotice, WITHDRAWAL_MENU_OPTIONS);
}

function confirmBanknoteSelection() {
    if (atmState === "otherTransactionsMenu") {
        atmState = "customWithdraw";
        userInput = "";
        updateATMDisplay(ATM_MESSAGES.chooseBanknote, BANKNOTE_OPTIONS);
    } else {
        displayWithdrawMenu();
    }
}

function processWithdrawal(amount, delay = 10) {
    if (amount <= accountBalance) {
        accountBalance -= amount;
        atmState = "takeCard";
        atmCard.classList.remove("inserted");
        atmCard.classList.add("eject");
        setTimeout(() => {
            updateATMDisplay(ATM_MESSAGES.ejectCardPrompt);
        }, delay);
    } else {
        updateATMDisplay("SALDO TIDAK CUKUP", BACK_BUTTON);
    }
}

function handleCustomWithdrawal(selection) {
    if (selection.includes("BENAR")) {
        if (parseInt(userInput) % parseInt(cashImageFile.replace(/\D/g, '')) === 0) {
            updateATMDisplay(ATM_MESSAGES.showBalancePrompt, SHOW_BALANCE_OPTIONS);
        } else {
            updateATMDisplay(ATM_MESSAGES.withdrawalFailed);
            setTimeout(() => {
                ejectCard("withdrawalFailed");
            }, 2000);
        }
    } else if (selection.includes("SALAH")) {
        userInput = "";
        updateATMDisplay(userInput, TRANSACTION_CONFIRM_BUTTONS);
    } else if (selection.includes("TAMPILKAN SALDO")) {
        const amount = parseInt(userInput);
        if (amount > 0 && amount <= accountBalance) {
            if (selection.includes("JANGAN")) {
                processWithdrawal(amount);
                updateATMDisplay(ATM_MESSAGES.ejectCardPrompt);
            } else {
                const remainingBalance = accountBalance - amount;
                processWithdrawal(amount, 3000);
                updateATMDisplay(ATM_MESSAGES.balanceDisplay + `${remainingBalance.toLocaleString()}`);
            }
        } else {
            updateATMDisplay(ATM_MESSAGES.withdrawalFailed);
        }
    } else {
        if (selection.includes("50")) {
            cashImageFile = "50000.jpg";
        } else {
            cashImageFile = "100000.jpg";
        }
        updateATMDisplay(ATM_MESSAGES.enterWithdrawalAmount, TRANSACTION_CONFIRM_BUTTONS);
    }
}

function ejectCard(reason = "") {
    atmCard.classList.remove("inserted");
    atmCard.classList.add("eject");
    updateATMDisplay("MENGELUARKAN KARTU...");
    updateATMDisplay(ATM_MESSAGES.takeCardPrompt);
    atmState = reason || "takeCard";
}

// Fungsi render tumpukan gambar uang
function renderCashStack(container, amount, denomination) {
    const denomValue = parseInt(denomination.replace(/\D/g, ''));
    const stackCount = Math.floor(amount / denomValue);

    const maxStack = 20;
    const displayCount = Math.min(stackCount, maxStack);

    container.innerHTML = ''; // Kosongkan dulu

    for (let i = 0; i < displayCount; i++) {
        const img = document.createElement('img');
        img.src = cashImageFile; // sumber gambar sesuai nominal
        img.className = 'money stack';
        img.style.setProperty('--stack-offset', i);
        container.appendChild(img);
    }

    if(stackCount > maxStack) {
        const moreText = document.createElement('div');
        moreText.className = 'stack-more';
        moreText.textContent = `+${stackCount - maxStack} LEMBAR LAGI`;
        container.appendChild(moreText);
    }
    userInput = "";
    withdrawalAmount = "";
}

// Event klik slot kartu di bagian ambil uang dengan render tumpukan
cardInsertionSlot.addEventListener("click", () => {
    if (atmState === "insertCard") {
        atmCard.classList.add("inserted");
        atmCard.classList.remove("taken");
        userInput = "";
        withdrawalAmount = "";
        updateATMDisplay(ATM_MESSAGES.processingCard);
        setTimeout(() => {
            atmState = "enterPIN";
            updateATMDisplay(ATM_MESSAGES.enterPinPrompt);
        }, 3000);
    } else if (atmState === "takeCard") {
        atmCard.classList.add("taken");
        atmCard.classList.remove("eject");
        updateATMDisplay(ATM_MESSAGES.takeCash);

        // Gunakan userInput untuk nominal, fallback ke accountBalance jika kosong
        const nominal = withdrawalAmount || parseInt(userInput);
        renderCashStack(cashOutputSlot, nominal, cashImageFile);

        setTimeout(() => {
            cashOutputSlot.querySelectorAll('.money.stack').forEach(img => img.classList.add("show"));
        }, 3000);

        // Klik di area money-slot untuk ambil uang dan lanjutkan
        cashOutputSlot.onclick = () => {
            cashOutputSlot.innerHTML = "";
            cashImageFile = "100000.jpg";

            updateATMDisplay("TERIMA KASIH");
            setTimeout(() => {
                atmState = "insertCard";
                updateATMDisplay(ATM_MESSAGES.insertCardPrompt, CARDLESS_TRANSACTION_BUTTON);
            }, 2000);
        };
    } else if (["withdrawalFailed", "cancel", "transactionCompleted"].includes(atmState)) {
        atmCard.classList.add("taken");
        atmCard.classList.remove("eject");
        updateATMDisplay("TERIMA KASIH");
        setTimeout(() => {
            atmState = "insertCard";
            updateATMDisplay(ATM_MESSAGES.insertCardPrompt, CARDLESS_TRANSACTION_BUTTON);
        }, 2000);
    }
});


document.querySelectorAll(".keypad button").forEach(button => {
    button.addEventListener("click", () => {
        const keyValue = button.textContent;

        beepSound.currentTime = 0;
        beepSound.play();

        if (button.classList.contains("cancel")) {
            ejectCard("cancel");
            return;
        }
        if (button.classList.contains("correction")) {
            userInput = userInput.slice(0, -1);
            if (atmState === "enterPIN") {
                updateATMDisplay("*".repeat(userInput.length) || ATM_MESSAGES.enterPinPrompt);
            } else if (atmState === "customWithdraw") {
                const formattedAmount = "Rp. " + userInput.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                updateATMDisplay(formattedAmount || ATM_MESSAGES.enterWithdrawalAmount, TRANSACTION_CONFIRM_BUTTONS);
            }
            return;
        }
        if (button.classList.contains("confirm")) {
            if (atmState === "enterPIN") {
                if (userInput === correctPin) {
                    displayMainMenu();
                } else {
                    updateATMDisplay(ATM_MESSAGES.incorrectPin);
                    userInput = "";
                }
            }
            return;
        }
        if (/^[0-9]$/.test(keyValue)) {
            userInput += keyValue;
            if (atmState === "enterPIN") {
                updateATMDisplay("*".repeat(userInput.length));
            } else if (atmState === "customWithdraw") {
                const formattedAmount = "Rp. " + userInput.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                updateATMDisplay(formattedAmount, TRANSACTION_CONFIRM_BUTTONS);
            }
        }
    });
});
