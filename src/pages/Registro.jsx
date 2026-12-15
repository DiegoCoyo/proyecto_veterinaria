import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Dog, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Registro() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    password: '',
  });

  // --- LÓGICA DEL MEDIDOR DE CONTRASEÑA ---
  const calcularFuerzaPassword = (pass) => {
    let puntos = 0;
    if (pass.length >= 8) puntos++;
    if (/[A-Z]/.test(pass)) puntos++; // Tiene mayúscula
    if (/[0-9]/.test(pass)) puntos++; // Tiene número
    if (/[^A-Za-z0-9]/.test(pass)) puntos++; // Tiene símbolo

    if (pass.length === 0) return { texto: '', color: 'bg-gray-200', width: 'w-0' };
    if (puntos <= 1) return { texto: 'Débil', color: 'bg-red-500', width: 'w-1/3' };
    if (puntos <= 3) return { texto: 'Intermedio', color: 'bg-yellow-500', width: 'w-2/3' };
    return { texto: 'Fuerte', color: 'bg-vet-green', width: 'w-full' };
  };

  const fuerza = calcularFuerzaPassword(formData.password);

  const handleRegistro = (e) => {
    e.preventDefault();

    if (!formData.nombre || !formData.correo || !formData.password) {
      toast.error('Por favor, llena todos los campos.');
      return;
    }

    if (fuerza.texto === 'Débil') {
      toast.error('La contraseña es muy débil. Usa mayúsculas, números y símbolos.');
      return;
    }

    // Aquí irá la petición al backend (NestJS) luego
    toast.success('Usuario registrado con éxito (Simulación).');
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-vet-bg p-4">
      <div className="w-full max-w-md bg-vet-white rounded-2xl shadow-xl p-8 border border-gray-100">
        
        <div className="text-center mb-8">
          <Dog className="mx-auto text-vet-green w-12 h-12 mb-3" />
          <h1 className="text-2xl font-bold text-vet-dark">Crear Cuenta</h1>
          <p className="text-vet-gray text-sm mt-1">Regístrate para gestionar la veterinaria</p>
        </div>

        <form onSubmit={handleRegistro} className="space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-semibold text-vet-dark mb-1">Nombre Completo</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-vet-gray" />
              </div>
              <input 
                type="text" 
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="Ej. Dr. Diego Coyo"
                required
              />
            </div>
          </div>

          {/* Correo */}
          <div>
            <label className="block text-sm font-semibold text-vet-dark mb-1">Correo Electrónico</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-vet-gray" />
              </div>
              <input 
                type="email" 
                value={formData.correo}
                onChange={(e) => setFormData({...formData, correo: e.target.value})}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="correo@ejemplo.com"
                required
              />
            </div>
          </div>

          {/* Contraseña con Medidor */}
          <div>
            <label className="block text-sm font-semibold text-vet-dark mb-1">Contraseña</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-vet-gray" />
              </div>
              <input 
                type="password" 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                placeholder="Crea una contraseña segura"
                required
              />
            </div>
            
            {/* Barra de fuerza de contraseña */}
            {formData.password.length > 0 && (
              <div className="mt-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all duration-300 ${fuerza.color} ${fuerza.width}`}></div>
                </div>
                <p className="text-xs mt-1 text-right font-semibold text-vet-dark">
                  Seguridad: {fuerza.texto}
                </p>
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="w-full bg-vet-green hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-all shadow-md mt-6 flex justify-center items-center gap-2"
          >
            <ShieldCheck size={20} />
            Registrar Usuario
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-vet-gray">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-vet-blue hover:text-blue-700 font-bold">
              Inicia Sesión
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}