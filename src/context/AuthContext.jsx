import { useState } from 'react';
import { AuthContext } from './AuthContextBase';
import api from '../services/api';

export const AuthProvider = ({ children }) => {
  // Inicializamos el estado leyendo el localStorage (para no usar useEffect)
  const [usuario, setUsuario] = useState(() => {
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('rol');
    const nombre = localStorage.getItem('nombre');
    const id = localStorage.getItem('id');
    return token && rol
      ? { token, rol, nombre, id: id ? Number(id) : null }
      : null;
  });

  const iniciarSesion = (datos) => {
    setUsuario(datos);
    localStorage.setItem('token', datos.token);
    localStorage.setItem('rol', datos.rol);
    localStorage.setItem('nombre', datos.nombre || '');
    localStorage.setItem('id', datos.id || '');
  };

  const cerrarSesion = async () => {
    try {
      const id = usuario?.id;
      if (id) {
        await api.post('/auth/logout', { id_usuario: id });
      }
    } catch {
      // Si falla el backend, igual limpiamos la sesion local
    }
    setUsuario(null);
    localStorage.removeItem('token');
    localStorage.removeItem('rol');
    localStorage.removeItem('nombre');
    localStorage.removeItem('id');
  };

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
};