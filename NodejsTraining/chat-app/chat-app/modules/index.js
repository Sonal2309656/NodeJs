
// Re-export all modules
const { 
    User, 
    users, 
    registerUser, 
    getUserById, 
    getUserByEmail, 
    getAllUsers 
} = require('./user');

const {
    Message,
    ChatRoom,
    chatRooms,
    createChatRoom,
    getChatRoom,
    getAllChatRooms,
    sendMessageToRoom,
    getRoomMessages
} = require('./chatRoom');

const {
    PORT,
    MAX_MESSAGE_LENGTH,
    MAX_MESSAGES_PER_ROOM,
    DEFAULT_MESSAGE_LIMIT
} = require('./config');

module.exports = {
    // User exports
    User,
    users,
    registerUser,
    getUserById,
    getUserByEmail,
    getAllUsers,
    
    // Chat room exports
    Message,
    ChatRoom,
    chatRooms,
    createChatRoom,
    getChatRoom,
    getAllChatRooms,
    sendMessageToRoom,
    getRoomMessages,
    
    // Config exports
    PORT,
    MAX_MESSAGE_LENGTH,
    MAX_MESSAGES_PER_ROOM,
    DEFAULT_MESSAGE_LIMIT
};