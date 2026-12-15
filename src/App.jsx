import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContextBase';

import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Registro from './pages/Registro';
import RecuperarPassword from './pages/RecuperarPassword';
import Inicio from './pages/Inicio';
import Mascotas from './pages/Mascotas';
import Duenos from './pages/Duenos';
import CalendarioCitas from './pages/CalendarioCitas';
import AgendarCita from './pages/AgendarCita';
import HistorialCitas from './pages/HistorialCitas';
import RegistrarConsulta from './pages/RegistrarConsulta';
import HistorialClinico from './pages/HistorialClinico';
import Usuarios from './pages/Usuarios';
import Logs from './pages/Logs';

function App() {
  const { usuario } = useContext(AuthContext);
  const esVeterinario = usuario?.rol === 'veterinario';

  return (
    <div className="min-h-screen bg-vet-bg flex">
      {usuario && <Sidebar />}

      <main className={`flex-1 ${!usuario ? 'w-full' : 'overflow-y-auto h-screen'}`}>
        <Routes>
          <Route path="/login" element={!usuario ? <Login /> : <Navigate to="/" />} />
          <Route path="/registro" element={!usuario ? <Registro /> : <Navigate to="/" />} />
          <Route path="/recuperar-password" element={!usuario ? <RecuperarPassword /> : <Navigate to="/" />} />

          {usuario ? (
            <>
              {/* Rutas para ambos roles */}
              <Route path="/" element={<Inicio />} />
              <Route path="/mascotas" element={<Mascotas />} />
              <Route path="/duenos" element={<Duenos />} />
              <Route path="/citas/calendario" element={<CalendarioCitas />} />
              <Route path="/citas/agendar" element={<AgendarCita />} />
              <Route path="/citas/historial" element={<HistorialCitas />} />

              {/* Rutas solo para veterinario */}
              {esVeterinario && (
                <>
                  <Route path="/consultas/registrar" element={<RegistrarConsulta />} />
                  <Route path="/consultas/historial" element={<HistorialClinico />} />
                  <Route path="/usuarios" element={<Usuarios />} />
                  <Route path="/logs" element={<Logs />} />
                </>
              )}

              {/* Si un recepcionista intenta entrar a una ruta protegida, lo redirigimos */}
              <Route path="*" element={<Navigate to="/" />} />
            </>
          ) : (
            <Route path="*" element={<Navigate to="/login" />} />
          )}
        </Routes>
      </main>
    </div>
  );
}

export default App;