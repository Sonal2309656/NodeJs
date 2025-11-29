
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

class User {
    constructor(name, email) {
        if (!name || !email) {
            throw new Error("Name and email are required");
        }
        this.name = name;
        this.email = email;
        this.files = [];
    }

    async uploadFile(fileName, content) {
        try {
            const fileBuffer = Buffer.from(content);
            const fileSize = fileBuffer.length;
            
            // Generate hash for file security
            const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
            
            // File metadata
            const fileMetadata = {
                name: fileName,
                size: fileSize,
                hash: hash,
                uploadedAt: new Date().toISOString()
            };
            
            // Save file to uploads folder asynchronously
            const filePath = path.join(__dirname, '..', 'uploads', fileName);
            await fs.writeFile(filePath, content);
            
            // Store metadata in user's file array
            this.files.push(fileMetadata);
            
            console.log(`File ${fileName} uploaded by ${this.name}`);
            return fileMetadata;
        } catch (error) {
            throw new Error(`File upload failed: ${error.message}`);
        }
    }

    getTotalStorage() {
        return this.files.reduce((total, file) => total + file.size, 0);
    }
}

// Global users array
const users = [];

module.exports = {
    User,
    users
};