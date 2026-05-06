// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
}

// Load saved theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
}

// Section Navigation
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
        section.classList.add('hidden');
    });

    // Show selected section
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
        section.classList.remove('hidden');
        window.scrollTo(0, 0);

        // Initialize section-specific content
        if (sectionId === 'players') {
            loadPlayers();
        } else if (sectionId === 'comparison') {
            populateComparisonSelects();
        } else if (sectionId === 'formation') {
            initializeFormation();
        }
    }
}

// Banner Maker
function updateBanner() {
    const canvas = document.getElementById('bannerCanvas');
    const ctx = canvas.getContext('2d');
    const bgColor = document.getElementById('bgColor').value;
    const text = document.getElementById('bannerText').value;
    const textColor = document.getElementById('textColor').value;
    const fontSize = document.getElementById('fontSize').value;

    // Clear canvas
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add gradient overlay
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, bgColor);
    gradient.addColorStop(1, adjustColor(bgColor, -30));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add decorative elements
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, canvas.height / 2);
    ctx.lineTo(canvas.width - 20, canvas.height / 2);
    ctx.stroke();

    // Draw text
    ctx.fillStyle = textColor;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
}

function adjustColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) + amt);
    const G = Math.max(0, (num >> 8 & 0x00FF) + amt);
    const B = Math.max(0, (num & 0x0000FF) + amt);
    return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
}

function downloadBanner() {
    const canvas = document.getElementById('bannerCanvas');
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'lfc-banner.png';
    link.click();
}

// Initialize banner on load
window.addEventListener('load', () => {
    updateBanner();
});

// What If Toggle
function toggleWhatIfDetails(index) {
    const cards = document.querySelectorAll('.whatif-card');
    const details = cards[index].querySelector('.whatif-details');
    details.classList.toggle('hidden');
}

// Player Database
function loadPlayers() {
    const playerGrid = document.getElementById('playerGrid');
    playerGrid.innerHTML = '';

    let playersToShow = playersData;
    const era = document.getElementById('playerEra')?.value;
    const search = document.getElementById('playerSearch')?.value.toLowerCase();

    if (era) {
        playersToShow = playersToShow.filter(p => p.era === era);
    }
    if (search) {
        playersToShow = playersToShow.filter(p =>
            p.name.toLowerCase().includes(search) ||
            p.position.toLowerCase().includes(search)
        );
    }

    playersToShow.forEach((player, index) => {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.onclick = () => showPlayerDetails(index);
        card.innerHTML = `
            <div class="player-image">${player.emoji}</div>
            <div class="player-info">
                <h3>${player.name}</h3>
                <div class="position">${player.position}</div>
                <div class="era">${player.era === 'current' ? '2024/25' : player.era === 'recent' ? '2010-2024' : 'Pre-2010'}</div>
            </div>
        `;
        playerGrid.appendChild(card);
    });
}

function filterPlayers() {
    loadPlayers();
}

function showPlayerDetails(index) {
    const player = playersData[index];
    const modal = document.getElementById('playerModal');
    const details = document.getElementById('playerDetails');

    details.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <div style="font-size: 5rem; margin-bottom: 1rem;">${player.emoji}</div>
            <h2>${player.name}</h2>
            <p style="color: var(--primary); font-size: 1.1rem; font-weight: bold;">${player.position} | ${player.nationalTeam}</p>
        </div>

        <table class="stats-table">
            <tr>
                <td>Years at LFC:</td>
                <td>${player.yearsAtLFC}</td>
            </tr>
            <tr>
                <td>Appearances:</td>
                <td>${player.appearances}</td>
            </tr>
            <tr>
                <td>Goals:</td>
                <td>${player.goals}</td>
            </tr>
            <tr>
                <td>Assists:</td>
                <td>${player.assists}</td>
            </tr>
            <tr>
                <td>Trophies Won:</td>
                <td>${player.trophies.join(', ')}</td>
            </tr>
        </table>

        <div class="story">
            <h3 style="color: var(--primary); margin-top: 0;">The Story</h3>
            <p>${player.story}</p>
        </div>
    `;

    modal.classList.remove('hidden');
}

function closePlayerModal() {
    document.getElementById('playerModal').classList.add('hidden');
}

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('playerModal');
    if (e.target === modal) {
        modal.classList.add('hidden');
    }
});

// Formation Simulator
function initializeFormation() {
    populateSquadList();
    setFormation('4-3-3');
}

function setFormation(formation) {
    document.querySelectorAll('.formation-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const pitch = document.getElementById('formationPitch');
    pitch.innerHTML = '<div class="pitch-line pitch-center"></div>';

    const formations = {
        '4-3-3': [1, 4, 3, 3],
        '4-2-3-1': [1, 4, 2, 3, 1],
        '3-5-2': [1, 3, 5, 2],
        '5-3-2': [1, 5, 3, 2]
    };

    const positions = formations[formation];
    const pitchHeight = pitch.offsetHeight;
    const pitchWidth = pitch.offsetWidth;

    let currentY = 0;
    let rowIndex = 0;

    positions.forEach((count, idx) => {
        if (idx === 0) return; // Skip keeper

        const rowHeight = pitchHeight / (positions.length - 1);
        currentY = rowIndex * rowHeight + rowHeight / 2;
        rowIndex++;

        for (let i = 0; i < count; i++) {
            const x = (pitchWidth / (count + 1)) * (i + 1);
            const player = document.createElement('div');
            player.className = 'formation-player';
            player.innerHTML = `
                <div style="
                    position: absolute;
                    left: ${x}px;
                    top: ${currentY}px;
                    transform: translate(-50%, -50%);
                    width: 40px;
                    height: 40px;
                    background: var(--primary);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 12px;
                    font-weight: bold;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                    border: 2px solid white;
                ">P</div>
            `;
            pitch.appendChild(player);
        }
    });
}

function populateSquadList() {
    const squadPlayers = document.getElementById('squadPlayers');
    squadPlayers.innerHTML = '';

    const currentSquad = playersData.filter(p => p.era === 'current').slice(0, 11);
    currentSquad.forEach(player => {
        const item = document.createElement('div');
        item.className = 'squad-item';
        item.draggable = true;
        item.innerHTML = `${player.emoji} ${player.name} <small>(${player.position})</small>`;
        squadPlayers.appendChild(item);
    });
}

// Player Comparison
function populateComparisonSelects() {
    const select1 = document.getElementById('player1');
    const select2 = document.getElementById('player2');

    select1.innerHTML = '<option value="">Select Player</option>';
    select2.innerHTML = '<option value="">Select Player</option>';

    playersData.forEach((player, index) => {
        const option1 = document.createElement('option');
        option1.value = index;
        option1.textContent = `${player.name} (${player.position})`;
        select1.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = index;
        option2.textContent = `${player.name} (${player.position})`;
        select2.appendChild(option2);
    });
}

function updateComparison() {
    const player1Index = document.getElementById('player1').value;
    const player2Index = document.getElementById('player2').value;
    const result = document.getElementById('comparisonResult');

    if (player1Index === '' || player2Index === '') {
        result.classList.add('hidden');
        return;
    }

    const player1 = playersData[player1Index];
    const player2 = playersData[player2Index];

    document.getElementById('card1').innerHTML = `
        <div style="text-align: center; margin-bottom: 1rem;">
            <div style="font-size: 3rem; margin-bottom: 0.5rem;">${player1.emoji}</div>
            <h3>${player1.name}</h3>
            <p style="color: var(--primary); font-size: 0.9rem;">${player1.position}</p>
        </div>
        <table class="stats-table">
            <tr><td>Appearances</td><td>${player1.appearances}</td></tr>
            <tr><td>Goals</td><td>${player1.goals}</td></tr>
            <tr><td>Assists</td><td>${player1.assists}</td></tr>
            <tr><td>Trophies</td><td>${player1.trophies.length}</td></tr>
        </table>
    `;

    document.getElementById('card2').innerHTML = `
        <div style="text-align: center; margin-bottom: 1rem;">
            <div style="font-size: 3rem; margin-bottom: 0.5rem;">${player2.emoji}</div>
            <h3>${player2.name}</h3>
            <p style="color: var(--primary); font-size: 0.9rem;">${player2.position}</p>
        </div>
        <table class="stats-table">
            <tr><td>Appearances</td><td>${player2.appearances}</td></tr>
            <tr><td>Goals</td><td>${player2.goals}</td></tr>
            <tr><td>Assists</td><td>${player2.assists}</td></tr>
            <tr><td>Trophies</td><td>${player2.trophies.length}</td></tr>
        </table>
    `;

    result.classList.remove('hidden');
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    showSection('home');
});
