// backend/routes/messages.js
const express = require('express');
const Message = require('../models/Message');
const router = express.Router();

// Obtener mensajes entre dos usuarios
router.get('/:senderId/:receiverId', async (req, res) => {
  const { senderId, receiverId } = req.params;
  try {
    const messages = await Message.find({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener los mensajes' });
  }
});

// Enviar un mensaje
router.post('/send', async (req, res) => {
  const { sender, receiver, content } = req.body;
  try {
    const newMessage = new Message({ sender, receiver, content });
    await newMessage.save();
    res.json(newMessage);
  } catch (error) {
    res.status(500).json({ message: 'Error al enviar el mensaje' });
  }
});


module.exports = (io) => {
  router.use((req, res, next) => {
    req.app.set('io', io);  
    next();
  });
  return router;
};