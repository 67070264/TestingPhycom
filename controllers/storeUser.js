const redirectIfAuth = require('../middleware/redirectIfAuth')
const User = require('../models/User')

module.exports = async (req, res) => {

    const { username, email, password } = req.body

    try {
        await User.create({ username, email, password })
        console.log("User registered success")
        return res.redirect('/login')

    } catch(error)  {
        if (error.name === 'SequelizeUniqueConstraintError'){
            const field = Object.keys(error.fields)[0]
            const errorMessage = `The ${field} '${error.fields[field]}' is already in use.`

            req.flash('errors', [errorMessage])
            req.flash('data', req.body)
            return res.redirect('/register')
        }

        if (error.name === 'SequelizeValidationError'){
            const validationErrors = error.errors.map(err => err.message)
            req.flash('errors', validationErrors)
            req.flash('data', req.body)

            return res.redirect('/register')
        }

        console.error("Database or other error:", error)
        req.flash('errors', ['Registration failed due to a server error. Please try again.'])
        return res.redirect('/register')
    }
}