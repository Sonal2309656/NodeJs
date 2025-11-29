// utils/logger.js
class Logger {
    static info(message) {
        console.log(`INFO: ${message} [${new Date().toISOString()}]`);
    }

    static error(message) {
        console.error(`ERROR: ${message} [${new Date().toISOString()}]`);
    }

    static warn(message) {
        console.warn(`WARN: ${message} [${new Date().toISOString()}]`);
    }

    static debug(message) {
        console.log(`DEBUG: ${message} [${new Date().toISOString()}]`);
    }
}

export default Logger;