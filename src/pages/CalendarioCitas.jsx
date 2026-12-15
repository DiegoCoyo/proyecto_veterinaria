import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; // <-- NUEVO: importamos axios

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS_SEMANA = ['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

const getColorCita = (cita) => {
  if (cita.estado === 'Cancelada') return 'bg-vet-red';
  if (cita.estado === 'No Asistio') return 'bg-vet-yellow';
  if (cita.estado === 'Completada') return 'bg-vet-green';
  // Si esta Pendiente, segun el motivo
  const motivo = (cita.motivo || '').toLowerCase();
  if (motivo.includes('cirugia') || motivo.includes('esterilizacion')) return 'bg-vet-red';
  if (motivo.includes('vacun')) return 'bg-vet-green';
  return 'bg-blue-500';
};

export default function CalendarioCitas() {
  // Estado para controlar que mes estamos viendo (Por defecto Diciembre 2026)
  const [mesActual, setMesActual] = useState(11); // 11 = Diciembre
  const [anioActual, setAnioActual] = useState(2026);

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

  // Funciones para cambiar de mes
  const mesAnterior = () => {
    if (mesActual === 0) {
      setMesActual(11);
      setAnioActual(anioActual - 1);
    } else {
      setMesActual(mesActual - 1);
    }
  };

  const mesSiguiente = () => {
    if (mesActual === 11) {
      setMesActual(0);
      setAnioActual(anioActual + 1);
    } else {
      setMesActual(mesActual + 1);
    }
  };

  // Logica para generar los dias del calendario
  const primerDiaDelMes = new Date(anioActual, mesActual, 1).getDay();
  const diasEnElMes = new Date(anioActual, mesActual + 1, 0).getDate();

  const espaciosVacios = Array(primerDiaDelMes).fill(null);
  const diasDelMes = Array.from({ length: diasEnElMes }, (_, i) => i + 1);
  const celdasCalendario = [...espaciosVacios, ...diasDelMes];


  return (
    <div className="p-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-vet-dark">Calendario de Citas</h1>
          <p className="text-vet-gray mt-1">Visualiza y organiza las consultas programadas.</p>
        </div>
        <Link 
          to="/citas/agendar"
          className="bg-vet-blue hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-sm"
        >
          <CalendarIcon size={20} />
          Agendar Nueva Cita
        </Link>
      </div>

      {/* CONTROLES DEL CALENDARIO */}
      <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
        
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button onClick={mesAnterior} className="p-2 hover:bg-white rounded-md transition-colors shadow-sm">
                <ChevronLeft size={20} className="text-vet-dark" />
              </button>
              <button onClick={mesSiguiente} className="p-2 hover:bg-white rounded-md transition-colors shadow-sm">
                <ChevronRight size={20} className="text-vet-dark" />
              </button>
            </div>
            <button 
              onClick={() => { setMesActual(10); setAnioActual(2026); }} // Botón "Hoy" (simulado)
              className="bg-gray-100 hover:bg-gray-200 text-vet-dark px-4 py-2 rounded-lg font-bold text-sm transition-colors"
            >
              Hoy
            </button>
            <h2 className="text-2xl font-bold text-vet-dark ml-4 capitalize">
              {MESES[mesActual]} de {anioActual}
            </h2>
          </div>

          {/* Toggle de vista Mes */}
          <div className="hidden md:flex bg-gray-100 rounded-lg p-1 text-sm font-bold text-vet-gray">
            <button className="px-4 py-1.5 bg-white text-vet-dark rounded-md shadow-sm">Mes</button>
            
          </div>
        </div>

        {/* CUADRÍCULA DEL CALENDARIO */}
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          
          {/* Días de la semana */}
          <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
            {DIAS_SEMANA.map(dia => (
              <div key={dia} className="py-3 text-center text-xs font-bold text-vet-gray tracking-wider">
                {dia}
              </div>
            ))}
          </div>

          {/* Días del mes */}
          <div className="grid grid-cols-7 auto-rows-fr">
            {celdasCalendario.map((dia, index) => {
              if (dia === null) {
                return <div key={`vacio-${index}`} className="min-h-[120px] bg-gray-50/50 border-b border-r border-gray-100"></div>;
              }

              // Buscar si hay citas para este día
              const citasDelDia = citas.filter(c => {
                const fecha = new Date(c.fecha); // c.fecha es "2026-12-15"
                return fecha.getDate() === dia &&
                      fecha.getMonth() === mesActual &&
                      fecha.getFullYear() === anioActual;
              });

              const esHoy = dia === 23 && mesActual === 10 && anioActual === 2026; // Simulamos que hoy es 23

              return (
                <div 
                  key={dia} 
                  className={`min-h-[120px] border-b border-r border-gray-100 p-2 transition-colors hover:bg-gray-50/50 flex flex-col
                    ${esHoy ? 'bg-vet-mint/30' : 'bg-white'}
                  `}
                >
                  <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full mb-1
                    ${esHoy ? 'bg-vet-green text-white' : 'text-vet-dark'}
                  `}>
                    {dia}
                  </span>

                  {/* Citas del día */}
                  <div className="flex-1 space-y-1 overflow-y-auto max-h-[80px] scrollbar-thin">
                    {citasDelDia.map(cita => (
                      <div 
                        key={cita.id} 
                        className={`${getColorCita(cita)} text-white text-[11px] font-semibold px-2 py-1 rounded-md cursor-pointer hover:opacity-90 transition-opacity truncate flex items-center gap-1`}
                        title={`${cita.hora} - ${cita.mascota_nombre} (${cita.motivo})`}
                      >
                        <Clock size={10} /> {cita.hora} - {cita.mascota_nombre}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}