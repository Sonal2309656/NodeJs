// utils/logger.js
class Logger {
    static success(message) {
        console.log(` ${message}`);
    }

    static error(message) {
        console.log(` ${message}`);
    }

    static info(message) {
        console.log(`${message}`);
    }

    static warning(message) {
        console.log(`${message}`);
    }

    static debug(message) {
        console.log(` ${message}`);
    }
}

module.exports = Logger;