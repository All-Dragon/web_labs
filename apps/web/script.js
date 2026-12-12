
const filterButtons = document.querySelectorAll('.filter-button');
const gameCards = document.querySelectorAll('.game-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedGenre = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    gameCards.forEach((card) => {
      card.hidden = selectedGenre !== 'all' && card.dataset.genre !== selectedGenre;
    });
  });
});


const favoriteButtons = document.querySelectorAll('.favorite-button');
const favoriteCount = document.querySelector('#favorite-count');
const storageKey = 'level-up-favorites';
let favorites = [];

try {
  favorites = JSON.parse(localStorage.getItem(storageKey)) || [];
  if (!Array.isArray(favorites)) favorites = [];
} catch (error) {
  favorites = [];
}

function updateFavorites() {
  favoriteButtons.forEach((button) => {
    const card = button.closest('.game-card');
    const selected = favorites.includes(card.dataset.game);
    const name = card.querySelector('h3').textContent;
    button.textContent = selected ? '♥' : '♡';
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${selected ? 'Удалить' : 'Добавить'} ${name} ${selected ? 'из избранного' : 'в избранное'}`);
    button.title = selected ? 'Убрать из избранного' : 'Добавить в избранное';
  });
  favoriteCount.textContent = favorites.length;
}

favoriteButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const id = button.closest('.game-card').dataset.game;
    favorites = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];

    try {
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (error) {

    }

    updateFavorites();
  });
});

updateFavorites();
