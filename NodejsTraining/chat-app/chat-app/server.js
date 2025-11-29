
const http = require('http');
const {
    registerUser,
    getUserByEmail,
    createChatRoom,
    sendMessageToRoom,
    getRoomMessages,
    getAllChatRooms,
    getAllUsers,
    PORT,
    DEFAULT_MESSAGE_LIMIT
} = require('./modules');


const initializeSampleData = async () => {
    try {
        console.log(' Initializing Real-Time Chat Application...\n');
        
       
        console.log(' Creating sample users...');
        const users = [
            registerUser('Alice Johnson', 'alice@example.com'),
            registerUser('Bob Smith', 'bob@example.com'),
            registerUser('Charlie Brown', 'charlie@example.com'),
            registerUser('Diana Prince', 'diana@example.com')
        ];
        
        
        console.log(' Creating sample chat rooms...');
        const rooms = [
            createChatRoom('general'),
            createChatRoom('random'),
            createChatRoom('tech-talk'),
            createChatRoom('help')
        ];
        
        
        console.log(' Adding sample messages...\n');
        const sampleMessages = [
            { room: 'general', user: 'alice@example.com', message: 'Hello everyone! 👋' },
            { room: 'general', user: 'bob@example.com', message: 'Hey Alice! How are you?' },
            { room: 'general', user: 'charlie@example.com', message: 'Good morning all! ☀️' },
            { room: 'tech-talk', user: 'alice@example.com', message: 'Anyone working with Node.js?' },
            { room: 'tech-talk', user: 'diana@example.com', message: 'Yes! I love the event loop architecture.' },
            { room: 'random', user: 'bob@example.com', message: 'What did everyone do this weekend?' }
        ];
        
        for (const msg of sampleMessages) {
            const user = getUserByEmail(msg.user);
            if (user) {
                await sendMessageToRoom(msg.room, user, msg.message);
            }
        }
        
        console.log('Sample data initialization completed!\n');
        
    } catch (error) {
        console.error(' Failed to initialize sample data:', error.message);
    }
};


const parseRequestBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                if (body) {
                    resolve(JSON.parse(body));
                } else {
                    resolve({});
                }
            } catch (error) {
                reject(new Error('Invalid JSON in request body'));
            }
        });
        req.on('error', reject);
    });
};

// Create HTTP server
const server = http.createServer(async (req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // Set response headers for JSON
    res.setHeader('Content-Type', 'application/json');
    
    try {
        const url = new URL(req.url, `http://${req.headers.host}`);
        const pathname = url.pathname;
        
        console.log(` ${req.method} ${pathname}`);
        
        // Route handling
        if (pathname === '/sendMessage' && req.method === 'POST') {
            const body = await parseRequestBody(req);
            
            const { userEmail, roomName, message } = body;
            
            if (!userEmail || !roomName || !message) {
                throw new Error('Missing required fields: userEmail, roomName, message');
            }
            
            const user = getUserByEmail(userEmail);
            if (!user) {
                throw new Error('User not found');
            }
            
            const sentMessage = await sendMessageToRoom(roomName, user, message);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                message: 'Message sent successfully',
                data: {
                    id: sentMessage.id,
                    sender: sentMessage.sender.name,
                    content: sentMessage.content,
                    roomName: sentMessage.roomName,
                    timestamp: sentMessage.timestamp
                }
            }, null, 2));
            
        } else if (pathname === '/getMessages' && req.method === 'GET') {
            const roomName = url.searchParams.get('room');
            const limit = parseInt(url.searchParams.get('limit')) || DEFAULT_MESSAGE_LIMIT;
            
            if (!roomName) {
                throw new Error('Room name is required');
            }
            
            const messages = getRoomMessages(roomName, limit);
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: {
                    room: roomName,
                    messages: messages,
                    total: messages.length
                }
            }, null, 2));
            
        } else if (pathname === '/rooms' && req.method === 'GET') {
            const rooms = getAllChatRooms();
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: rooms.map(room => room.getStats())
            }, null, 2));
            
        } else if (pathname === '/users' && req.method === 'GET') {
            const users = getAllUsers();
            
            res.writeHead(200);
            res.end(JSON.stringify({
                success: true,
                data: users
            }, null, 2));
            
        } else if (pathname === '/register' && req.method === 'POST') {
            const body = await parseRequestBody(req);
            
            const { name, email } = body;
            
            if (!name || !email) {
                throw new Error('Missing required fields: name, email');
            }
            
            const user = registerUser(name, email);
            
            res.writeHead(201);
            res.end(JSON.stringify({
                success: true,
                message: 'User registered successfully',
                data: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            }, null, 2));
            
        } else {
            res.writeHead(200);
            res.end(JSON.stringify({
                message: 'Real-Time Chat Application API',
                version: '1.0.0',
                endpoints: {
                    '/sendMessage': 'POST - Send a message (requires: userEmail, roomName, message)',
                    '/getMessages': 'GET - Get messages from a room (parameters: room, limit)',
                    '/rooms': 'GET - Get all chat rooms',
                    '/users': 'GET - Get all registered users',
                    '/register': 'POST - Register a new user (requires: name, email)'
                },
                example: {
                    sendMessage: {
                        method: 'POST',
                        url: '/sendMessage',
                        body: {
                            userEmail: 'alice@example.com',
                            roomName: 'general',
                            message: 'Hello world!'
                        }
                    },
                    getMessages: {
                        method: 'GET',
                        url: '/getMessages?room=general&limit=10'
                    }
                }
            }, null, 2));
        }
        
    } catch (error) {
        console.error(' Server error:', error.message);
        
        res.writeHead(400);
        res.end(JSON.stringify({
            success: false,
            error: error.message
        }, null, 2));
    }
});

// Start the server
const startServer = async () => {
    try {
        await initializeSampleData();
        
        server.listen(PORT, () => {
            console.log('Real-Time Chat Application Server Started!');
            console.log(` Server running on: http://localhost:${PORT}`);
            console.log('\n Available Endpoints:');
            console.log(`   • http://localhost:${PORT}/ - API documentation`);
            console.log(`   • http://localhost:${PORT}/sendMessage - Send message`);
            console.log(`   • http://localhost:${PORT}/getMessages - Get messages`);
            console.log(`   • http://localhost:${PORT}/rooms - List chat rooms`);
            console.log(`   • http://localhost:${PORT}/users - List users`);
            console.log(`   • http://localhost:${PORT}/register - Register user`);
            
            console.log('\n Demonstrating Event Loop & Async Operations:');
            console.log('   • Message sending handled asynchronously');
            console.log('   • Multiple users can chat simultaneously');
            console.log('   • Non-blocking HTTP request handling');
            console.log('   • Real-time message processing');
            
            console.log('\n Try these commands:');
            console.log('   curl -X GET "http://localhost:4002/getMessages?room=general&limit=5"');
            console.log('   curl -X POST http://localhost:4002/sendMessage -H "Content-Type: application/json" -d \'{"userEmail":"alice@example.com","roomName":"general","message":"Hello from curl!"}\'');
        });
        
    } catch (error) {
        console.error(' Failed to start server:', error);
        process.exit(1);
    }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n Shutting down chat server...');
    server.close(() => {
        console.log(' Server closed gracefully');
        process.exit(0);
    });
});

// Start the application
startServer();