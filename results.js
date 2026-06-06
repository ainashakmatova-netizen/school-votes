// results.js
const BIN_ID = '6a23a978da38895dfe8fb480';
const MASTER_KEY = '$2a$10$3whdTRLUEXlqXtsOmUR2Q.XmRd5tJqcbmwg9KSCE2UvBjjp.V.hFy';

let chartInstance = null;

async function getVotes() {
    try {
        const res = await fetch(`https://api.jsonbin.io/v3/b/${BIN_ID}`, {
            headers: { 'X-Master-Key': MASTER_KEY }
        });
        const data = await res.json();
        return data.record || { votes: [0,0,0,0], total: 0 };
    } catch (e) {
        console.error(e);
        return { votes: [0,0,0,0], total: 0 };
    }
}

function updateChart(data) {
    const ctx = document.getElementById('chart');

    if (chartInstance) {
        chartInstance.data.datasets[0].data = data.votes;
        chartInstance.update();
    } else {
        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [
                    "Классический в школе",
                    "На природе",
                    "Тематическая вечеринка",
                    "В ресторане"
                ],
                datasets: [{
                    label: 'Голоса',
                    data: data.votes,
                    backgroundColor: [
                        '#4f46e5', '#7c3aed', '#ec4899', '#f43f5e'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1, font: { size: 14 } }
                    },
                    x: {
                        ticks: { font: { size: 13 } }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: { backgroundColor: '#1e2937' }
                }
            }
        });
    }
}

function updatePercentages(data) {
    const container = document.getElementById('percentages');
    container.innerHTML = '';

    const options = [
        "Классический выпускной в школе",
        "Выпускной на природе",
        "Тематическая вечеринка",
        "Выпускной в ресторане"
    ];

    options.forEach((opt, i) => {
        const count = data.votes[i] || 0;
        const percent = data.total > 0 ? Math.round((count / data.total) * 100) : 0;

        const div = document.createElement('div');
        div.className = 'percent-item';
        div.innerHTML = `
            <strong>${opt}</strong><br>
            ${count} голосов — <span style="color:#4f46e5">${percent}%</span>
        `;
        container.appendChild(div);
    });
}

async function updateResults() {
    const data = await getVotes();

    document.getElementById('total-votes').textContent =
        `Проголосовало: ${data.total} учеников`;

    updateChart(data);
    updatePercentages(data);
}

async function initResults() {
    await updateResults();
    setInterval(updateResults, 3000);
}

initResults();