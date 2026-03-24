require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const classroomRoutes = require('./routes/classroom');
const postRoutes = require('./routes/post');
const adminRoutes = require('./routes/admin'); // Admin Routes
const teacherRoutes = require('./routes/teacher'); // Teacher Routes

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nextedtemp';

console.log('Attempting to connect to MongoDB...');
console.log('MongoDB URI:', MONGO_URI);

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('✅ Successfully connected to MongoDB');
    console.log('Database:', mongoose.connection.db.databaseName);
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
  });

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/classroom', classroomRoutes);
app.use('/api/post', postRoutes);
app.use('/api/admin', adminRoutes); // Admin API
app.use('/api/teacher', teacherRoutes); // Teacher API

const http = require('http');
const { Server } = require('socket.io');

const httpPort = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Attach io to app to access it in controllers
app.set('socketio', io);

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-room', (userEmail) => {
    socket.join(userEmail);
    console.log(`User with email ${userEmail} joined room`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(httpPort, () => {
  console.log(`🚀 Server listening on port ${httpPort}`);
});
