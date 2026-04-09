const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const router = express.Router();
const authenticate = require('../middleware/authenticate'); // Asegúrate de tener un middleware de autenticación

// Ruta para crear un comentario
router.post('/:postId/comments', authenticate, async (req, res) => {
    const { content, idUser } = req.body;
    const { postId } = req.params;
    
    console.log('Received comment data:', { content, idUser }, "on post ID: ", postId); // Log para verificar los datos
    if (!content) {
        return res.status(400).json({ message: 'Content is required' });
    }

    try {
        const comment = new Comment({
            content: content,
            creator: new mongoose.Types.ObjectId(idUser), // Obtén el ID del usuario autenticado
        });
        //guardar el comentario
        const savedComment = await comment.save();

        // Actualizar el post para agregar el comentario
        await Post.findByIdAndUpdate(postId, {
            $push: { comments: savedComment._id }, // Agregar el ID del comentario al post
        });

        res.status(201).json(comment);
    } catch (error) {
        console.error('Error creating comment:', error);
        res.status(500).json({ message: 'Error creating comment' });
    }
});

// Ruta para agregar respuestas a un comentario
router.post("/:commentId/replies", async (req, res) => {
    const { commentId } = req.params;
  const { content, creator } = req.body;

  if (!content || !creator) {
    return res.status(400).json({ message: 'Contenido o creador no proporcionado.' });
  }

  try {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comentario no encontrado.' });
    }

    const reply = {
      content,
      creator,
      createdAt: new Date(),
    };

    comment.replies.push(reply);
    await comment.save();

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: 'Error al agregar respuesta.', error });
  }
});

// Ruta para filtrar publicaciones por etiquetas
router.get('/filter', async (req, res) => {
    const { tag } = req.query; // Obtener el término de búsqueda desde la query string

    try {
        const posts = await Post.find({
            tags: { $regex: tag, $options: 'i' }, // Filtrar por etiquetas que contengan el término, ignorando mayúsculas/minúsculas
        })
            .populate('creator')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'creator' },
                    {
                        path: 'replies',
                        populate: { path: 'creator' },
                    },
                ],
            })
            .sort({ createdAt: -1 });

        res.status(200).json(posts);
    } catch (error) {
        console.error('Error al filtrar publicaciones:', error);
        res.status(500).json({ message: 'Error al filtrar publicaciones' });
    }
});


// Configuración de Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Ruta para subir una imagen a Cloudinary
router.post('/upload-image', async (req, res) => {
    try {
        const fileStr = req.body.data;
        const uploadResponse = await cloudinary.uploader.upload(fileStr, {
            folder: 'Agora'
        });
        res.json({ url: uploadResponse.secure_url });
    } catch (error) {
        console.error('Error uploading image:', error);
        res.status(500).json({ message: 'Error uploading image', error: error.message });
    }
});

// Obtener todos los posts de una comunidad
router.get('/:communityId', async (req, res) => {
    try {
        const posts = await Post.find({ community: req.params.communityId })
            .populate('community')
            .populate('creator')
            .populate({
                path: 'comments',
                populate: [
                    { path: 'creator' }, // Popula el creador de cada comentario
                    { 
                        path: 'replies', // Popula las respuestas del comentario
                        populate: { path: 'creator' } // Popula el creador de cada respuesta
                    }
                ]
            })
            .sort({ createdAt: -1 });

        res.json(posts);
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.status(500).json({ message: 'Error fetching posts' });
    }
});

// Crear un post nuevo en una comunidad
router.post('/create', async (req, res) => {
    const { title, content, community, createdBy, image } = req.body;
    console.log('Received data:', { title, content, community, createdBy, image }); // Log para verificar los datos

    try {
        const newPost = new Post({
            title,
            content,
            community: new mongoose.Types.ObjectId(community),
            creator: new mongoose.Types.ObjectId(createdBy),
            image: image || null, // Guardar la URL de la imagen si está disponible
            tags: Array.isArray(tags) ? tags : ['publico'],
        });
        await newPost.save();

        // Realizar el populate sin `execPopulate`
        await newPost.populate('creator');

        // Devolver el post con los datos poblados
        res.status(201).json(newPost);
    } catch (error) {
        console.error('Error creating post:', error);
        res.status(500).json({ message: 'Error creating post', error: error.message });
    }
});

// Crear un post sin comunidad
router.post('/create/without-community', async (req, res) => {
    const { title, content, createdBy, image, tags } = req.body;
    console.log('Received data:', { title, content, createdBy, image, tags }); // Log para verificar los datos

    try {
        const newPost = new Post({
            title,
            content,
            creator: new mongoose.Types.ObjectId(createdBy),
            community: null,
            image: image || null, // Guardar la URL de la imagen si está disponible
            tags: Array.isArray(tags) ? tags : ['publico'],
        });
        await newPost.save();

        // Realizar el populate sin `execPopulate`
        await newPost.populate('creator');

        // Devolver el post con los datos poblados
        res.status(201).json(newPost);
    } catch (error) {
        console.error('Error creating post without community:', error);
        res.status(500).json({ message: 'Error creating post without community', error: error.message });
    }
});

// Obtener todos los posts que no pertenecen a ninguna comunidad
router.get('/', async (req, res) => {
    try {
        const posts = await Post.find({ community: null })
            .populate('creator') // Popula el creador del post
            .populate({
                path: 'comments',
                populate: [
                    { path: 'creator' }, // Popula el creador de cada comentario
                    { 
                        path: 'replies', // Popula las respuestas del comentario
                        populate: { path: 'creator' } // Popula el creador de cada respuesta
                    }
                ]
            })
            .sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        console.error('Error fetching posts without community:', error);
        res.status(500).json({ message: 'Error fetching posts without community' });
    }
});

//modificar
router.put('/update/:postId/:userId', authenticate, async (req, res) => {
    try {
        const post = await Post.findById(req.params.postId);
        if (!post) return res.status(404).json({ message: 'Post no encontrado' });

        if (post.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'No eres el autor de este post' });
        }

        const updatedPost = await Post.findByIdAndUpdate(req.params.postId, req.body, { new: true });
        res.json(updatedPost);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});


//borrar
router.delete("/delete/:postId/:userId", authenticate, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.params.userId;
        console.log(postId,userId);
        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json("Publicación no encontrada");
        }

        // Verificar si el usuario es el creador
        if (post.creator.toString() === userId.toString()) {
            await post.deleteOne();
            res.status(200).json("La publicación ha sido eliminada");
        } else {
            res.status(403).json("Solo puedes eliminar tu publicación");
        }
    } catch (err) {
        console.error(err);
        res.status(500).json("Error en el servidor");
    }
});

module.exports = router;
