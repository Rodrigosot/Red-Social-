const User = require("../models/User");
const Notification = require('../models/Notification'); // Importa el modelo de notificación

const io = require("socket.io")

const router = require("express").Router();

//Update user
router.put('/editprofile/:id', async (req, res) => {
    // Verifica si el usuario es el mismo o si es admin
    if (req.body.userId === req.params.id || req.body.isAdmin) {
        try {
            // Actualiza solo los campos de perfil
            const user = await User.findByIdAndUpdate(req.params.id, {
                $set: {
                    description: req.body.description,
                    name: req.body.name,
                    lastname: req.body.lastname,
                    profilePicture: req.body.profilePicture,
                    coverPicture: req.body.coverPicture
                }
            }, { new: true }); // Devuelve el documento actualizado

            res.status(200).json(user); // Devuelve el usuario actualizado
        } catch (err) {
            res.status(500).json(err);
        }
    } else {
        res.status(403).json("You can update only your account");
    }
});



//Get User
router.get("/:id", async (req,res)=>{
    try{
        const user = await User.findById(req.params.id); 
        const {password, updatedAt, ...other} = user._doc
        res.status(200).json(other);
    } catch(err){
        res.status(500).json(err);
    }
})

// Follow a user
router.post("/follow/:id/:userSeguir", async (req, res) => {
  try {
    const userId = req.params.id;
    const loggedInUserId = req.params.userSeguir;

    if (userId === loggedInUserId) {
      return res.status(400).json({ message: "No puedes seguirte a ti mismo" });
    }

    const loggedInUser = await User.findById(loggedInUserId);
    const userToFollow = await User.findById(userId);

    if (!loggedInUser || !userToFollow) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    if (loggedInUser.following.includes(userId)) {
      return res.status(400).json({ message: "Ya sigues a este usuario" });
    }

    loggedInUser.following.push(userId);
    userToFollow.followers.push(loggedInUserId);

    await loggedInUser.save();
    await userToFollow.save();

    const notification = new Notification({
      recipient: userId,
      sender: loggedInUserId,
      message: `${loggedInUser.username} te ha seguido`,
      type: "follow",
      createdAt: new Date(),
    });
    await notification.save();

    if (req.app.get("io")) {
      const io = req.app.get("io");
      io.to(userId).emit("newFollower", {
        followerId: loggedInUserId,
        followerName: loggedInUser.username,
      });
    }

    return res.status(200).json({ message: "Usuario seguido con éxito" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al seguir al usuario" });
  }
});

  
  // Unfollow user
  router.post("/unfollow/:id/:userSeguir", async (req, res) => {
    try {
      const userId = req.params.id; // ID del usuario al que se va a seguir
      const loggedInUserId = req.params.userSeguir; // ID del usuario logueado
  
      // Buscar al usuario logueado y al usuario al que se le va a dejar de seguir
      const loggedInUser = await User.findById(loggedInUserId);
      const userToUnfollow = await User.findById(userId);
  
      if (!loggedInUser || !userToUnfollow) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }
  
      // Eliminar de las listas de seguidores y siguiendo
      loggedInUser.following.pull(userId);
      userToUnfollow.followers.pull(loggedInUserId);
  
      await loggedInUser.save();
      await userToUnfollow.save();

      const notification = new Notification({
        recipient: userId,  // El ID del usuario al que se va a seguir
        sender: loggedInUserId,  // El ID del usuario que está siguiendo
        message: `${loggedInUser.username} te ha dejado de seguir`,  // Mensaje de la notificación
        type: 'follow',  // Tipo de notificación (siempre 'follow' en este caso)
        createdAt: new Date(),  // Fecha y hora de creación
      });
      await notification.save();
  
      return res.status(200).json({ message: 'Dejaste de seguir a este usuario' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error al dejar de seguir al usuario' });
    }
  });



// Obtener el username de un usuario por su ID
router.get('/getUsername/:id', async (req, res) => {
    try {
      const userId = req.params.id;
      const user = await User.findById(userId).select('username'); // Selecciona solo el campo username
      if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
      }
      res.json({ username: user.username, profilePicture: user.profilePicture });
    } catch (error) {
      console.error('Error al obtener el username:', error);
      res.status(500).json({ message: 'Error del servidor' });
    }
  });


// Ruta para obtener la lista de usuarios excluyendo al usuario logueado
router.get('/all/:id', async (req, res) => {
  try {
    // Busca al usuario logueado por su ID
    const loggedInUser = await User.findById(req.params.id).select('following');
    
    if (!loggedInUser) {
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }
    // Busca los usuarios en la lista de "following" y selecciona los campos necesarios
    const followingUsers = await User.find({ _id: { $in: loggedInUser.following } }).select('username profilePicture');

    res.json(followingUsers);
} catch (error) {
    console.error('Error al obtener la lista de usuarios seguidos:', error);
    res.status(500).json({ message: 'Error al obtener la lista de usuarios seguidos' });
}
  });
  
// Endpoint para obtener los datos del perfil de usuario
router.get('/profile/:userId', async (req, res) => {
    const { userId } = req.params;
    
    try {
        const user = await User.findById(userId).select('username name lastname description profilePicture coverPicture'); // selecciona solo los campos necesarios
        if (!user) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }
        
        res.json(user); // Enviar los datos del usuario como respuesta
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error al obtener los datos del usuario' });
    }
});

module.exports = router;