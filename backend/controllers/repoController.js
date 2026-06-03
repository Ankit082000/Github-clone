const mongoose = require('mongoose');
const Repository = require('../models/repoModel');
const User = require('../models/userModel');
const Issue = require('../models/issueModel');

async function createRepository (req,res) {
    const { owner, name, issues, content, description, visibility } = req.body;

        try {
            if(!name){
                return res.status(400).json({ message: "Repository name is required" });
            }

            if(!mongoose.Types.ObjectId.isValid(owner)){
                return res.status(400).json({ message: "Invalid owner id" });
            }


            const newRepository = new Repository({
                name,
                description,
                content,
                visibility,
                owner,
                issues
            });

            const result = await newRepository.save();
            res.status(201).json({ message: "Repository created successfully",
                 repositoryID: result._id 
                });
        } catch (error) {
            res.status(500).send({ message: "Error creating repository", error });
        }
};

async function getAllRepository (req, res) {
    
    try{
        const repositories = await Repository
        .find().populate('owner')
               .populate('issues');
        res.json(repositories);
    }
    catch (error){
        res.status(500).send({
            message: " Error while fetching all the Repository", error
        })
    }

};

async function fetchRepositoryById (req, res) {
    const { repoId } = req.params.id;

    try {
        const repository = Repository.find({
            _id: repoId })
          .populate('owner')
          .populate('issues')
          .toArray();          

          res.json(repository);
    } catch (error) {
            res.status(500).send({
                message: "Error while fetching Repository by ID", error
            })
        }
};

async function fetchRepositoryByName (req, res) {
   const { repoName } = req.params.name;
   try{
    const repository = Repository.find({
        name: repoName })
      .populate('owner')
      .populate('issues');
   }
    catch (error) {
            res.status(500).send({
                message: "Error while fetching Repository by name", error
            })
        }
};

async function fetchRepositoriesForCurrentUser (req, res) {
    res.send("Repositories for Current User Fetched successfully");
};

async function updateRepositoryById (req, res) {
    res.send("Repository updated successfully");
};

async function toggleVisibilityById (req, res) {
    res.send("Repositories toggled successfully");
};

async function deleteRepositoryById (req, res) {
    res.send("Repository deleted successfully");
};

module.exports = {
    createRepository,
    getAllRepository,   
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoriesForCurrentUser,
    updateRepositoryById,
    toggleVisibilityById,
    deleteRepositoryById
};