import { useState, useEffect } from 'react';
import { Dog, Users, Calendar, CheckCircle, Activity } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';

const COLORES_ESPECIES = ['#0EA5E9', '#059669', '#F59E0B'];

const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export default function Inicio() {
  const [tarjetas, setTarjetas] = useState({
    mascotas: 0,
    duenos: 0,
    citasTotales: 0,
    citasCompletadas: 0,
  });
  const [datosVisitasMes, setDatosVisitasMes] = useState([]);
  const [datosEspecies, setDatosEspecies] = useState([]);

  const cargarDatos = async () => {
    try {
      const [resMascotas, resDuenos, resCitas] = await Promise.all([
        api.get('/mascotas'),
        api.get('/duenos'),
        api.get('/citas'),
      ]);

      const mascotas = resMascotas.data;
      const duenos = resDuenos.data;
      const citas = resCitas.data;

      setTarjetas({
        mascotas: mascotas.length,
        duenos: duenos.length,
        citasTotales: citas.length,
        citasCompletadas: citas.filter(c => c.estado === 'Completada').length,
      });

      const conteoEspecies = {};
      mascotas.forEach(m => {
        const esp = m.especie || 'Otro';
        conteoEspecies[esp] = (conteoEspecies[esp] || 0) + 1;
      });
      const especiesData = Object.entries(conteoEspecies).map(([nombre, valor]) => ({
        nombre,
        valor,
      }));
      setDatosEspecies(especiesData);

      const conteoMes = {};
      citas.forEach(c => {
        const fecha = new Date(c.fecha);
        const mes = fecha.getMonth();
        conteoMes[mes] = (conteoMes[mes] || 0) + 1;
      });
      const visitasData = [];
      for (let i = 0; i < 12; i++) {
        if (conteoMes[i]) {
          visitasData.push({ mes: MESES_CORTOS[i], visitas: conteoMes[i] });
        }
      }
      setDatosVisitasMes(visitasData.length > 0 ? visitasData : [{ mes: 'Sin datos', visitas: 0 }]);

    } catch {
      toast.error('Error al cargar las estadisticas');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargarDatos();
  }, []);

  const tarjetasResumen = [
    { titulo: 'Mascotas Atendidas', valor: tarjetas.mascotas.toString(), icono: <Dog size={24} />, color: 'text-vet-blue', bg: 'bg-blue-50' },
    { titulo: 'Duenos Registrados', valor: tarjetas.duenos.toString(), icono: <Users size={24} />, color: 'text-vet-green', bg: 'bg-green-50' },
    { titulo: 'Citas Totales', valor: tarjetas.citasTotales.toString(), icono: <Calendar size={24} />, color: 'text-purple-600', bg: 'bg-purple-50' },
    { titulo: 'Citas Completadas', valor: tarjetas.citasCompletadas.toString(), icono: <CheckCircle size={24} />, color: 'text-vet-yellow', bg: 'bg-yellow-50' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-vet-dark">Pagina Principal - Veterinaria</h1>
        <p className="text-vet-gray mt-1">Bienvenido al panel de control. Resumen general del sistema.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {tarjetasResumen.map((tarjeta, index) => (
          <div key={index} className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-vet-gray mb-1">{tarjeta.titulo}</p>
              <p className="text-3xl font-bold text-vet-dark">{tarjeta.valor}</p>
            </div>
            <div className={`p-3 rounded-full ${tarjeta.bg} ${tarjeta.color}`}>
              {tarjeta.icono}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="text-vet-blue" size={20} />
            <h2 className="text-xl font-bold text-vet-dark">Visitas por Mes</h2>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={datosVisitasMes} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#E2E8F0', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="visitas"
                  stroke="#0EA5E9"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0EA5E9', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-vet-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6">
            <Dog className="text-vet-green" size={20} />
            <h2 className="text-xl font-bold text-vet-dark">Mascotas por Especie</h2>
          </div>

          <div className="h-72 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={datosEspecies}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="valor"
                  nameKey="nombre"
                >
                  {datosEspecies.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORES_ESPECIES[index % COLORES_ESPECIES.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  formatter={(value) => <span className="text-vet-dark font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}