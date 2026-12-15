import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContextBase';
import { 
  Home, Dog, Users, Calendar, ClipboardList, UserCog, ShieldAlert, LogOut, Stethoscope
} from 'lucide-react';

export default function Sidebar() {
  const { usuario, cerrarSesion } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  // Menu completo (con roles permitidos)
  const todosLosItems = [
    { path: '/', label: 'Inicio', icon: <Home size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/mascotas', label: 'Mascotas', icon: <Dog size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/duenos', label: 'Duenos', icon: <Users size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/citas/calendario', label: 'Calendario', icon: <Calendar size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/citas/agendar', label: 'Agendar Cita', icon: <Calendar size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/citas/historial', label: 'Historial Citas', icon: <ClipboardList size={20} />, roles: ['veterinario', 'recepcionista'] },
    { path: '/consultas/registrar', label: 'Registrar Consulta', icon: <Stethoscope size={20} />, roles: ['veterinario'] },
    { path: '/consultas/historial', label: 'Historial Clinico', icon: <ClipboardList size={20} />, roles: ['veterinario'] },
    { path: '/usuarios', label: 'Usuarios', icon: <UserCog size={20} />, roles: ['veterinario'] },
    { path: '/logs', label: 'Logs', icon: <ShieldAlert size={20} />, roles: ['veterinario'] },
  ];

  // Filtramos segun el rol del usuario actual
  const rolActual = usuario?.rol || 'recepcionista';
  const menuItems = todosLosItems.filter(item => item.roles.includes(rolActual));

  return (
    <aside className="w-64 bg-vet-white h-screen sticky top-0 border-r border-gray-200 flex flex-col shadow-sm">
      
      {/* Logo */}
      <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-100">
        <Dog className="text-vet-green" size={28} />
        <span className="font-bold text-xl text-vet-dark tracking-wide">VetCare</span>
      </div>

      {/* Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path === '/citas/calendario' && location.pathname.includes('/citas'));

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive 
                  ? 'bg-vet-mint text-vet-green' 
                  : 'text-vet-gray hover:bg-gray-50 hover:text-vet-dark'
                }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Cerrar Sesión */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full bg-red-50 hover:bg-red-100 text-vet-red px-4 py-2.5 rounded-lg text-sm font-bold transition-colors"
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}