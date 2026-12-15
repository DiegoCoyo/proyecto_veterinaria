import { useState, useEffect } from 'react';
import { UserPlus, Shield, User, Trash2, Key } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; 

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [formData, setFormData] = useState({ nombre: '', correo: '', password: '', rol: 'veterinario' });

  // 0. CARGAR USUARIOS DESDE EL BACKEND
  const cargarUsuarios = async () => {
    try {
      const respuesta = await api.get('/usuarios');
      setUsuarios(respuesta.data);
    } catch {
      toast.error('Error al cargar los usuarios');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarUsuarios();
  }, []);

  // --- LOGICA DEL MEDIDOR DE CONTRASENA ---
  const calcularFuerzaPassword = (pass) => {
    let puntos = 0;
    if (pass.length >= 8) puntos++;
    if (/[A-Z]/.test(pass)) puntos++; 
    if (/[0-9]/.test(pass)) puntos++; 
    if (/[^A-Za-z0-9]/.test(pass)) puntos++;

    if (pass.length === 0) return { texto: '', color: 'bg-gray-200', width: 'w-0' };
    if (puntos <= 1) return { texto: 'Debil', color: 'bg-red-500', width: 'w-1/3' };
    if (puntos <= 3) return { texto: 'Intermedio', color: 'bg-yellow-500', width: 'w-2/3' };
    return { texto: 'Fuerte', color: 'bg-vet-green', width: 'w-full' };
  };

  const fuerza = calcularFuerzaPassword(formData.password);

  // --- REGISTRAR USUARIO 
  const registrarUsuario = async (e) => {
    e.preventDefault();

    if (!formData.nombre || !formData.correo || !formData.password) {
      toast.error('Todos los campos son obligatorios.');
      return;
    }

    if (fuerza.texto === 'Debil') {
      toast.error('La contrasena es muy debil. Usa mayusculas, numeros y simbolos.');
      return;
    }

    try {
      await api.post('/usuarios', formData);
      toast.success('Usuario registrado exitosamente');
      setFormData({ nombre: '', correo: '', password: '', rol: 'veterinario' });
      cargarUsuarios(); // Recargamos la lista desde la BD
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al registrar el usuario');
    }
  };

  // --- ELIMINAR USUARIO 
  const eliminarUsuario = async (id) => {
    if (id === 1) {
      toast.error('No puedes eliminar al administrador principal.');
      return;
    }
    if (window.confirm('¿Seguro que deseas eliminar a este usuario?')) {
      try {
        await api.delete(`/usuarios/${id}`);
        toast.success('Usuario eliminado');
        cargarUsuarios(); // Recargamos la lista
      } catch (error) {
        toast.error(error.response?.data?.message || 'Error al eliminar el usuario');
      }
    }
  };


  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-vet-dark">Gestión de Usuarios</h1>
        <p className="text-vet-gray mt-1">Administra el personal de la veterinaria.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* FORMULARIO DE REGISTRO */}
        <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6 h-fit">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
            <UserPlus size={24} className="text-vet-green" />
            <h2 className="text-xl font-bold text-vet-dark">Nuevo Usuario</h2>
          </div>

          <form onSubmit={registrarUsuario} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Nombre Completo</label>
              <input 
                type="text" 
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="Ej. Dra. Ana Martínez"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Correo Electrónico</label>
              <input 
                type="email" 
                value={formData.correo}
                onChange={(e) => setFormData({...formData, correo: e.target.value})}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="correo@vetcare.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-1">
                <Key size={14} /> Contraseña
              </label>
              <input 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="Crea una contraseña segura"
                required
              />
              
              {/* Medidor de Contraseña */}
              {formData.password.length > 0 && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all duration-300 ${fuerza.color} ${fuerza.width}`}></div>
                  </div>
                  <p className="text-xs mt-1 text-right font-semibold text-vet-dark">
                    Seguridad: <span className={fuerza.color.replace('bg-', 'text-')}>{fuerza.texto}</span>
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Rol del Sistema</label>
              <select 
                value={formData.rol}
                onChange={(e) => setFormData({...formData, rol: e.target.value})}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
              >
                <option value="veterinario">Veterinario</option>
                <option value="recepcionista">Recepcionista</option>
              </select>
            </div>

            <button type="submit" className="w-full bg-vet-green hover:bg-green-700 text-white font-bold py-2.5 rounded-lg transition-colors shadow-sm mt-2 flex justify-center items-center gap-2">
              <UserPlus size={18} /> Registrar Usuario
            </button>
          </form>
        </div>

        {/* TABLA DE USUARIOS */}
        <div className="lg:col-span-2">
          <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6 h-full">
            <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-3">
              <User size={24} className="text-vet-blue" />
              <h2 className="text-xl font-bold text-vet-dark">Personal Registrado</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-vet-gray text-xs uppercase tracking-wider">
                    <th className="p-4 font-bold">Usuario</th>
                    <th className="p-4 font-bold">Correo</th>
                    <th className="p-4 font-bold">Rol</th>
                    <th className="p-4 font-bold text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50/50">
                      <td className="p-4 font-semibold text-vet-dark flex items-center gap-3">
                        <div className={`p-2 rounded-full ${user.rol === 'veterinario' ? 'bg-vet-mint text-vet-green' : 'bg-blue-100 text-vet-blue'}`}>
                          {user.rol === 'veterinario' ? <Shield size={16} /> : <User size={16} />}
                        </div>
                        {user.nombre}
                      </td>
                      <td className="p-4 text-vet-gray text-sm">{user.correo}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold 
                          ${user.rol === 'veterinario' ? 'bg-vet-green/10 text-vet-green' : 'bg-blue-100 text-vet-blue'}`}>
                          {user.rol.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button onClick={() => eliminarUsuario(user.id)} className="text-vet-red hover:text-red-700 transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}