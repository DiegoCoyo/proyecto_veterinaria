import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Dog, User, Stethoscope, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; // <-- NUEVO: importamos axios

const HORARIOS_DISPONIBLES = [
  '09:00', '10:00', '11:00', '12:00', '15:00', '16:00', '17:00'
];

export default function AgendarCita() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    id_mascota: '',
    id_veterinario: '',
    fecha: '',
    hora: '',
    motivo: '',
    tipo: 'Consulta General'
  });

  // NUEVO: datos que vienen del backend
  const [mascotas, setMascotas] = useState([]);
  const [veterinarios, setVeterinarios] = useState([]);
  const [citasOcupadas, setCitasOcupadas] = useState([]);

  // 0. CARGAR MASCOTAS, VETERINARIOS Y CITAS DESDE EL BACKEND
  const cargarDatos = async () => {
    try {
      const [resMascotas, resUsuarios, resCitas] = await Promise.all([
        api.get('/mascotas'),
        api.get('/usuarios'),
        api.get('/citas'),
      ]);
      setMascotas(resMascotas.data);
      // Filtramos solo los usuarios con rol veterinario
      setVeterinarios(resUsuarios.data.filter(u => u.rol === 'veterinario'));
      // Guardamos las citas existentes para bloquear horarios
      setCitasOcupadas(resCitas.data);
    } catch {
      toast.error('Error al cargar los datos');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, []);

  // Obtener el dueno automaticamente (el backend devuelve dueno_nombre en mascotas)
  const mascotaSeleccionada = mascotas.find(m => m.id === Number(formData.id_mascota));
  const duenoSeleccionado = mascotaSeleccionada?.dueno_nombre || '';

  // LOGICA PARA SABER QUE HORAS ESTAN OCUPADAS
  const verificarHoraOcupada = (hora) => {
    // Si no hay fecha o veterinario seleccionado, no bloqueamos nada
    if (!formData.fecha || !formData.id_veterinario) return false;

    // Buscamos si hay una cita que coincida con ese doctor, fecha y hora
    // (solo las citas Pendientes o Completadas bloquean; Cancelada o No Asistio no)
    return citasOcupadas.some(cita =>
      cita.id_veterinario === Number(formData.id_veterinario) &&
      cita.fecha === formData.fecha &&
      cita.hora.substring(0, 5) === hora && // el backend devuelve "10:00:00", comparamos "10:00"
      (cita.estado === 'Pendiente' || cita.estado === 'Completada')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.id_mascota || !formData.id_veterinario || !formData.fecha || !formData.hora || !formData.motivo) {
      toast.error('Por favor, llena todos los campos obligatorios.');
      return;
    }

    try {
      // Enviamos la cita al backend (convertimos a numero los ids)
      await api.post('/citas', {
        id_mascota: Number(formData.id_mascota),
        id_veterinario: Number(formData.id_veterinario),
        fecha: formData.fecha,
        hora: formData.hora,
        motivo: formData.motivo,
        estado: 'Pendiente',
      });

      toast.success('Cita agendada correctamente');
      navigate('/citas/calendario');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al agendar la cita');
    }
  };


  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* ... (El header se mantiene igual) ... */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/citas/calendario')} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-vet-dark">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-vet-dark">Agendar Cita</h1>
          <p className="text-vet-gray mt-1">Programe una nueva consulta veterinaria</p>
        </div>
      </div>

      <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Mascota */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Dog size={16} className="text-vet-green"/> Mascota *
              </label>
              <select 
                value={formData.id_mascota}
                onChange={(e) => setFormData({...formData, id_mascota: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                required
              >
                <option value="">Seleccionar mascota...</option>
                {mascotas.map(m => (
                  <option key={m.id} value={m.id}>{m.nombre}</option>
                ))}
              </select>
            </div>

            {/* Médico Veterinario */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Stethoscope size={16} className="text-vet-blue"/> Médico Veterinario *
              </label>
              <select 
                value={formData.id_veterinario}
                onChange={(e) => setFormData({...formData, id_veterinario: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                required
              >
                <option value="">Seleccionar medico...</option>
                {veterinarios.map(v => (
                  <option key={v.id} value={v.id}>{v.nombre}</option>
                ))}
              </select>
            </div>

            {/* Fecha */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Calendar size={16} className="text-vet-yellow"/> Fecha *
              </label>
              <input 
                type="date" 
                value={formData.fecha}
                onChange={(e) => setFormData({...formData, fecha: e.target.value, hora: ''})} // Al cambiar fecha, reseteamos la hora
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                required
              />
            </div>

            {/* Hora (Con lógica de bloqueo) */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Clock size={16} className="text-vet-yellow"/> Hora *
              </label>
              <select 
                value={formData.hora}
                onChange={(e) => setFormData({...formData, hora: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green disabled:opacity-50 disabled:cursor-not-allowed"
                required
                disabled={!formData.fecha || !formData.id_veterinario} // Bloqueado hasta que haya fecha y doctor
              >
                <option value="">
                  {(!formData.fecha || !formData.id_veterinario) 
                    ? 'Seleccione fecha y médico primero...' 
                    : 'Seleccionar hora...'}
                </option>
                
                {HORARIOS_DISPONIBLES.map(hora => {
                  const ocupada = verificarHoraOcupada(hora);
                  
                  return (
                    <option key={hora} value={hora} disabled={ocupada}>
                      {hora} {ocupada ? '(Ocupado)' : ''}
                    </option>
                  );
                })}
              </select>
              <p className="text-xs text-vet-gray mt-1">Las horas ocupadas aparecen deshabilitadas.</p>
            </div>

            {/* Tipo de Cita */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Tipo de Cita</label>
              <select 
                value={formData.tipo}
                onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
              >
                <option value="Consulta General">Consulta General</option>
                <option value="Vacunación">Vacunación</option>
                <option value="Cirugía">Cirugía</option>
                <option value="Estética">Estética / Baño</option>
              </select>
            </div>

            {/* Dueño (Autocompletado) */}
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <User size={16} className="text-vet-gray"/> Dueño
              </label>
              <input 
                type="text" 
                value={duenoSeleccionado}
                disabled
                className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-vet-gray cursor-not-allowed"
                placeholder="Se autocompleta..."
              />
            </div>

            {/* Motivo */}
            <div className="col-span-full">
              <label className="block text-sm font-semibold text-vet-dark mb-1">Motivo de la consulta *</label>
              <textarea 
                value={formData.motivo}
                onChange={(e) => setFormData({...formData, motivo: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green min-h-[100px] resize-none"
                placeholder="Describa el motivo de la cita, síntomas, etc."
                required
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
            <button 
              type="button"
              onClick={() => navigate('/citas/calendario')}
              className="px-6 py-2.5 text-vet-gray font-bold hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 bg-vet-green hover:bg-green-700 text-white font-bold rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
              <Save size={18} /> Agendar Cita
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}