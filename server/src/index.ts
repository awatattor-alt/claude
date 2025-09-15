import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import app from './app.js';

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
app.set('port', port);

const server = http.createServer(app);

server.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

