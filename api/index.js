const express = require('express');
const app = express();
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');

const http = require('http');
const socketIo = require('socket.io');

// Importar rutas
const userRoute = require('./routes/users');
const communityRoutes = require('./routes/communities');
const postRoutes = require('./routes/post'); // Importar rutas de posts
const authRoutes = require('./routes/auth'); // Asegúrate de que esto esté aquí
const messagesRouter = require('./routes/messages'); // Ruta de los mensajes
const notifications = require('./routes/notifications'); // Importar rutas de notificaciones

dotenv.config();

// Creación del servidor
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:3000', // Asegúrate de que este sea el origen correcto de tu frontend
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    credentials: true, // Importante si estás utilizando cookies o sesiones
  },
});

const activeUsers = new Map();

io.on("connection", (socket) => {
  console.log("Nuevo cliente conectado");

  // Unirse a una sala con el userId
  socket.on("join", (userId) => {
    activeUsers.set(userId, socket.id);
    socket.join(userId); // El usuario se une a su propia sala
    console.log(`Usuario ${userId} unido a la sala.`);
  });

  	// Escuchar el evento de un mensaje enviado
	socket.on('sendMessage', (message) => {
	  console.log('Mensaje recibido:', message);
	  // Aquí puedes guardar el mensaje en la base de datos si es necesario
  
	  // Emitir el mensaje a todos los clientes conectados
	  io.emit('newMessage', message);
	});

  // Evento de seguir a un usuario
  socket.on("followUser", ({ followerId, followedId, content }) => {
  console.log(content);         
    // Verificar si el usuario seguido está conectado
    const followedSocketId = activeUsers.get(followedId);
    if (followedSocketId) {
      io.to(followedSocketId).emit("receiveNotification", {
        senderId: followerId,
        content: content,
      });
    } else {
      console.log(`El usuario ${followedId} no está en línea`);
    }
  });

  // Escuchar el evento de desconexión
  socket.on("disconnect", () => {
    console.log("Cliente desconectado");
    activeUsers.forEach((value, key) => {
      if (value === socket.id) {
        activeUsers.delete(key);
      }
    });
  });
});


// Importar OpenAI
const { OpenAI } = require('openai');

const client = new OpenAI({
  apiKey: process.env.OPENAI_KEY,
});

// Conexión a la BD
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('Conectado a la base de datos');
  })
  .catch((error) => {
    console.error('Error al conectar a la base de datos:', error);
  });

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(morgan('common'));

app.use('/api/users', userRoute);
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/communities', communityRoutes(io));
app.use('/messages', messagesRouter(io));  // Pasar io a las rutas
app.use('/api/notifications', notifications(io));

app.post('/openai', (req, res) => {
  try {
    generateImage(req, res);
  } catch (error) {
    console.error(error);
  }
});

// Corriendo la app
server.listen(5000, () => {
  console.log('Backend server is running on port: ', process.env.PORT);
});

// Generación de imagen con OpenAI
const generateImage = async (req, res) => {
  const { prompt } = req.body;

  const response = await client.images.generate({
    prompt: prompt,
    n: 1,
    size: '512x512',
  });

  const imageUrl = response.data[0].url;
  res.status(200).json({
    success: true,
    image: imageUrl,
  });
};
