const form = document.getElementById('form');
const message = document.getElementById('message');
const sender = document.getElementById('from');
const recipient = document.getElementById('to');
const theme = document.getElementById('theme');
const send = document.getElementById('send');
const preview = document.getElementById('preview');
const template = document.getElementById('template');
const cards = document.getElementById('cards');
const empty = document.getElementById('empty');
const clearButton = document.getElementById('clear');
const notice = document.getElementById('notice');

const key = 'pr4-postcards';
let historyList = [];

// Убираем лишние пробелы в начале и конце каждого поля.
function getData() {
    return {
        text: message.value.trim(),
        from: sender.value.trim(),
        to: recipient.value.trim(),
        theme: theme.value
    };
}

function makeCard(data) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.classList.add(data.theme);
    card.querySelector('.recipient').textContent = 'Кому: ' + (data.to || '…');
    card.querySelector('.wish').textContent = data.text || 'Твоё пожелание';
    card.querySelector('.author').textContent = 'От кого: ' + (data.from || '…');
    return card;
}

// Кнопка доступна, только если заполнены все три поля.
function updatePreview() {
    const data = getData();
    send.disabled = !data.text || !data.from || !data.to;
    preview.replaceChildren(makeCard(data));
}

function showHistory() {
    cards.replaceChildren();
    for (const data of historyList) {
        cards.append(makeCard(data));
    }
    empty.hidden = historyList.length > 0;
    clearButton.hidden = historyList.length === 0;
}

function loadHistory() {
    try {
        historyList = JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        notice.textContent = 'Не удалось загрузить историю из браузера.';
    }
    showHistory();
}

function saveHistory() {
    try {
        localStorage.setItem(key, JSON.stringify(historyList));
        notice.textContent = '';
    } catch {
        notice.textContent = 'Изменения видны только в этой вкладке: браузер не сохранил историю.';
    }
    showHistory();
}

form.addEventListener('input', updatePreview);
theme.addEventListener('change', updatePreview);

form.addEventListener('submit', function (event) {
    event.preventDefault();
    updatePreview();
    if (send.disabled) return;

    // Новую открытку ставим в начало истории.
    historyList.unshift(getData());
    saveHistory();
    form.reset();
    updatePreview();
});

clearButton.addEventListener('click', function () {
    if (confirm('Удалить все открытки из истории?')) {
        historyList = [];
        saveHistory();
    }
});

// Обновляем историю, если её изменили в другой вкладке.
window.addEventListener('storage', function (event) {
    if (event.key === key) loadHistory();
});

loadHistory();
updatePreview();
