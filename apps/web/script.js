
const filterButtons = document.querySelectorAll('[data-filter]');
const search = document.querySelector('#search');
const pagination = document.querySelector('.pagination');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const pageInfo = document.querySelector('#page-info');
let page = 1;
let request;
let searchTimer;
const gameGrid = document.querySelector('#game-grid');
const favoriteCount = document.querySelector('#favorite-count');
const storageKey = 'level-up-favorites';
const gameForm = document.querySelector('#game-form');
const addGame = document.querySelector('#add-game');
const editor = document.querySelector('#editor');
const removal = document.querySelector('#removal');
const fields = gameForm.elements;
let currentGame = null;

const genreFilters = {
  Приключение: 'adventure',
  Стратегия: 'strategy',
  Головоломка: 'puzzle'
};

let games = [];
let favorites = [];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

try {
  const savedFavorites = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(savedFavorites)) favorites = savedFavorites;
} catch (error) {
  favorites = [];
}

function selectedGenre() {
  const filter = document.querySelector('[data-filter].active').dataset.filter;
  return Object.keys(genreFilters).find((key) => genreFilters[key] === filter);
}

function fitTitle(title) {
  title.classList.remove('break-word');
  title.classList.add('measuring');
  for (let size = 39; size >= 17; size -= 2) {
    title.style.fontSize = size + 'px';
    if (title.scrollWidth <= title.clientWidth && title.scrollHeight <= Math.ceil(size * 1.05 * 3)) break;
  }
  title.classList.toggle('break-word', title.scrollWidth > title.clientWidth);
  title.classList.remove('measuring');
}

const bannerObserver = new ResizeObserver((entries) => {
  for (const entry of entries) fitTitle(entry.target.querySelector('.art-title'));
});

document.fonts.addEventListener('loadingdone', () => {
  gameGrid.querySelectorAll('.art-title').forEach(fitTitle);
});

function renderGames() {
  bannerObserver.disconnect();
  if (!games.length) {
    gameGrid.innerHTML = '<p class="games-message">Игр не найдено. Измени запрос или выбери другой жанр.</p>';
    return;
  }

  gameGrid.innerHTML = games.map((game) => {
    const filter = genreFilters[game.genre] || 'adventure';
    const selected = favorites.includes(game.id);
    const artwork = ['starlight', 'kingdom', 'dream', 'trails'][(game.id - 1) % 4];
    const title = escapeHtml(game.name);

    return `
      <article class="game-card" data-genre="${filter}" data-game="${game.id}">
        <div class="game-art art-${artwork}">
          <span class="art-symbol">✳</span>
          <span class="art-title">${title}</span>
          <span class="art-detail">${escapeHtml(game.genre.toUpperCase())}</span>
        </div>
        <div class="game-info">
          <div>
            <span class="game-genre">${escapeHtml(game.genre.toUpperCase())}</span>
            <h3>${escapeHtml(game.name)}</h3>
            <p>${escapeHtml(game.description)}</p>
          </div>
          <button class="favorite-button" type="button" data-favorite="${game.id}" aria-label="${selected ? 'Удалить' : 'Добавить'} ${escapeHtml(game.name)} ${selected ? 'из избранного' : 'в избранное'}" aria-pressed="${selected}" title="${selected ? 'Убрать из избранного' : 'Добавить в избранное'}">${selected ? '♥' : '♡'}</button>
        </div>
        <div class="game-actions">
          <button class="edit-game-button" type="button" data-edit="${game.id}">Изменить</button>
          <button class="delete-game-button" type="button" data-delete="${game.id}">Удалить</button>
        </div>
      </article>`;
  }).join('');
  gameGrid.querySelectorAll('.game-art').forEach((banner) => bannerObserver.observe(banner));
}

gameGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = Number(button.closest('.game-card').dataset.game);
  const game = games.find((item) => item.id === id);
  if (button.hasAttribute('data-favorite')) toggleFavorite(id);
  if (button.hasAttribute('data-edit')) openEditor(game);
  if (button.hasAttribute('data-delete')) {
    currentGame = game;
    removal.querySelector('strong').textContent = game.name;
    removal.showModal();
  }
});

function openEditor(game = null) {
  currentGame = game;
  gameForm.reset();
  fields.name.value = game?.name ?? '';
  fields.description.value = game?.description ?? '';
  const genre = game?.genre || selectedGenre();
  if (genre) {
    if (![...fields.genre.options].some((option) => option.value === genre)) {
      fields.genre.add(new Option(genre, genre));
    }
    fields.genre.value = genre;
  }
  editor.querySelector('h3').textContent = game ? 'Изменить игру' : 'Добавить игру';
  editor.querySelector('[type="submit"]').textContent = game ? 'Сохранить' : 'Добавить игру';
  editor.showModal();
}

addGame.addEventListener('click', () => openEditor());

for (const dialog of [editor, removal]) {
  const form = dialog.querySelector('form');
  const message = dialog.querySelector('[role="alert"]');
  dialog.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('close', () => { message.textContent = ''; });
  dialog.addEventListener('cancel', (event) => {
    if (form.inert) event.preventDefault();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (form.inert) return;
    const id = currentGame?.id;
    const deleting = dialog === removal;
    const method = deleting ? 'DELETE' : id ? 'PATCH' : 'POST';
    const options = { method };
    if (!deleting) {
      const name = fields.name.value.trim();
      const description = fields.description.value.trim();
      if (!name || !description) {
        message.textContent = 'Заполни название и описание игры.';
        return;
      }
      options.headers = { 'Content-Type': 'application/json' };
      options.body = JSON.stringify({ name, genre: fields.genre.value, description });
    }

    form.inert = true;
    message.textContent = '';
    try {
      const response = await fetch(id ? `/games/${id}` : '/games', options);
      if (!response.ok) {
        message.textContent = response.status === 404
          ? 'Игра уже удалена. Обнови каталог.'
          : 'Не удалось сохранить изменения. Попробуй ещё раз.';
        return;
      }
      let savedId;
      if (deleting) {
        if (favorites.includes(id)) toggleFavorite(id);
      } else {
        const saved = await response.json();
        savedId = saved.id;
        if (!id) {
          search.value = '';
          page = 1;
          if (selectedGenre() !== saved.genre) selectFilter(filterButtons[0]);
        }
      }
      dialog.close();
      await loadGames(page);
      const target = gameGrid.querySelector(`[data-edit="${savedId}"]`);
      (target || addGame).focus({ preventScroll: true });
      target?.closest('article').scrollIntoView({ block: 'nearest' });
    } catch {
      message.textContent = 'Нет ответа от сервера. Проверь подключение.';
    } finally {
      form.inert = false;
    }
  });
}

function updateFavoriteCount() {
  favoriteCount.textContent = favorites.length;
}

function toggleFavorite(id) {
  favorites = favorites.includes(id)
    ? favorites.filter((favoriteId) => favoriteId !== id)
    : [...favorites, id];

  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
  } catch (error) {
    // Избранное остаётся доступным до перезагрузки страницы.
  }

  updateFavoriteCount();
  renderGames();
}

function selectFilter(button) {
  filterButtons.forEach((item) => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', String(active));
  });
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectFilter(button);
    loadGames(1);
  });
});

search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  request?.abort();
  pagination.hidden = true;
  searchTimer = setTimeout(() => loadGames(1), 250);
});

previous.addEventListener('click', () => loadGames(page - 1, true));
next.addEventListener('click', () => loadGames(page + 1, true));

async function loadGames(number, scroll = false) {
  clearTimeout(searchTimer);
  request?.abort();
  request = new AbortController();
  const params = new URLSearchParams({ page: number, search: search.value.trim() });
  const genre = selectedGenre();
  if (genre) params.set('genre', genre);

  try {
    const response = await fetch(`/api/games?${params}`, { signal: request.signal });
    if (!response.ok) throw new Error();
    const result = await response.json();
    const last = Math.max(1, result.pages);
    if (number > last) return loadGames(last, scroll);

    page = number;
    games = result.games;
    pagination.hidden = last === 1;
    previous.disabled = page === 1;
    next.disabled = page === last;
    pageInfo.textContent = `${page} из ${last}`;
    addGame.disabled = false;
    renderGames();
    if (scroll) document.querySelector('.catalog-toolbar').scrollIntoView();
  } catch (error) {
    if (error.name === 'AbortError') return;
    pagination.hidden = true;
    gameGrid.innerHTML = '<p class="games-message">Не удалось загрузить каталог. Обнови страницу.</p>';
  }
}

updateFavoriteCount();
loadGames(1);
