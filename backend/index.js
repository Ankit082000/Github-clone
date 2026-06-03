const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const http = require('http');
const mainRouter = require('./routes/main.router');
const { Server } = require('socket.io');
const yargs = require('yargs');
const { hideBin } = require('yargs/helpers');

const { initRepo } = require('./controllers/init');
const { addRepo }  = require('./controllers/add');
const { commitRepo }  = require('./controllers/commit');
const { pullRepo }  = require('./controllers/pull');
const { pushRepo }  = require('./controllers/push');
const { revertRepo }  = require('./controllers/revert');

yargs(hideBin(process.argv))
    .command("start", "Starting a new server", {}, startServer )
    .command('init', 'Initialize the repository', {},initRepo)
    .command('add <file>',
         'Add a file to the repository',
          (yargs) => {
        yargs.positional('file', {
            describe : 'File to add to the staging area', 
            type : 'string'});
        },
        (argv) =>{
            addRepo(argv.file);
        }
    )
        .command(
            'commit <message>',
            'Commit the staged changes with a message',
            (yargs) => {
                yargs.positional('message', {
                    describe: 'Commit message',
                    type: 'string'
                });
            },
            commitRepo
        )
        .command('pull', 'Pull the latest changes from the S3 repository', {}, pullRepo)
        .command('push', 'Push the committed changes to the S3 repository', {}, pushRepo)
        .command(
            'revert <commitId>',
             'Revert to a specific commit',
              (yargs) => {
            yargs.positional('commitId', {
                describe: 'ID of the commit to revert to',
                type: 'string'
            });
        }, 
        (argv) =>{
            revertRepo(argv.commitId);
        }
    )
    .demandCommand(1, 'You need at least one command before moving on')
    .help()
    .argv;

function startServer() {
    const app = express();
    const port = process.env.PORT || 3000;

    app.use(express.json());
    const mongoURI = process.env.MONGODB_URI;

    if (mongoURI) {
        mongoose.connect(mongoURI).then(() => {
            console.log('Connected to MongoDB');
        }).catch((err) => {
            console.error('Error connecting to MongoDB:', err.message);
        });
    } else {
        console.warn('MONGODB_URI is not set. Server started without a MongoDB connection.');
    }

   app.use(cors({ origin : "*"}));
    app.use('/', mainRouter);
   
   const server = http.createServer(app);
   const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
   });
    io.on('connection', (socket) => {   
        socket.on("joinRoom", (userId) => {
            socket.data.userId = userId;
            console.log("=====");
            console.log(userId);
            console.log("=====");
            socket.join(userId);
        });
    });

    const db = mongoose.connection;
    db.once('open', async() => {
        console.log("CRUD Operation Called");
        //CRUD operations will be performed here
    });

    server.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}
