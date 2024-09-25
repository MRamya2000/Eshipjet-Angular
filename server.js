const cors_proxy = require('cors-anywhere');

// Set up the CORS Anywhere server
cors_proxy.createServer({
    originWhitelist: [], // Allow all origins
    requireHeader: ['origin', 'x-requested-with'],
    removeHeaders: ['cookie', 'cookie2']
}).listen(8080, 'localhost', () => {
    console.log('CORS Anywhere server is running on http://localhost:8080');
});