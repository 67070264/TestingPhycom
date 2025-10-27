const User = require('../models/User')

module.exports = (req, res, next) => {
    User.findByPk(req.session.userId).then((user) => {
        if (!user) {
            return res.redirect('/')
        }
        console.log('User logged in successufully')
        next()
    }).catch(error => {
        console.error(error)
    })
}