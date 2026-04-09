import { useState } from 'react';
import Topbar from '../../components/topbar/Topbar';
import BarraIzq from '../../components/barraIzq/BarraIzq';
import Feed from '../../components/feed/Feed';
import ComunidadesSeguidas from '../../components/comunidadesSeguidas/ComunidadesSeguidas';
import './home.css';

export default function Home() {

	const token = localStorage.getItem('token');
	if (!token) {
		window.location.href = '/login';
	}

    // Estado para almacenar el término de búsqueda
    const [searchTerm, setSearchTerm] = useState("");

    return (
        <>
            {/* Pasa la función `setSearchTerm` a `Topbar` */}
            <Topbar setSearchTerm={setSearchTerm} />
            <div className="homeContainer">
                <BarraIzq />
                {/* Pasa `searchTerm` como prop a `Feed` */}
                <Feed searchTerm={searchTerm} />
                <ComunidadesSeguidas />
            </div>
        </>
    );

}
