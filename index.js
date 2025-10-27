require('dotenv').config()

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

const express = require('express')
const app = express()
const ejs = require('ejs')

const sequelize = require('./config/database')
const User = require('./models/User')

const expressSession = require('express-session')
const flash = require('connect-flash')
const passport = require('passport')
const GoogleStrategy = require('passport-google-oauth20').Strategy



sequelize.sync().then(() => {
    console.log('MariaDB synced success and connected')
}).catch(err => {
    console.error('Failrd to sync with MariaDB :', err)
})

passport.serializeUser((user, done) => { done(null, user.id) })
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findByPk(id)
        done(null, user)
    } catch (err){
        done(err)
    }
})
passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: "/auth/google/callback"
},
async (accessToken, refreshToken, profile, done) => {

    const userEmail = (profile.emails && profile.emails.length > 0)
    ? profile.emails[0].value: null


    if(!userEmail){
        return done(new Error("Cannot sign-in: Email not provided."))
    }

    let user = await User.findOne({ where: {googleId: profile.id} })
    if (user) {
        return done(null, user)
    }

    user = await User.findOne({ where: { email: userEmail } })

    if (user){
        if (user.googleId){
            return done(new Error("Account already linked to a different Google ID"))

        }
        await user.update({ googleId: profile.id })
        return done(null, user)
    }

    if (!user) {
        try {
            user = await User.create( {
                googleId: profile.id,
                email: userEmail,
                password: null,
                username: userEmail.split('@')[0]
            })
        }
        catch (error) {
            return done(error)
        }
    }
}))

app.use(express.static('public'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use(expressSession({
    secret: "node secret"
}))
app.use(flash())
app.use(passport.initialize())
app.use(passport.session())

//import na ja
const indexCtrl = require('./controllers/indexControllers')
const loginCtrl = require('./controllers/loginController')
const registerCtrl = require('./controllers/registerControllers')
const storeCtrl = require('./controllers/storeUser')
const loginUserCtrl = require('./controllers/loginUserControllers')
const logoutCtrl = require('./controllers/logoutControllers')
const homeCtrl = require('./controllers/homeContollers')

//Middleware
const redirectIfAuth = require('./middleware/redirectIfAuth')
const authMiddleware = require('./middleware/authMiddleware')


app.use((req, res, next) => {
    res.locals.loggedIn = (req.user || req.session.userId) ? true : false
    res.locals.errors = req.flash('errors')
    res.locals.data = req.flash('data')[0] || {};
    next()
})

app.set('view engine', 'ejs')

//controllers
app.get('/', indexCtrl)
app.get('/home', authMiddleware, homeCtrl)
app.get('/login', redirectIfAuth, loginCtrl)
app.get('/register', redirectIfAuth, registerCtrl)
app.post('/user/register', redirectIfAuth, storeCtrl)
app.post('/user/login', redirectIfAuth, loginUserCtrl)
app.get('/logout', logoutCtrl)

app.get('/auth/google',
    passport.authenticate('google' , { scope: ['profile', 'email']})
)
app.get('/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/login' }), 
    (req, res) => { 
        req.session.userId = req.user.id;
        res.redirect('/');
    }
);


app.listen(4000, () =>{
    console.log("App listening on port 4000")
})