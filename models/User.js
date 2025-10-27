const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const bcrypt = require('bcryptjs')

const User = sequelize.define('User', {
    id: { 
        type: DataTypes.INTEGER, 
        autoIncrement: true, 
        primaryKey: true,
        },
    username: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
        validate: {
            notEmpty: { msg:'Please enter Username.' }
        }
    },
    email: {
        type: DataTypes.STRING, 
        allowNull: false, 
        unique: true,
        validate: {
            isEmail: { msg:'Please enter valid email.' }
        },
        notEmpty: { msg: 'Email is required.' }},
    password: { 
        type: DataTypes.STRING, 
        allowNull: true,
        notEmpty: { msg: 'A password is rquired.' }},
    googleId: { 
        type: DataTypes.STRING, 
        allowNull: true, 
        unique: true} 
}, {
    tableName: 'userdata',
    hooks: {
        beforeCreate: async (user) => {
            if (user.password) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(user.password, salt)
            }
        }
    }
})

module.exports = User