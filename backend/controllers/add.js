const fs = require("fs").promises;
const path = require("path");
async function addRepo (filePath){
    const repoPath = path.resolve(process.cwd(), '.mygit');
    const stagingPath = path.join(repoPath, "staging");

    try {
        await fs.mkdir(stagingPath, {recursive : true});
        const fileName = path.basename(filePath);
        await fs.copyFile(filePath, path.join(stagingPath, fileName));
        console.log(`File '${fileName}' added to staging area !.`);
    } catch (err) {
        console.error('Error creating in adding area:', err);
        return;
    }


}
module.exports = {addRepo};