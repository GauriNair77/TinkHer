const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

// Force DNS to use Google's servers
dns.setServers(['8.8.8.8', '8.8.4.4']);

const uri = process.env.MONGODB_URI;

console.log('Attempting to connect to:', uri);

mongoose.connect(uri)
    .then(() => {
        console.log('Successfully connected to MongoDB');
        process.exit(0);
    })
    .catch(err => {
        console.error('Connection error:', err);
        process.exit(1);
    });
