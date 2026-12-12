module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('games', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false },
      genre: { type: Sequelize.STRING(100), allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false }
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('games');
  }
};
