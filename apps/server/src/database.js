const { Sequelize, DataTypes } = require('sequelize');
const settings = require('../config/config')[process.env.NODE_ENV || 'development'];

const sequelize = new Sequelize(settings.database, settings.username, settings.password, settings);

const Game = sequelize.define(
  'Game',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
    genre: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
    description: { type: DataTypes.TEXT, allowNull: false, validate: { notEmpty: true } }
  },
  {
    tableName: 'games',
    timestamps: false
  }
);

module.exports = { sequelize, Game };
