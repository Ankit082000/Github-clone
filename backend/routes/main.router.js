const express = require('express');

const userRouter = require('./user.router');
const repoRouter = require('./repo.router');
const issueRouter = express.Router();
const mainRouter = express.Router();

mainRouter.use(userRouter);
mainRouter.use(repoRouter);
mainRouter.use(issueRouter);

    mainRouter.get('/', (req, res) => {
    res.send('Hello World!');
   });

module.exports = mainRouter;