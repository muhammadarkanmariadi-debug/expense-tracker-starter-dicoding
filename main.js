/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 * Tulis seluruh kode JavaScript kamu di sini.
 */

let transactions = [];
const STORAGE_KEY = 'EXPENSE_TRACKER_DATA';
let editingId = null;

function generateId() {
  return +new Date();
}

/**
 * ========================================================
 * Kriteria 1: Memanipulasi DOM untuk Form dan Daftar Transaksi
 * ========================================================
 */
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');

const transactionForm = document.getElementById('transactionForm');
const titleInput = document.getElementById('transactionFormTitleInput');
const amountInput = document.getElementById('transactionFormAmountInput');
const dateInput = document.getElementById('transactionFormDateInput');
const typeSelect = document.getElementById('transactionFormTypeSelect');
const submitBtn = document.querySelector('[data-testid="transactionFormSubmitButton"]');

const balanceAmount = document.querySelector('.tracker-summary__balance-amount');
const incomeAmount = document.querySelector('.tracker-summary__stat-amount--income');
const expenseAmount = document.querySelector('.tracker-summary__stat-amount--expense');

const searchInput = document.getElementById('searchTransactionFormTitleInput');
const searchForm = document.getElementById('searchTransactionForm');

function renderTransactions() {
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  const searchQuery = searchInput.value.toLowerCase();
  
  const filteredTransactions = transactions.filter(transaction => 
    transaction.title.toLowerCase().includes(searchQuery)
  );

  filteredTransactions.forEach(transaction => {
    const transactionItem = document.createElement('div');
    transactionItem.setAttribute('data-testid', 'transactionItem');
    transactionItem.classList.add('tracker-transaction-item');
    transactionItem.style.display = 'block';
    
    const h3 = document.createElement('h3');
    h3.setAttribute('data-testid', 'transactionItemTitle');
    h3.textContent = transaction.title;
    h3.classList.add('tracker-transaction-item__title');

    const pAmount = document.createElement('p');
    pAmount.setAttribute('data-testid', 'transactionItemAmount');
    pAmount.textContent = `Nominal: Rp${transaction.amount}`;
    pAmount.classList.add('tracker-transaction-item__amount');
    if (transaction.type === 'income') {
      pAmount.classList.add('tracker-transaction-item__amount--income');
    } else {
      pAmount.classList.add('tracker-transaction-item__amount--expense');
    }

    const pDate = document.createElement('p');
    pDate.setAttribute('data-testid', 'transactionItemDate');
    pDate.textContent = `Tanggal: ${transaction.date}`;
    pDate.classList.add('tracker-transaction-item__date');

    const pType = document.createElement('p');
    pType.setAttribute('data-testid', 'transactionItemType');
    pType.textContent = `Tipe: ${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}`;
    pType.classList.add('tracker-transaction-item__date');

    const actionDiv = document.createElement('div');
    actionDiv.classList.add('tracker-transaction-item__actions');

    const editTypeBtn = document.createElement('button');
    editTypeBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
    editTypeBtn.textContent = 'Ubah Tipe';
    editTypeBtn.classList.add('tracker-transaction-item__btn');
    editTypeBtn.addEventListener('click', () => {
      transaction.type = transaction.type === 'income' ? 'expense' : 'income';
      saveData();
    });

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.classList.add('tracker-transaction-item__btn');
    editBtn.addEventListener('click', () => {
      titleInput.value = transaction.title;
      amountInput.value = transaction.amount;
      dateInput.value = transaction.date;
      typeSelect.value = transaction.type;
      editingId = transaction.id;
      submitBtn.textContent = 'Simpan Perubahan';
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
    deleteBtn.textContent = 'Hapus';
    deleteBtn.classList.add('tracker-transaction-item__btn');
    deleteBtn.addEventListener('click', () => {
      transactions = transactions.filter(t => t.id !== transaction.id);
      saveData();
    });

    actionDiv.appendChild(editTypeBtn);
    actionDiv.appendChild(editBtn);
    actionDiv.appendChild(deleteBtn);

    transactionItem.appendChild(h3);
    transactionItem.appendChild(pAmount);
    transactionItem.appendChild(pDate);
    transactionItem.appendChild(pType);
    transactionItem.appendChild(actionDiv);

    if (transaction.type === 'income') {
      incomeList.appendChild(transactionItem);
    } else {
      expenseList.appendChild(transactionItem);
    }
  });
}

transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;
  const type = typeSelect.value;

  if (!title) {
    alert('Judul tidak boleh kosong!');
    return;
  }
  if (amount < 1) {
    alert('Nominal harus lebih dari 0!');
    return;
  }

  if (editingId !== null) {
    const transactionIndex = transactions.findIndex(t => t.id === editingId);
    if (transactionIndex !== -1) {
      transactions[transactionIndex] = {
        ...transactions[transactionIndex],
        title,
        amount,
        date,
        type
      };
    }
    editingId = null;
    submitBtn.textContent = 'Simpan';
  } else {
    const newTransaction = {
      id: generateId(),
      title,
      amount,
      date,
      type
    };
    transactions.push(newTransaction);
  }

  transactionForm.reset();
  saveData();
});

function updateDashboard() {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const balance = totalIncome - totalExpense;

  balanceAmount.textContent = `Rp ${balance}`;
  incomeAmount.textContent = `Rp ${totalIncome}`;
  expenseAmount.textContent = `Rp ${totalExpense}`;
}

/**
 * ========================================================
 * Kriteria 2: Mengelola Penyimpanan Data (Web Storage API)
 * ========================================================
 */
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  document.dispatchEvent(new Event('transaction:updated'));
}

function loadData() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  if (serializedData) {
    transactions = JSON.parse(serializedData);
  }
  document.dispatchEvent(new Event('transaction:updated'));
}

document.addEventListener('transaction:updated', () => {
  renderTransactions();
  updateDashboard();
});

/**
 * ========================================================
 * Kriteria 3: Fitur Interaktif (Pindah Kategori dan Pencarian)
 * ========================================================
 */
searchInput.addEventListener('input', () => {
  renderTransactions();
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
});

document.addEventListener('DOMContentLoaded', () => {
  loadData();
});