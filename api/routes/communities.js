module.exports = (io) => {
    const express = require('express');
    const router = express.Router();
    const Community = require('../models/Community');
    const mongoose = require('mongoose');
    const authenticate = require('../middleware/authenticate');


router.get('/', authenticate, async (req, res) => {
    try {
        const communities = await Community.find({ members: {$ne: req.user._id} });
        res.json(communities);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching communities' });
    }
});

router.get('/joined', authenticate, async (req, res) => {
    try {
        const communities = await Community.find({
            $or: [{ members: req.user._id }, { creator: req.user._id }],
        });
        res.json(communities);
    } catch (error) {
        res.status(500).send('Error fetching communities joined or created by user');
    }
});

router.get('/:id', async (req, res) => {
    try {
        const community = await Community.findById(req.params.id)
            .populate('creator', 'username') // Trae solo el username del creador
            .populate('members', 'username email') // Trae username y email de los miembros
            .populate('activeUsers', 'username'); // Trae username de los usuarios activos

        if (!community) {
            return res.status(404).json({ message: 'Community not found' });
        }

        res.json(community);
    } catch (error) {
        console.error('Error fetching community:', error);
        res.status(500).json({ message: 'Error fetching community' });
    }
});

router.post('/create', async (req, res) => {
    const { name, description, privacity, code, imageUrl, userId } = req.body;
    console.log('Creating community:', req.body);
    try {
        const newCommunity = new Community({
            name,
            description,
            privacity,
            code,
            imageUrl,
            creator: new mongoose.Types.ObjectId(userId),
            members: [userId],
            moderators: [userId],
        });

        await newCommunity.save();

        io.emit('newCommunity', newCommunity);

        res.status(201).json(newCommunity);
    } catch (error) {
        console.error('Error creating community:', error);
        res.status(500).json({ message: 'Error creating community' });
    }
});

router.post('/:communityId/join', async (req, res) => {
    const { userId, accessCode } = req.body;

    try {
        const community = await Community.findById(req.params.communityId);
        if (!community) return res.status(404).json({ message: 'Community not found' });

        if (community.privacity === 'private') {
            if (community.code !== accessCode) {
                return res.status(403).json({ message: 'Incorrect access code' });
            }
        }

        if (!community.members.includes(userId)) {
            community.members.push(userId);
            await community.save();
            res.status(200).json({ message: 'User added to community' });
        } else {
            res.status(400).json({ message: 'User is already a member' });
        }
    } catch (error) {
        console.error('Error joining community:', error);
        res.status(500).json({ message: 'Error adding user to community' });
    }
});

router.post('/:communityId/activate', async (req, res) => {
    const { userId } = req.body;

    try {
        const community = await Community.findById(req.params.communityId);
        if (!community) return res.status(404).json({ message: 'Community not found' });

        if (!community.activeUsers.includes(userId)) {
            community.activeUsers.push(userId);
            await community.save();
            res.status(200).json({ message: 'User marked as active' });
        } else {
            res.status(400).json({ message: 'User is already active' });
        }
    } catch (error) {
        console.error('Error activating user:', error);
        res.status(500).json({ message: 'Error marking user as active' });
    }
});

router.post('/:communityId/leave', async (req, res) => {
    const { userId } = req.body;

    try {
        const community = await Community.findById(req.params.communityId);
        if (!community) return res.status(404).json({ message: 'Community not found' });

        community.members = community.members.filter(member => member.toString() !== userId);
        await community.save();
        res.status(200).json({ message: 'User removed from community' });
    } catch (error) {
        console.error('Error removing user from community:', error);
        res.status(500).json({ message: 'Error removing user from community' });
    }
});

router.post('/:communityId/deactivate', async (req, res) => {
    const { userId } = req.body;

    try {
        const community = await Community.findById(req.params.communityId);
        if (!community) return res.status(404).json({ message: 'Community not found' });

        community.activeUsers = community.activeUsers.filter(user => user.toString() !== userId);
        await community.save();
        res.status(200).json({ message: 'User marked as inactive' });
    } catch (error) {
        console.error('Error deactivating user:', error);
        res.status(500).json({ message: 'Error marking user as inactive' });
    }
});

router.post('/:communityId/addModerator', async (req, res) => {
    try {
        const { communityId } = req.params;
        const { userId } = req.body;
        // Verificar que los datos necesarios están presentes
        if (!communityId || !userId) {
            return res.status(400).json({ message: 'Faltan datos requeridos.' });
        }
        // Obtener la comunidad
        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({ message: 'Comunidad no encontrada.' });
        }
       
        // Verificar si el usuario ya es moderador
        if (community.moderators.includes(userId)) {
            return res.status(400).json({ message: 'Este usuario ya es moderador.' });
        }
        // Agregar el usuario a la lista de moderadores
        community.moderators.push(userId);
        await community.save();
        // Devolver la respuesta exitosa
        res.status(200).json({ message: 'Moderador asignado exitosamente.', community });
    } catch (error) {
        console.error('Error al asignar moderador:', error);
        res.status(500).json({ message: 'Error del servidor al asignar moderador.' });
    }
});


router.post('/:communityId/removeModerator', async (req, res) => {
    try {
        const { communityId } = req.params;
        const { userId } = req.body;
        if (!communityId || !userId) {
            return res.status(400).json({ message: 'Faltan datos requeridos.' });
        }
        const community = await Community.findById(communityId);
        if (!community) {
            return res.status(404).json({ message: 'Comunidad no encontrada.' });
        }
/*
        const requesterId = req.user.id;
        if (requesterId !== community.creator.toString()) {
            return res.status(403).json({ message: 'No tienes permiso para realizar esta acción.' });
        }
*/
        if (!community.moderators.includes(userId)) {
            return res.status(400).json({ message: 'Este usuario no es moderador.' });
        }
        community.moderators = community.moderators.filter(mod => mod.toString() !== userId);
        await community.save();
        res.status(200).json({ message: 'Moderador removido exitosamente.', community });
    } catch (error) {
        console.error('Error al remover moderador:', error);
        res.status(500).json({ message: 'Error del servidor al remover moderador.' });
    }
});

// Actualizar una comunidad
router.put('/:communityId', authenticate, async (req, res) => {
    const { communityId } = req.params;
    const { name, description, privacity, code, imageUrl } = req.body;

    try {
        const community = await Community.findById(communityId);

        if (!community) {
            return res.status(404).json({ message: 'Comunidad no encontrada.' });
        }

        // Verificar que solo el creador de la comunidad puede actualizarla
        if (req.user._id.toString() !== community.creator.toString()) {
            return res.status(403).json({ message: 'No tienes permiso para actualizar esta comunidad.' });
        }

        // Actualizar los campos permitidos
        if (name) community.name = name;
        if (description) community.description = description;
        if (privacity) community.privacity = privacity;
        if (code) community.code = code;
        if (imageUrl) community.imageUrl = imageUrl;

        await community.save();

        res.status(200).json({ message: 'Comunidad actualizada exitosamente.', community });
    } catch (error) {
        console.error('Error al actualizar comunidad:', error);
        res.status(500).json({ message: 'Error al actualizar la comunidad.' });
    }
});

// Eliminar una comunidad
router.delete('/:communityId', authenticate, async (req, res) => {
    const { communityId } = req.params;

    try {
        const community = await Community.findById(communityId);

        if (!community) {
            return res.status(404).json({ message: 'Comunidad no encontrada.' });
        }

        // Verificar que solo el creador de la comunidad puede eliminarla
        if (req.user._id.toString() !== community.creator.toString()) {
            return res.status(403).json({ message: 'No tienes permiso para eliminar esta comunidad.' });
        }

        await Community.findByIdAndDelete(communityId);

        res.status(200).json({ message: 'Comunidad eliminada exitosamente.' });
    } catch (error) {
        console.error('Error al eliminar comunidad:', error);
        res.status(500).json({ message: 'Error al eliminar la comunidad.' });
    }
});

router.get('/:communityId/moderators', async (req, res) => {
    try {
        const { communityId } = req.params;
        const community = await Community.findById(communityId).populate('moderators', '_id'); // Solo traemos los IDs
        if (!community) {
            return res.status(404).json({ message: 'Comunidad no encontrada.' });
        }
        // Retornamos solo un arreglo con los IDs
        const moderatorIds = community.moderators.map(moderator => moderator._id);
        res.status(200).json(moderatorIds);
    } catch (error) {
        console.error('Error fetching moderators:', error);
        res.status(500).json({ message: 'Error al obtener los moderadores.' });
    }
});


    // Retorna el router
    return router;
};