const mongoose = require('mongoose');
const Repository = require('../models/repoModel');
const User = require('../models/userModel');
const Issue = require('../models/issueModel');

async function createIssue (req, res) {
    const { title, description } = req.body;

    const { id } = req.params;

    try {
        const issue = new Issue({
            title,
            description,
            repository: id
        });
        await issue.save();
        res.status(201).json(issue);
    } catch (error) {
        console.error("Error creating issue:", error);
        res.status(500).send("Server error while creating issue");
    }
}

async function updateIssuesById (req, res) {
    const { id } = req.params;
    const { title, description, status } = req.body;

    try {
        const issue = await Issue.findById(id);
        if (!issue) {
            return res.status(404).json({ message: "Issue not found" });
        }
        issue.title = title;
        issue.description = description;
        issue.status = status;
        await issue.save();
        res.json(issue, { message: "Issue updated successfully" });
    } catch (error) {
        console.error("Error updating issue:", error);
        res.status(500).send("Server error while updating issue");
    }
};

async function deleteIssuesById (req, res) {
    const { id } = req.params;

    try {
        const issue = await Issue.findByIdAndDelete(id);
        if (!issue) {
            return res.status(404).json({ message: "Issue not found" });
        }
        res.json({ message: "Issue deleted successfully" });
    } catch (error) {
        console.error("Error deleting issue:", error);
        res.status(500).send("Server error while deleting issue");
    }
};

async function getAllIssues (req, res) {
    const { id } = req.params;

    try {

        if(!issues){
            return res.status(404).json({ message: "No issues found for this repository" });
        }
        const issues = await Issue.find({ repository: id });
        res.json(issues);
    } catch (error) {
        console.error("Error fetching issues:", error);
        res.status(500).send("Server error while fetching issues");
    }
};

async function getIssueById (req, res) {
    const { id } = req.params;

    try {
        const issue = await Issue.findById(id);
        if (!issue) {
            return res.status(404).json({ message: "Issue not found" });
        }   
        res.json(issue);
    } catch (error) {
        console.error("Error fetching issue:", error);
        res.status(500).send("Server error while fetching issue");
    }
};  

module.exports = {
    createIssue,
    updateIssuesById,   
    deleteIssuesById,
    getAllIssues,
    getIssueById
};