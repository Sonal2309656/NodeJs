
const { MAX_MESSAGES_PER_ROOM, MAX_MESSAGE_LENGTH } = require('./config');

class Message {
    constructor(sender, content, roomName) {
        if (!sender || !content || !roomName) {
            throw new Error("Sender, content, and room name are required");
        }
        
        if (content.length > MAX_MESSAGE_LENGTH) {
            throw new Error(`Message exceeds maximum length of ${MAX_MESSAGE_LENGTH} characters`);
        }
        
        this.sender = sender;
        this.content = content;
        this.roomName = roomName;
        this.timestamp = new Date().toISOString();
        this.id = 'msg_' + Math.random().toString(36).substr(2, 9);
    }
}

class ChatRoom {
    constructor(name) {
        if (!name || typeof name !== 'string') {
            throw new Error("Chat room name is required");
        }
        
        this.name = name;
        this.messages = [];
        this.createdAt = new Date().toISOString();
        this.activeUsers = new Set();
    }

    // Add message to chat room
    addMessage(sender, content) {
        try {
            const message = new Message(sender, content, this.name);
            
            this.messages.unshift(message);
            
            if (this.messages.length > MAX_MESSAGES_PER_ROOM) {
                this.messages = this.messages.slice(0, MAX_MESSAGES_PER_ROOM);
            }
            
            console.log(`Message added to room "${this.name}" by ${sender.name}`);
            return message;
        } catch (error) {
            throw new Error(`Failed to add message: ${error.message}`);
        }
    }
    
    getMessages(limit = 20) {
        const messageCount = Math.min(limit, this.messages.length);
        return this.messages.slice(0, messageCount);
    }


    addUser(user) {
        this.activeUsers.add(user.id);
        console.log(`User ${user.name} joined room "${this.name}"`);
    }


    removeUser(user) {
        this.activeUsers.delete(user.id);
        console.log(`User ${user.name} left room "${this.name}"`);
    }

    getActiveUsersCount() {
        return this.activeUsers.size;
    }

   
    getStats() {
        return {
            name: this.name,
            totalMessages: this.messages.length,
            activeUsers: this.getActiveUsersCount(),
            createdAt: this.createdAt
        };
    }
}


const chatRooms = new Map();


const createChatRoom = (roomName) => {
    try {
        if (chatRooms.has(roomName)) {
            throw new Error("Chat room already exists");
        }
        
        const newRoom = new ChatRoom(roomName);
        chatRooms.set(roomName, newRoom);
        
        console.log(`Chat room created: "${roomName}"`);
        return newRoom;
    } catch (error) {
        throw new Error(`Failed to create chat room: ${error.message}`);
    }
};

const getChatRoom = (roomName) => {
    return chatRooms.get(roomName);
};

const getAllChatRooms = () => {
    return Array.from(chatRooms.values());
};

const sendMessageToRoom = async (roomName, sender, content) => {
    try {
        const room = chatRooms.get(roomName);
        if (!room) {
            throw new Error(`Chat room "${roomName}" not found`);
        }
        
       
        return new Promise((resolve) => {
            setTimeout(() => {
                const message = room.addMessage(sender, content);
                resolve(message);
            }, 10); 
        });
    } catch (error) {
        throw new Error(`Failed to send message: ${error.message}`);
    }
};

const getRoomMessages = (roomName, limit = 20) => {
    const room = chatRooms.get(roomName);
    if (!room) {
        throw new Error(`Chat room "${roomName}" not found`);
    }
    
    return room.getMessages(limit);
};

module.exports = {
    Message,
    ChatRoom,
    chatRooms,
    createChatRoom,
    getChatRoom,
    getAllChatRooms,
    sendMessageToRoom,
    getRoomMessages
};