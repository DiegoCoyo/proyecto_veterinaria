import { useState, useEffect } from 'react';
import { Search, Filter, CheckCircle, XCircle, AlertCircle, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; // <-- NUEVO: importamos axios

export default function HistorialCitas() {
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  // NUEVO: citas que vienen del backend
  const [citas, setCitas] = useState([]);

  // 0. CARGAR CITAS DESDE EL BACKEND
  const cargarCitas = async () => {
    try {
      const respuesta = await api.get('/citas');
      setCitas(respuesta.data);
    } catch {
      toast.error('Error al cargar las citas');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarCitas();
  }, []);

  // 1. FILTRADO LOGICO (usando los campos que devuelve el backend)
  const citasFiltradas = citas.filter(cita => {
    const coincideBusqueda =
      (cita.mascota_nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
      (cita.dueno_nombre || '').toLowerCase().includes(busqueda.toLowerCase());
    const coincideEstado = filtroEstado === 'Todos' || cita.estado === filtroEstado;
    return coincideBusqueda && coincideEstado;
  });

  // 2. CONTADORES PARA LAS TARJETAS
  const total = citas.length;
  const completadas = citas.filter(c => c.estado === 'Completada').length;
  const canceladas = citas.filter(c => c.estado === 'Cancelada').length;
  const noAsistio = citas.filter(c => c.estado === 'No Asistio').length;


  return (
    <div className="p-8 max-w-7xl mx-auto">
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-vet-dark">Historial de Citas</h1>
        <p className="text-vet-gray mt-1">Registro completo de todas las citas atendidas</p>
      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-vet-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm font-semibold text-vet-gray mb-1">Total Citas</p>
          <p className="text-3xl font-bold text-vet-dark">{total}</p>
        </div>
        <div className="bg-vet-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm font-semibold text-vet-green mb-1">Completadas</p>
          <p className="text-3xl font-bold text-vet-green">{completadas}</p>
        </div>
        <div className="bg-vet-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm font-semibold text-vet-red mb-1">Canceladas</p>
          <p className="text-3xl font-bold text-vet-red">{canceladas}</p>
        </div>
        <div className="bg-vet-white p-5 rounded-xl shadow-sm border border-gray-100">
          <p className="text-sm font-semibold text-vet-yellow mb-1">No Asistieron</p>
          <p className="text-3xl font-bold text-vet-yellow">{noAsistio}</p>
        </div>
      </div>

      {/* BARRA DE BÚSQUEDA Y FILTROS */}
      <div className="bg-vet-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-1/2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-vet-gray" />
          </div>
          <input 
            type="text" 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
            placeholder="Buscar por mascota o dueño..."
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
          {['Todos', 'Completada', 'Cancelada', 'No Asistio'].map((estado) => (
            <button
              key={estado}
              onClick={() => setFiltroEstado(estado)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap
                ${filtroEstado === estado 
                  ? 'bg-vet-blue text-white shadow-sm' 
                  : 'bg-gray-100 text-vet-gray hover:bg-gray-200'}`}
            >
              {estado}
            </button>
          ))}
        </div>
      </div>

      {/* LISTA DE CITAS (Tarjetas Horizontales) */}
      <div className="space-y-4">
        {citasFiltradas.map((cita) => (
          <div key={cita.id} className="bg-vet-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-full ${
                cita.estado === 'Completada' ? 'bg-green-50 text-vet-green' : 
                cita.estado === 'Cancelada' ? 'bg-red-50 text-vet-red' : 'bg-yellow-50 text-vet-yellow'
              }`}>
                {cita.estado === 'Completada' ? <CheckCircle size={24} /> : 
                 cita.estado === 'Cancelada' ? <XCircle size={24} /> : <AlertCircle size={24} />}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-lg font-bold text-vet-dark">{cita.mascota_nombre}</h3>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    cita.estado === 'Completada' ? 'bg-green-100 text-green-700' : 
                    cita.estado === 'Cancelada' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {cita.estado}
                  </span>
                </div>
                <p className="text-sm text-vet-gray mb-2">Dueño: {cita.dueno_nombre} | Fecha: {cita.fecha}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 text-sm">
                  <p><span className="font-semibold text-vet-dark">Tipo:</span> {cita.tipo}</p>
                  <p><span className="font-semibold text-vet-dark">Medico:</span> {cita.veterinario_nombre}</p>
                  <p className="md:col-span-2"><span className="font-semibold text-vet-dark">Motivo:</span> {cita.motivo}</p>
                </div>
              </div>
            </div>

            {cita.estado === 'Completada' && (
              <button className="flex items-center gap-2 text-vet-blue hover:text-blue-700 font-bold text-sm bg-blue-50 px-4 py-2 rounded-lg transition-colors">
                <FileText size={16} /> Ver Consulta
              </button>
            )}
          </div>
        ))}

        {citasFiltradas.length === 0 && (
          <div className="text-center py-12 bg-vet-white rounded-xl border border-gray-100">
            <Filter size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-bold text-vet-dark">No hay citas que coincidan</h3>
            <p className="text-vet-gray">Intenta cambiar los filtros o el término de búsqueda.</p>
          </div>
        )}
      </div>

    </div>
  );
}