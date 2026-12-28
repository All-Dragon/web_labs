const games = [
  {
    name: 'Starlight',
    genre: 'Приключение',
    description: 'Путешествие сквозь звёзды и забытые города.'
  },
  {
    name: 'Tiny Kingdom',
    genre: 'Стратегия',
    description: 'Построй королевство и придумай свои правила.'
  },
  { name: 'Dream Loop', genre: 'Головоломка', description: 'Найди выход из мира, где всё меняется.' },
  { name: 'Wild Trails', genre: 'Приключение', description: 'Тропы, тайны и целый мир за горизонтом.' }
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('games', games);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('games', { name: games.map(game => game.name) });
  }
};
