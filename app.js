
const BIN_ID = '6a23a978da38895dfe8fb480 '; // Замените на ваш BIN ID
const MASTER_KEY = '$2a$10$3whdTRLUEXlqXtsOmUR2Q.XmRd5tJqcbmwg9KSCE2UvBjjp.V.hFy'; // Только для теста! В продакшене лучше использовать Access Key с правами на update

const OPTIONS = [
    "Классический выпускной в школе",
    "Выпускной на природе / в парке",
    "Тематическая вечеринка (например, 90-е)",
    "Выпускной в ресторане / кафе"
];

let hasVoted = localStorage.getItem('hasVoted') === 'true';

async function getVotes() {
    try {
        const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            headers: { 'X-Master-Key': MASTER_KEY }
        });
        if (!res.ok) throw new Error('Не удалось загрузить данные');
        const data = await res.json();
        return data.record || { votes: [0,0,0,0], total: 0 };
    } catch (e) {
        console.error(e);
        return { votes: [0,0,0,0], total: 0 };
    }
}

async function submitVote(optionIndex) {
    if (hasVoted) {
        showMessage('Вы уже проголосовали!', 'error');
        return;
    }

    try {
        const current = await getVotes();

        current.votes[optionIndex] = (current.votes[optionIndex] || 0) + 1;
        current.total = (current.total || 0) + 1;

        const updateRes = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': MASTER_KEY
            },
            body: JSON.stringify(current)
        });

        if (!updateRes.ok) throw new Error('Не удалось сохранить голос');

        localStorage.setItem('hasVoted', 'true');
        hasVoted = true;
        showMessage('Спасибо! Ваш голос принят.', 'success');
        showCurrentResults(current);


        document.querySelectorAll('button').forEach(btn => btn.disabled = true);
    } catch (e) {
        console.error(e);
        showMessage('Ошибка при отправке голоса. Попробуйте позже.', 'error');
    }
}

function showMessage(text, type) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.className = `message ${type}`;
}

async function showCurrentResults(data) {
    const container = document.getElementById('current-results');
    if (!data || !data.votes) return;

    let html = `<strong>Текущие результаты (${data.total} голосов):</strong><br>`;
    OPTIONS.forEach((opt, i) => {
        const count = data.votes[i] || 0;
        const percent = data.total > 0 ? Math.round((count / data.total) * 100) : 0;
        html += `${opt}: ${count} (${percent}%)<br>`;
    });
    container.innerHTML = html;
}

async function initVoting() {
    const optionsContainer = document.getElementById('options');

    OPTIONS.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.textContent = option;
        btn.onclick = () => submitVote(index);
        if (hasVoted) btn.disabled = true;
        optionsContainer.appendChild(btn);
    });


    const currentData = await getVotes();
    showCurrentResults(currentData);

    setInterval(async () => {
        if (!hasVoted) {
            const data = await getVotes();
            showCurrentResults(data);
        }
    }, 5000);
}

initVoting();