
const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const { User, users, billingSummary, PORT } = require('./modules');

// Created uploads directory if it doesn't exist
const initUploadsDir = async () => {
    try {
        await fs.access(path.join(__dirname, 'uploads'));
    } catch (error) {
        await fs.mkdir(path.join(__dirname, 'uploads'));
        console.log('Uploads directory created');
    }
};

const simulateFileUploads = async () => {
    try {
        // Created sample users
        const user1 = new User('Alice', 'alice@example.com');
        const user2 = new User('Bob', 'bob@example.com');
        const user3 = new User('Charlie', 'charlie@example.com');

        // Adding users to global array
        users.push(user1, user2, user3);

        // Upload files asynchronously - demonstrating non-blocking I/O
        console.log('Starting file uploads...');
        
        const uploadPromises = [
            user1.uploadFile('alice_document.txt', 'This is Alice\'s important document content.'),
            user1.uploadFile('alice_image.jpg', 'Fake image data for Alice'),
            user2.uploadFile('bob_report.pdf', 'Bob\'s quarterly report data'),
            user3.uploadFile('charlie_presentation.pptx', 'Charlie\'s presentation slides data'),
            user3.uploadFile('charlie_data.csv', 'name,age,city\nJohn,30,NYC\nJane,25,LA')
        ];

        await Promise.all(uploadPromises);
        console.log('All file uploads completed successfully!');

    } catch (error) {
        console.error('Error during file uploads:', error.message);
    }
};

// Create HTTP server
const server = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Route handling
    if (req.url === '/billing' && req.method === 'GET') {
        try {
            console.log('Generating billing summary...');
            const summary = billingSummary(users);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(summary, null, 2));
        } catch (error) {
            console.error('Billing error:', error.message);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                error: 'Failed to generate billing summary',
                details: error.message 
            }));
        }
    } else if (req.url === '/users' && req.method === 'GET') {
        try {
            const userData = users.map(user => ({
                name: user.name,
                email: user.email,
                files: user.files.map(f => ({
                    name: f.name,
                    size: f.size,
                    hash: f.hash.substring(0, 16) + '...'
                }))
            }));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(userData, null, 2));
        } catch (error) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to get user data' }));
        }
    } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            message: 'Secure File Upload and Billing System API',
            endpoints: {
                '/billing': 'GET - Get billing summary for all users',
                '/users': 'GET - Get user details and uploaded files'
            }
        }));
    }
});

// Initialize and start server
const startServer = async () => {
    try {
        await initUploadsDir();
        await simulateFileUploads();
        
        server.listen(PORT, () => {
            console.log(`\nServer running on port ${PORT}`);
            console.log(`Access the API at:`);
            console.log(`http://localhost:${PORT}/billing`);
            console.log(`http://localhost:${PORT}/users`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};


process.on('SIGTERM', () => {
    console.log('Shutting down server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});


startServer();