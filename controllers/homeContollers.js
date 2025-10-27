const User = require('../models/User')

module.exports = async (req, res) => {

    let UserData = await User.findByPk(req.session.userId)
    res.render('home', {
        UserData
    })
}