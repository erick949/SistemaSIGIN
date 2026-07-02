// Pantalla de registro de nuevos clientes.
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="auth-screen">
      <div className="auth-screen__brand">
        <div className="auth-screen__logo">SIG<span>IN</span></div>
        <div>
          <h1 className="auth-screen__headline">Únete al invernadero.</h1>
          <p className="auth-screen__copy">
            Crea tu cuenta para ver el catálogo disponible y llevar el registro de tus compras.
          </p>
        </div>
        <span />
      </div>
      <div className="auth-screen__form-side">
        <RegisterForm />
      </div>
    </div>
  );
}
