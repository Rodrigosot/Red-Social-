import Home from './pages/home/Home';
import Perfil from './pages/perfil/Perfil';
import Login from './pages/login/Login';
import Registro from './pages/registro/Registro';
import Editperfil from './pages/editPerfil/Editperfil';
import CrearComunidad from './pages/crearComunidades/crearComunidad';
import Comunidad from './pages/comunidad/Comunidad';
import Chat from './pages/chat/Chat';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
	return (
		<>
			<Router>
				<Routes>
					<Route path='/' element={<Home />} />
					<Route path='/login' element={<Login />} />
					<Route path='/perfil/:userId' element={<Perfil />} />
					<Route path='/editar-perfil' element={<Editperfil />} />
					<Route path='/registro' element={<Registro />} />
					<Route path="/community/:id" element={<Comunidad />} />
					<Route path='/crear-comunidad' element={<CrearComunidad />} />
					<Route path='/chat' element={<Chat />} />
				</Routes>
			</Router>
		</>
	);
}

export default App;
