require('dotenv').config();

const config = {
    datasource: {
        url: process.env.DATABASE_URL,
    },
};

module.exports = config;
