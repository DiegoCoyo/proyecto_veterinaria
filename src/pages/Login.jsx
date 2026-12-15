import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Dog, ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api'; 
import { AuthContext } from '../context/AuthContextBase';

const crearTextoCaptcha = () => {
  const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let nuevoCaptcha = '';
  for (let i = 0; i < 5; i++) {
    nuevoCaptcha += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  return nuevoCaptcha;
};

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { iniciarSesion } = useContext(AuthContext);

  const [captchaTexto, setCaptchaTexto] = useState(() => crearTextoCaptcha());
  const [captchaInput, setCaptchaInput] = useState('');

  // --- ESTADOS PARA EL BLOQUEO ---
  const [intentos, setIntentos] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);

  const generarCaptcha = () => {
    setCaptchaTexto(crearTextoCaptcha());
    setCaptchaInput('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (bloqueado) return;

    if (!correo || !password) {
      toast.error('Por favor, llena todos los campos.');
      return;
    }

    if (captchaInput.toUpperCase() !== captchaTexto) {
      toast.error('El CAPTCHA es incorrecto.');
      generarCaptcha();
      return;
    }

    try {
      // LOGIN REAL CONTRA EL BACKEND (NestJS)
      const respuesta = await api.post('/auth/login', {
        correo,
        password,
      });

      // Guardamos token, rol y nombre en el contexto
      iniciarSesion({
        token: respuesta.data.token,
        rol: respuesta.data.usuario.rol,
        nombre: respuesta.data.usuario.nombre,
        id: respuesta.data.usuario.id,
      });

      toast.success(`Bienvenido, ${respuesta.data.usuario.nombre}`);
      navigate('/');

    } catch {
      // Lógica de intentos fallidos (el backend responde 401 si las credenciales son incorrectas)
      const nuevosIntentos = intentos + 1;
      setIntentos(nuevosIntentos);
      generarCaptcha();

      if (nuevosIntentos >= 3) {
        setBloqueado(true);
        toast.error('Cuenta bloqueada por 3 intentos fallidos. Espera 10 segundos.');

        // Temporizador para desbloquear (en el backend sera de 5 min)
        setTimeout(() => {
          setBloqueado(false);
          setIntentos(0);
          toast.success('Puedes intentar ingresar nuevamente.');
        }, 10000);
      } else {
        toast.error(`Credenciales incorrectas. Intento ${nuevosIntentos} de 3.`);
      }
    }
  };


  return (
    <div className="min-h-screen flex bg-vet-bg">
      
      <div 
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?q=80&w=2070&auto=format&fit=crop')" }} 
      >
        <div className="absolute inset-0 bg-vet-dark/60 mix-blend-multiply"></div>
        <div className="relative z-10 p-12 flex flex-col justify-end w-full">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
            <Dog className="text-vet-mint w-16 h-16 mb-4" />
            <h2 className="text-white text-4xl font-bold mb-3 tracking-tight">Veterinaria</h2>
            <p className="text-gray-200 text-lg">
              Cuidando la salud de tus mejores amigos. Gestion medica integral para tu veterinaria.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-vet-white">
        <div className="w-full max-w-md">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-vet-dark mb-2">Iniciar Sesion</h1>
            <p className="text-vet-gray">Ingresa tus datos para acceder al sistema</p>
          </div>

          {/* Alerta de Bloqueo */}
          {bloqueado && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-start gap-3">
              <AlertTriangle className="shrink-0 mt-0.5" size={20} />
              <div>
                <p className="font-bold">Cuenta temporalmente bloqueada</p>
                <p className="text-sm">Has excedido el número de intentos. Espera unos segundos.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className={`space-y-5 ${bloqueado ? 'opacity-50 pointer-events-none' : ''}`}>
            
            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Correo</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-vet-gray" />
                </div>
                <input 
                  type="email" 
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  placeholder="ejemplo@gmail.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">Contraseña</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-vet-gray" />
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-vet-dark mb-1">CAPTCHA</label>
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-between bg-vet-mint border border-vet-green/30 rounded-lg px-4 py-3 select-none w-32">
                  <span className="font-mono text-xl font-bold text-vet-green tracking-widest italic">
                    {captchaTexto}
                  </span>
                  <button type="button" onClick={generarCaptcha} className="text-vet-green hover:text-vet-dark">
                    <RefreshCw size={16} />
                  </button>
                </div>
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <ShieldCheck className="h-5 w-5 text-vet-gray" />
                  </div>
                  <input 
                    type="text" 
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-vet-green uppercase"
                    placeholder="Escribe el codigo"
                    required
                  />
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-vet-green hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-all shadow-md mt-4"
            >
              Ingresar al Sistema
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-3 text-center">
            <Link to="/recuperar-password" className="text-sm text-vet-blue hover:text-blue-700 font-medium">
              ¿Olvidaste tu contraseña?
            </Link>
            <p className="text-sm text-vet-gray">
              ¿No tienes una cuenta?{' '}
              <Link to="/registro" className="text-vet-green hover:text-green-700 font-bold">
                Registrate aqui
              </Link>
            </p>
          </div>

          <div className="text-center mt-12 text-xs text-vet-gray">
            © {new Date().getFullYear()} VetCare. Todos los derechos reservados.
          </div>

        </div>
      </div>
    </div>
  );
}