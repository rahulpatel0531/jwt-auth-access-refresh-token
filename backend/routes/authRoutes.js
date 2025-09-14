const { register, login, logout, token, getProfile } = require('../controllers/authController');
const auth = require('../middlewares/auth.middleware');

const router = require('express').Router();

router.post('/register', register)
router.post('/login',  login)
router.post('/logout', auth, logout)
router.post('/refresh',  token)



router.get('/profile', auth,  getProfile)



module.exports = router