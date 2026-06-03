const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
var ObjectId = require('mongodb').ObjectId;
dotenv.config();
const uri = process.env.MONGODB_URI;

let client;

async function connectClient() {
    if (!client) {
        client = new MongoClient(uri);
        await client.connect();
    }
}

async function signup (req, res) {
    const { username, password, email } = req.body;

    try {
        await connectClient();
        const db = client.db("githubclone");
        const usersCollection = db.collection("users");

        const existingUser = await usersCollection.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = {
            username,
            email,
            password: hashedPassword,
            repositories: [],
            followedUsers: [],
            starRepos : []
        };

        const result = await usersCollection.insertOne(newUser);
        const token = jwt.sign({ userId: result.insertedId },
             process.env.JWT_SECRET_KEY,
              { expiresIn: "1h" });
        res.json({ token });
    }
    catch (err) {
        console.error("Error during signup:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function login (req, res) {
    const { email, password } =req.body;  

    try {
        await connectClient();
        const db = client.db("githubclone");
        const usersCollection = db.collection("users");

        const user = await usersCollection.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, { expiresIn: "1h" });
        res.json({ token, userId:user._id });
    } catch (err) {
        console.error("Error during login:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function getAllUsers (req, res) {
    try {
        await connectClient();
        const db = client.db("githubclone");
        const usersCollection = db.collection("users");

        const users = await usersCollection.find({}).toArray();
        res.json(users);
    } catch (err) {
            console.error("Error fetching users:", err.message);
            res.status(500).json({ message: "Internal server error" });
    }
}

async function getUserProfile (req, res) {

    const currentID = req.params.id;
    try {
         await connectClient();
        const db = client.db("githubclone");
        const usersCollection = db.collection("users");

        const users = await usersCollection.findOne({ _id: new ObjectId(currentID) });
        if (!users) {
            return res.status(404).json({ message: "User not found" });
        }
        res.send(users,{message:"User profile fetched successfully"});
    } catch (err){
        console.error("Error fetching user profile:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }
}

async function updateUserProfile (req, res) {
    const currentID = req.params.id;
    const { password, email } = req.body;

    if (!ObjectId.isValid(currentID)) {
        return res.status(400).json({ message: "Invalid user id" });
    }

     try {
         await connectClient();
        const db = client.db("githubclone");
        const usersCollection = db.collection("users");

        let updateFields = {};

        if (email) {
            updateFields.email = email;
        }
    
        if(password) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);
            updateFields.password = hashedPassword;
        }

        if (Object.keys(updateFields).length === 0) {
            return res.status(400).json({ message: "No fields provided to update" });
        }

        const updatedUser = await usersCollection.findOneAndUpdate(
            { _id: new ObjectId(currentID) },
            { $set: updateFields },
            { returnDocument: "after" }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.json({ message: "Profile updated successfully", user: updatedUser });
    }

        catch (err) {   
        console.error("Error updating user profile:", err.message);
        res.status(500).json({ message: "Internal server error" });
    }

    
}

async function deleteUserProfile (req, res) {
    const currentID = req.params.id;
        try {   
            await connectClient();
            const db = client.db("githubclone");
            const usersCollection = db.collection("users");

            const result = await usersCollection.deleteOne({ _id: new ObjectId(currentID) });
            if (!result.deletedCount) {
                return res.status(404).json({ message: "User not found" });
            }
            res.json({ message: "User deleted successfully" });
        } catch (err) {
            console.error("Error deleting user profile:", err.message);
            res.status(500).json({ message: "Internal server error" });
        }
}

module.exports = {
    getAllUsers,
    getUserProfile,
    signup, login,
    updateUserProfile,
    deleteUserProfile
} 
