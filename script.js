const players = [
  { id: 1, name: 'Lionel Messi', club: 'Inter Miami', position: 'Midfielder', rating: 97, speed: 88, power: 75, technique: 99 },
  { id: 2, name: 'Kylian Mbappé', club: 'Real Madrid', position: 'Forward', rating: 95, speed: 97, power: 89, technique: 92 },
  { id: 3, name: 'Cristiano Ronaldo', club: 'Al Nassr', position: 'Forward', rating: 93, speed: 85, power: 94, technique: 88 },
  { id: 4, name: 'Kevin De Bruyne', club: 'Manchester City', position: 'Midfielder', rating: 92, speed: 82, power: 84, technique: 96 },
  { id: 5, name: 'Virgil van Dijk', club: 'Liverpool', position: 'Defender', rating: 91, speed: 78, power: 92, technique: 86 },
  { id: 6, name: 'Thibaut Courtois', club: 'Real Madrid', position: 'Goalkeeper', rating: 90, speed: 62, power: 88, technique: 84 },
  { id: 7, name: 'Erling Haaland', club: 'Manchester City', position: 'Forward', rating: 94, speed: 89, power: 96, technique: 85 },
  { id: 8, name: 'Neymar Jr', club: 'Al Hilal', position: 'Forward', rating: 92, speed: 91, power: 81, technique: 97 }
];

const playerList = document.getElementById('playerList');
const ratingRange = document.getElementById('ratingRange');
const ratingValue = document.getElementById('ratingValue');
const applyFilters = document.getElementById('applyFilters');
const activePlayerName = document.getElementById('activePlayerName');
const activePlayerClub = document.getElementById('activePlayerClub');
const activePlayerRole = document.querySelector('.player-role');
const startGameBtn = document.getElementById('startGameBtn');
const diffButtons = Array.from(document.querySelectorAll('.diff-btn'));
const scoreValue = document.getElementById('scoreValue');
const attemptsValue = document.getElementById('attemptsValue');
const successValue = document.getElementById('successValue');
const statusText = document.getElementById('statusText');
const fieldBoard = document.getElementById('fieldBoard');
const goalTarget = document.getElementById('goalTarget');
const xpValue = document.getElementById('xpValue');
const pickedCount = document.getElementById('pickedCount');
const bestPlayer = document.getElementById('bestPlayer');
const actionButtons = Array.from(document.querySelectorAll('[data-action]'));

let selectedPlayer = null;
let difficulty = 'easy';
let score = 0;
let attempts = 0;
let successes = 0;
let xp = 0;
let activeChallenge = null;
let gameActive = false;
let currentTarget = 'center';

ratingValue.textContent = ratingRange.value;

function renderPlayers() {
  const selectedPositions = Array.from(document.querySelectorAll('.filters-panel input[type="checkbox"]'))
    .filter(input => input.checked)
    .map(input => input.value);
  const minRating = Number(ratingRange.value);

  playerList.innerHTML = '';

  const filtered = players.filter(player => selectedPositions.includes(player.position) && player.rating >= minRating);

  if (!filtered.length) {
    playerList.innerHTML = '<p class="empty-state">No hay jugadores que cumplan los filtros.</p>';
    return;
  }

  filtered.forEach(player => {
    const card = document.createElement('article');
    card.className = 'player-card-mini';
    card.innerHTML = `
      <div class="player-avatar-mini">${player.name.split(' ').map(word => word[0]).join('')}</div>
      <div>
        <h4>${player.name}</h4>
        <span class="position-pill">${player.position}</span>
        <p>${player.club}</p>
        <div class="stat-bars">
          <div class="stat-bar"><span>Velocidad <strong>${player.speed}</strong></span><div class="stat-track"><div class="stat-fill" style="width: ${player.speed}%"></div></div></div>
          <div class="stat-bar"><span>Poder <strong>${player.power}</strong></span><div class="stat-track"><div class="stat-fill" style="width: ${player.power}%"></div></div></div>
          <div class="stat-bar"><span>Técnica <strong>${player.technique}</strong></span><div class="stat-track"><div class="stat-fill" style="width: ${player.technique}%"></div></div></div>
        </div>
        <button class="button button-secondary" type="button" data-select="${player.id}">Elegir</button>
      </div>
    `;

    playerList.append(card);
  });
}

function updateActivePlayer(player) {
  selectedPlayer = player;
  activePlayerName.textContent = player.name;
  activePlayerClub.textContent = player.club;
  activePlayerRole.textContent = player.position;
  startGameBtn.disabled = false;
  pickedCount.textContent = document.querySelectorAll('[data-select].selected').length || 1;
  bestPlayer.textContent = `${players.reduce((best, current) => current.rating > best.rating ? current : best).name}`;
}

function setDifficulty(level) {
  difficulty = level;
  diffButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.level === level));
}

function calculateGoalProbability(action) {
  const base = (selectedPlayer.speed * 0.25 + selectedPlayer.power * 0.3 + selectedPlayer.technique * 0.45) / 100;
  const difficultyModifier = difficulty === 'easy' ? 1.2 : difficulty === 'medium' ? 1 : 0.9;
  const targetMatch = currentTarget === action ? 1.1 : 0.8;
  return Math.min(0.98, base * difficultyModifier * targetMatch);
}

function prepareChallenge() {
  const options = ['left', 'center', 'right'];
  currentTarget = options[Math.floor(Math.random() * options.length)];
  goalTarget.textContent = currentTarget.toUpperCase();
  goalTarget.style.transform = currentTarget === 'left' ? 'translateX(-40px)' : currentTarget === 'right' ? 'translateX(40px)' : 'translateX(0)';
  activeChallenge = { target: currentTarget };
  statusText.textContent = `Dispara hacia ${currentTarget} o ajusta tu estrategia.`;
}

function updateStats() {
  scoreValue.textContent = score;
  attemptsValue.textContent = attempts;
  successValue.textContent = successes;
  xpValue.textContent = `${xp} XP`;
}

function startGame() {
  if (!selectedPlayer) return;
  gameActive = true;
  score = 0;
  attempts = 0;
  successes = 0;
  xp = 0;
  prepareChallenge();
  updateStats();
  statusText.textContent = 'Ronda iniciada, elige tu dirección y demuestra tu lógica.';
}

function handleAction(action) {
  if (!gameActive || !selectedPlayer) return;
  attempts += 1;
  const probability = calculateGoalProbability(action);
  const hit = Math.random() < probability;

  if (hit) {
    const earned = Math.floor(20 + probability * 45 + (difficulty === 'hard' ? 10 : difficulty === 'medium' ? 6 : 3));
    score += earned;
    successes += 1;
    xp += Math.round(earned * 1.1);
    statusText.textContent = `¡Gol! ${selectedPlayer.name} acertó en ${action}. +${earned} puntos.`;
  } else {
    statusText.textContent = `Fallo en ${action}. Estudia la estadística y prueba otra táctica.`;
  }

  if (attempts >= 8) {
    gameActive = false;
    statusText.textContent = `Partido finalizado. Puntuación total: ${score} puntos.`;
  } else {
    prepareChallenge();
  }

  updateStats();
}

ratingRange.addEventListener('input', () => {
  ratingValue.textContent = ratingRange.value;
});

applyFilters.addEventListener('click', renderPlayers);

playerList.addEventListener('click', event => {
  const target = event.target.closest('[data-select]');
  if (!target) return;
  const playerId = Number(target.dataset.select);
  const player = players.find(item => item.id === playerId);
  if (!player) return;

  const previous = document.querySelector('[data-select].selected');
  if (previous) previous.classList.remove('selected');
  target.classList.add('selected');
  updateActivePlayer(player);
});

startGameBtn.addEventListener('click', startGame);

diffButtons.forEach(btn => {
  btn.addEventListener('click', () => setDifficulty(btn.dataset.level));
});

actionButtons.forEach(btn => {
  btn.addEventListener('click', () => handleAction(btn.dataset.action));
});

renderPlayers();
setDifficulty('easy');
updateStats();
