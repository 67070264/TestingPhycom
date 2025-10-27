module.exports = (req, res) => {

    const oldData = res.locals.data || {}

    const username = oldData.username || ''
    const email = oldData.email || ''
    const password = oldData.password || ''

    res.render('register', {
        errors: res.locals.errors,
        username: username,
        email: email,
        password: password
    })
}