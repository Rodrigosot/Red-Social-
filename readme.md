# RedSocial (Full-Stack Community App)

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)

[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Material UI](https://img.shields.io/badge/Material--UI-0081CB?style=for-the-badge&logo=material-ui&logoColor=white)](https://mui.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)

**RedSocial** es una plataforma comunitaria full-stack que permite a los usuarios interactuar, compartir contenido y comunicarse en tiempo real. Está construida usando la pila **MERN** (MongoDB, Express, React, Node.js) y cuenta con características de chat en vivo y gestión de archivos multimedia en la nube.

## 🚀 Tecnologías

* **Frontend:** [React](https://reactjs.org/) con [Material UI (@mui)](https://mui.com/) para una interfaz rápida, responsiva y moderna.
* **Backend:** [Node.js](https://nodejs.org/) y [Express.js](https://expressjs.com/) para la creación fluida de la API REST.
* **Base de Datos:** [MongoDB](https://www.mongodb.com/) guiado por [Mongoose](https://mongoosejs.com/) para la flexibilidad y escalabilidad de datos.
* **Tiempo Real:** [Socket.io](https://socket.io/) para mensajería instantánea y notificaciones en vivo.
* **Almacenamiento Cloud:** [Cloudinary](https://cloudinary.com/) integrado para alojar de forma optimizada y segura las imágenes subidas por los usuarios.
* **IA Features:** [OpenAI API](https://openai.com/) para potenciar la plataforma y enriquecer funcionalidades de texto o recomendaciones.
* **Autenticación:** Sistema robusto con JWT (JSON Web Tokens) y cifrado de contraseñas con `bcrypt`.

## ⚙️ Características y Funcionalidades

* **Autenticación y Seguridad:** Registro e inicio de sesión protegidos. Validaciones de rutas y autorización de usuarios.
* **Interacción Social (Muro):** CRUD completo (Crear, Leer, Actualizar, Eliminar) de publicaciones y comentarios.
* **Creación de Comunidades:** Espacios y grupos temáticos para que los usuarios discutan sobre intereses comunes.
* **Mensajería en Tiempo Real:** Interfaz de chat en vivo para la comunicación instantánea entre usuarios (Socket.io).
* **Notificaciones Inteligentes:** Recepción de alertas al instante ante interacciones en las publicaciones o recepción de mensajes.
* **Gestión Multimedia Sólida:** Subida y guardado de avatares e imágenes adjuntas controladas eficazmente desde el servidor y alojadas de manera persistente en Cloudinary.
* **Diseño Responsivo:** UI altamente atractiva y adaptable a móviles, tabletas o pantallas grandes, con estilos consistentes aportados por Material UI.

## 🛠️ Instalación y Uso Local

### Requisitos previos
* [Node.js](https://nodejs.org/es/download/) (v14 o superior)
* [MongoDB](https://www.mongodb.com/try/download/community) corriendo localmente o una URI en la nube como MongoDB Atlas.
* Cuentas configuradas en [Cloudinary](https://cloudinary.com/) (Cloud Name, API Key, API Secret) y llave de la API de [OpenAI](https://platform.openai.com/).

### Pasos para ejecutar

1. **Clonar el repositorio:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd RedSocial
   ```

2. **Configurar y levantar el Backend (`api/`):**
   ```bash
   cd api
   npm install
   ```
   * En la raíz de la carpeta `api/`, crea un archivo `.env` tomando como base de ejemplo (de requerirlo) y define tus variables críticas: `MONGO_URI`, `JWT_SECRET`, las credenciales para Cloudinary y tu `OPENAI_API_KEY`.
   * Iniciar el servidor en modo desarrollo:
   ```bash
   npm start  # o npm run start
   ```
   * La API comúnmente arrancará en el puerto especificado o el `5000`.

3. **Configurar y levantar el Frontend (`client/`):**
   ```bash
   cd ../client
   npm install
   ```
   * La aplicación React utilizará el proxy o base URL para conectarse al puerto del backend.
   * Iniciar la interfaz web:
   ```bash
   npm start
   ```

4. **Acceso a la plataforma:**
   * Al ejecutarse exitosamente react, tu navegador abrirá [http://localhost:3000](http://localhost:3000) de manera automática.

## 📁 Estructura del Proyecto

El proyecto está claramente desacoplado en dos directorios principales:

* `api/`: Define el backend de la app.
  * `models/`: Esquemas de datos con Mongoose (`User`, `Post`, `Message`, `Community`, `Notification`, etc.).
  * `routes/`: Endpoints de la RESTful API (`auth`, `users`, `post`, `messages`, etc.).
  * `middleware/`: Intercepción de solicitudes, validación de tokens JWT.
* `client/`: Define la UI o aplicación cliente.
  * `src/`: Lógica central en React con soporte para Hooks. Se nutre de los componentes ofrecidos por Material UI.
  * `public/`: Contenido estático general.

# Red-Social-