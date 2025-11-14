import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import './Register.css';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { register, isLoading, error } = useAuthStore();
  const navigate = useNavigate();

  const calculatePasswordStrength = (password) => {
    if (password.length < 6) return 0;
    if (password.length < 10) return 1;
    if (password.length < 14) return 2;
    return 3;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (formData.username.length < 3) {
      newErrors.username = 'Имя пользователя должно быть не менее 3 символов';
    }

    if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен быть не менее 6 символов';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    try {
      await register(formData.username, formData.password, formData.email || undefined);
      navigate('/');
    } catch (err) {
    }
  };

  const strengthClass = passwordStrength === 0 ? '' : 
                        passwordStrength === 1 ? 'weak' : 
                        passwordStrength === 2 ? 'medium' : 'strong';

  return (
    <div className="auth-container">
      <div className="auth-header">
        <div className="auth-icon">👤</div>
        <h1 className="auth-title">Регистрация</h1>
        <p className="auth-subtitle">Создайте новый аккаунт</p>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Имя пользователя</label>
          <input
            type="text"
            className={`form-input ${errors.username ? 'error' : ''}`}
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Введите имя пользователя"
            minLength="3"
            required
            autoComplete="username"
          />
          <div className="form-hint">Минимум 3 символа</div>
          {errors.username && (
            <div className="form-error">{errors.username}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">
            Email <span className="optional">(необязательно)</span>
          </label>
          <input
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@email.com"
            autoComplete="email"
          />
          {errors.email && (
            <div className="form-error">{errors.email}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Пароль</label>
          <input
            type="password"
            className={`form-input ${errors.password ? 'error' : ''}`}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Введите пароль"
            minLength="6"
            required
            autoComplete="new-password"
          />
          <div className="password-strength">
            <div className={`password-strength-bar ${strengthClass}`}></div>
          </div>
          <div className="form-hint">Минимум 6 символов</div>
          {errors.password && (
            <div className="form-error">{errors.password}</div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Подтверждение пароля</label>
          <input
            type="password"
            className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Повторите пароль"
            required
            autoComplete="new-password"
          />
          {errors.confirmPassword && (
            <div className="form-error">{errors.confirmPassword}</div>
          )}
        </div>

        <button type="submit" className="btn-submit" disabled={isLoading}>
          {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>

      <div className="auth-divider">или</div>

      <div className="auth-link">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </div>
    </div>
  );
}

