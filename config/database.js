const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    'userdata',
    'root',
    '1235',
    {
        host: 'localhost',
        dialect: 'mariadb',
        port: 3307,
        logging: false
    }
);

module.exports = sequelize;