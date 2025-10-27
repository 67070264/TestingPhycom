const bcrypt = require('bcryptjs') 
const User = require('../models/User')
const { Op } = require('sequelize')

module.exports = async (req, res) => {
    const { username_or_email, password } = req.body

    const user = await User.findOne({ 
        where: {
            [Op.or]: [
                { email: username_or_email },
                { username: username_or_email }
            ]
        } })

    if (!user) {
        req.flash('errors', ['Invalid username/email or password.'])
        return res.redirect('/login')
    }

    if(user.googleId){
        req.flash('errors', ['This acc is registered with Google, Please use Login with Google'])
        return res.redirect('/login')
    }

    const strPassword = user.get('password')
    if (!strPassword || typeof strPassword !== 'string'){
        req.flash('errors', ['Auth error!'])
        return res.redirect('/login')
    }

    const match = await bcrypt.compare(password, strPassword)

    if (match) {
        req.session.userId = user.id
        return res.redirect('/home')
    } 
    else {
        req.flash('errors', ['Invalid username/email or password.'])
        return res.redirect('/login')
    }
}