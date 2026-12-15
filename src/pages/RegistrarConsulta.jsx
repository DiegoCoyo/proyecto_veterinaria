import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Dog, User, ClipboardList, Save, ArrowLeft, Pill, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; 

export default function RegistrarConsulta() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    id_cita: '', 
    diagnostico: '',
    tratamiento: '',
    medicamentos: '',
    observaciones: ''
  });

  // NUEVO: citas disponibles (sin consulta registrada) que vienen del backend
  const [citasDisponibles, setCitasDisponibles] = useState([]);

  // 0. CARGAR CITAS Y CONSULTAS PARA SABER CUALES ESTAN DISPONIBLES
  const cargarDatos = async () => {
    try {
      const [resCitas, resConsultas] = await Promise.all([
        api.get('/citas'),
        api.get('/consultas'),
      ]);

      // Filtramos las citas que aun no tienen consulta registrada
      const idsConConsulta = resConsultas.data.map(c => c.id_cita);
      const disponibles = resCitas.data.filter(
        c => !idsConConsulta.includes(c.id) && c.estado !== 'Cancelada' && c.estado !== 'No Asistio'
      );
      setCitasDisponibles(disponibles);
    } catch {
      toast.error('Error al cargar las citas disponibles');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, []);

  // Autocompletar mascota y dueno segun la cita seleccionada
  const citaSeleccionada = citasDisponibles.find(c => c.id === Number(formData.id_cita));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.id_cita || !formData.diagnostico || !formData.tratamiento) {
      toast.error('Cita, diagnostico y tratamiento son obligatorios.');
      return;
    }

    try {
      await api.post('/consultas', {
        id_cita: Number(formData.id_cita),
        diagnostico: formData.diagnostico,
        tratamiento: formData.tratamiento,
        medicamentos: formData.medicamentos || undefined,
        observaciones: formData.observaciones || undefined,
      });

      toast.success('Consulta registrada correctamente');
      navigate('/consultas/historial');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al registrar la consulta');
    }
  };


  return (
    <div className="p-8 max-w-4xl mx-auto">
      
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/')} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-vet-dark">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-vet-dark">Registrar Consulta</h1>
          <p className="text-vet-gray mt-1">Ingresa los detalles clínicos de la atención médica</p>
        </div>
      </div>

      <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Fila 1: Mascota y Dueño */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Dog size={16} className="text-vet-green"/> Seleccionar Mascota *
              </label>
              <select 
                value={formData.id_cita}
                onChange={(e) => setFormData({...formData, id_cita: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                required
              >
                <option value="">Seleccionar cita...</option>
                {citasDisponibles.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.mascota_nombre} - {c.fecha} ({c.motivo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <User size={16} className="text-vet-gray"/> Dueño
              </label>
              <input 
                type="text" 
                value={citaSeleccionada?.dueno || ''}
                disabled
                className="w-full px-4 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-vet-gray cursor-not-allowed"
                placeholder="Se autocompleta..."
              />
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Fila 2: Diagnostico y Tratamiento */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Stethoscope size={16} className="text-vet-blue"/> Diagnóstico *
              </label>
              <textarea 
                value={formData.diagnostico}
                onChange={(e) => setFormData({...formData, diagnostico: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green min-h-[100px] resize-none"
                placeholder="Ej. Infección estomacal leve, desnutrición..."
                required
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <ClipboardList size={16} className="text-vet-yellow"/> Tratamiento *
              </label>
              <textarea 
                value={formData.tratamiento}
                onChange={(e) => setFormData({...formData, tratamiento: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green min-h-[100px] resize-none"
                placeholder="Ej. Reposo por 3 días, dieta blanda..."
                required
              ></textarea>
            </div>
          </div>

          {/* Fila 3: Medicamentos y Observaciones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <Pill size={16} className="text-vet-red"/> Medicamentos recetados
              </label>
              <textarea 
                value={formData.medicamentos}
                onChange={(e) => setFormData({...formData, medicamentos: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green min-h-[100px] resize-none"
                placeholder="Ej. Amoxicilina 250mg cada 8 horas por 5 días..."
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1 flex items-center gap-2">
                <FileText size={16} className="text-vet-gray"/> Observaciones adicionales
              </label>
              <textarea 
                value={formData.observaciones}
                onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green min-h-[100px] resize-none"
                placeholder="Ej. Volver a revisión en 7 días..."
              ></textarea>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
            <button 
              type="button"
              onClick={() => navigate('/')}
              className="px-6 py-2.5 text-vet-gray font-bold hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 bg-vet-green hover:bg-green-700 text-white font-bold rounded-lg transition-colors shadow-sm flex items-center gap-2"
            >
              <Save size={18} /> Guardar Consulta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}