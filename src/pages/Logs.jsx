import { useState, useEffect } from 'react';
import { Search, ShieldAlert, LogIn, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; 

export default function Logs() {
  const [busqueda, setBusqueda] = useState('');

  // NUEVO: logs que vienen del backend
  const [logs, setLogs] = useState([]);

  // 0. CARGAR LOGS DESDE EL BACKEND
  const cargarLogs = async () => {
    try {
      const respuesta = await api.get('/logs');
      setLogs(respuesta.data);
    } catch {
      toast.error('Error al cargar los logs');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarLogs();
  }, []);

  // 1. FILTRAR LOGS (usando los campos del backend)
  const logsFiltrados = logs.filter(log =>
    (log.usuario_nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
    (log.evento || '').toLowerCase().includes(busqueda.toLowerCase())
  );


  return (
    <div className="p-8 max-w-7xl mx-auto">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-vet-dark flex items-center gap-2">
          <ShieldAlert className="text-vet-blue" size={28} /> Logs de Acceso
        </h1>
        <p className="text-vet-gray mt-1">Registro de auditoría de ingresos y salidas del sistema.</p>
      </div>

      <div className="bg-vet-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
        <div className="relative max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-vet-gray" />
          </div>
          <input 
            type="text" 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
            placeholder="Buscar por usuario o evento..."
          />
        </div>
      </div>

      <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-vet-gray text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-bold">Usuario</th>
                <th className="p-4 font-bold">Evento</th>
                <th className="p-4 font-bold">IP</th>
                <th className="p-4 font-bold">Navegador</th>
                <th className="p-4 font-bold">Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              {logsFiltrados.map((log) => (
                <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-semibold text-vet-dark">{log.usuario_nombre}</td>
                  <td className="p-4">
                    <span className={`flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-bold
                      ${log.evento === 'ingreso' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'}`}>
                      {log.evento === 'ingreso' ? <LogIn size={14} /> : <LogOut size={14} />}
                      {log.evento.charAt(0).toUpperCase() + log.evento.slice(1)}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-vet-gray font-mono">{log.ip}</td>
                  <td className="p-4 text-sm text-vet-gray">{log.navegador}</td>
                  <td className="p-4 text-sm text-vet-dark font-medium">{log.fecha_hora}</td>
                </tr>
              ))}
              
              {logsFiltrados.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-vet-gray">
                    No se encontraron registros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}