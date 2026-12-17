import React, { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import Seccion from '../components/Seccion';
import SugerenciasCorreo from '../components/SugerenciasCorreo';
import { useAuth } from '../context/AuthContext';
import { estadoHttp, mensajeDeError } from '../api/http';
import { rutaInicioPorRol } from '../services/usuarioService';
import { errorContrasena, errorCorreo } from '../utils/validaciones';

const Login = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { correo: '', contrasena: '' } });
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const onSubmit = async ({ correo, contrasena }) => {
    try {
      const usuario = await iniciarSesion(correo, contrasena);
      setError('');
      navigate(rutaInicioPorRol(usuario.tipoUsuario));
    } catch (e) {
      setError(estadoHttp(e) === 401 ? 'Correo o contraseña incorrectos.' : mensajeDeError(e));
    }
  };

  return (
    <Seccion titulo="Iniciar Sesión" icono="bi-box-arrow-in-right" className="gv-login">
      <Form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-3">
          <Form.Label htmlFor="correo">Correo</Form.Label>
          <Form.Control id="correo" type="email" placeholder="nombre@duoc.cl" autoComplete="username"
            list="correo-sugerencias" aria-describedby="correo-ayuda" isInvalid={!!errors.correo}
            {...register('correo', { required: 'El correo es obligatorio', validate: (v) => errorCorreo(v) || true })} />
          <SugerenciasCorreo id="correo-sugerencias" valor={watch('correo')} />
          <Form.Text id="correo-ayuda" muted>Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com.</Form.Text>
          {errors.correo && <div className="error-message">{errors.correo.message}</div>}
        </div>
        <div className="mb-3">
          <Form.Label htmlFor="contrasena">Contraseña</Form.Label>
          <Form.Control id="contrasena" type="password" maxLength={10} placeholder="Entre 4 y 10 caracteres"
            autoComplete="current-password"
            isInvalid={!!errors.contrasena}
            {...register('contrasena', { required: 'La contraseña es obligatoria', validate: (v) => errorContrasena(v) || true })} />
          {errors.contrasena && <div className="error-message">{errors.contrasena.message}</div>}
        </div>
        {error && (
          <Alert variant="danger" role="alert">
            {error} Si aún no tienes cuenta, <Link to="/registro">regístrate aquí</Link>.
          </Alert>
        )}
        <Button type="submit" className="btn-enviar w-100"><i className="bi bi-box-arrow-in-right" /> Iniciar Sesión</Button>
      </Form>
      <p className="text-center mt-3">¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
    </Seccion>
  );
};

export default Login;
