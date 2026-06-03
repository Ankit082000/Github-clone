const express = require('express');
const userConntroller = require('../controllers/userController');
const userRouter = express.Router();

userRouter.get('/allUsers', userConntroller.getAllUsers);
userRouter.post('/signup', userConntroller.signup);
userRouter.post('/login', userConntroller.login);
userRouter.get('/getUserProfile/:id', userConntroller.getUserProfile);
userRouter.put('/updateUserProfile/:id', userConntroller.updateUserProfile);
userRouter.delete('/deleteProfile/:id', userConntroller.deleteUserProfile);

module.exports = userRouter;