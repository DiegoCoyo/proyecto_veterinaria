import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function RecuperarPassword() {
  const [correo, setCorreo] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [nuevaPassword, setNuevaPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!correo) {
      toast.error('Por favor, ingresa tu correo.');
      return;
    }

    try {
      const respuesta = await api.post('/auth/recuperar-password', { correo });
      setEnviado(true);
      setNuevaPassword(respuesta.data.nuevaPassword);
      toast.success('Contrasena restablecida correctamente');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al recuperar la contrasena');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-vet-bg p-4">
      <div className="w-full max-w-md bg-vet-white rounded-2xl shadow-xl p-8 border border-gray-100">

        <div className="text-center mb-8">
          <div className="bg-vet-mint w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <KeyRound className="text-vet-green w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-vet-dark">Recuperar Contrasena</h1>
          <p className="text-vet-gray text-sm mt-2">
            Ingresa tu correo y te generaremos una contrasena temporal.
          </p>
        </div>

        {!enviado ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Correo Electronico</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-vet-gray" />
                </div>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  placeholder="tu@correo.com"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-vet-green hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-all shadow-md"
            >
              Generar Contrasena Temporal
            </button>
          </form>
        ) : (
          <div className="text-center p-4 bg-vet-mint rounded-lg border border-vet-green/30">
            <p className="text-vet-green font-semibold mb-2">
              Contrasena restablecida correctamente
            </p>
            <p className="text-sm text-vet-dark mb-1">Tu nueva contrasena temporal es:</p>
            <p className="text-xl font-bold text-vet-dark bg-white p-2 rounded border border-vet-green/30 inline-block">
              {nuevaPassword}
            </p>
            <p className="text-xs text-vet-gray mt-2">
              Copiala y usala para iniciar sesion. Luego puedes cambiarla desde el sistema.
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/login" className="text-sm text-vet-gray hover:text-vet-dark flex items-center justify-center gap-2">
            <ArrowLeft size={16} /> Volver al inicio de sesion
          </Link>
        </div>

      </div>
    </div>
  );
}