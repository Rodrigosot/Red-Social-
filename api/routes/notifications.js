const express = require('express');
const Notification = require('../models/Notification'); // Ajusta la ruta de tu modelo
const router = express.Router();

router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    // Obtener notificaciones con el sender (ID del remitente) y el mensaje
    const notifications = await Notification.find({ recipient: userId, read: false }) // Filtrar por el receptor (userId) y no leídas
      .select('sender message') // Seleccionamos los campos sender y message
      .sort({ createdAt: -1 }); // Ordenar por más recientes

    // Crear un arreglo con los datos que necesitas (ID del remitente y mensaje)
    const notificationsData = notifications.map(notification => ({
      _id: notification._id, 
      sender: notification.sender,
      message: notification.message
    }));

    res.status(200).json(notificationsData); // Enviar los datos como respuesta
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
    res.status(500).json({ message: 'Error al obtener notificaciones' });
  }
});


router.put('/markAllRead/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    // Actualizamos las notificaciones relacionadas con este usuario
    const updatedNotifications = await Notification.updateMany(
      { recipient: userId }, // Filtramos por el receptor (userId)
      { $set: { read: true } } // Marcamos todas las notificaciones como leídas
    );

    res.status(200).json(updatedNotifications); // Respondemos con las notificaciones actualizadas
  } catch (error) {
    console.error('Error al marcar las notificaciones como leídas:', error);
    res.status(500).json({ message: 'Error al marcar las notificaciones como leídas' });
  }
});

router.put('/markAsRead/:notificationId', async (req, res) => {
  try {
    // Actualizamos las notificaciones relacionadas con este usuario
    const updatedNotifications = await Notification.findByIdAndUpdate(req.params.notificationId,
      { $set: { read: true } } 
    );

    res.status(200).json(updatedNotifications); // Respondemos con las notificaciones actualizadas
  } catch (error) {
    console.error('Error al marcar las notificaciones como leídas:', error);
    res.status(500).json({ message: 'Error al marcar las notificaciones como leídas' });
  }
});

// Crear una nueva notificación
router.post('/', async (req, res) => {
  const { recipient, sender, type, message } = req.body;

  try {
    const newNotification = new Notification({
      recipient,
      sender,
      type,
      message,
    });

    await newNotification.save();
    res.status(201).json(newNotification);
  } catch (error) {
    console.error('Error al crear notificación:', error);
    res.status(500).json({ message: 'Error al crear notificación' });
  }
});

module.exports = (io) => {
  router.use((req, res, next) => {
    req.app.set('io', io);  
    next();
  });
  return router;
};