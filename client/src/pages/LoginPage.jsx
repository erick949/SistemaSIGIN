// Pantalla de inicio de sesión (2.11.1). Panel de marca + formulario.
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="auth-screen">
      <div className="auth-screen__brand">
        <div className="auth-screen__logo">SIG<span>IN</span></div>
        <div>
          <h1 className="auth-screen__headline">Cada planta, bajo control.</h1>
          <p className="auth-screen__copy">
            Gestiona inventario, ventas y reportes de tu invernadero desde una sola plataforma,
            accesible desde cualquier dispositivo.
          </p>
        </div>
        <span />
      </div>
      <div className="auth-screen__form-side">
        <LoginForm />
      </div>
    </div>
  );
}
