// Pruebas de COMPONENTE con formulario: registro de clientes (validaciones, autocompletar y POST /auth/register)
import React from 'react';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import Registro from '../pages/Registro';
import { authApi } from '../api/gasVolcanApi';
import { errorHttp, prepararCache, renderConApp } from '../test-utils';

// Llena el formulario completo con datos válidos (se puede cambiar alguno con "cambios")
function llenar(cambios = {}) {
  const datos = {
    run: '190110222', nombre: 'ana', apellidos: 'pérez soto', correo: 'Ana@Gmail.com',
    contrasena: 'ana123', confirmarContrasena: 'ana123', direccion: 'av. libertad 1234', ...cambios,
  };
  Object.entries(datos).forEach(([id, valor]) => fireEvent.change(document.getElementById(id), { target: { value: valor } }));
  fireEvent.change(document.getElementById('region'), { target: { value: 'Región de Ñuble' } });
  fireEvent.change(document.getElementById('comuna'), { target: { value: 'Chillán' } });
}
const registrar = () => fireEvent.click(screen.getByRole('button', { name: /registrar/i }));

describe('Componente Registro', () => {
  beforeEach(() => { localStorage.clear(); prepararCache(); });
  afterEach(() => cleanup());

  it('los campos tienen etiqueta, autocompletar y texto de ayuda', () => {
    renderConApp(<Registro />, { ruta: '/registro' });
    const correo = screen.getByLabelText('Correo');
    expect(correo.getAttribute('autocomplete')).toBe('email');
    expect(correo.getAttribute('list')).toBe('correo-sugerencias');
    expect(screen.getByLabelText('Contraseña').getAttribute('autocomplete')).toBe('new-password');
    expect(document.getElementById('run-ayuda').textContent).toMatch(/sin puntos ni guion/i);
  });

  it('con un RUN de dígito verificador incorrecto muestra el error y no llama al backend', async () => {
    const api = spyOn(authApi, 'registrar');
    renderConApp(<Registro />, { ruta: '/registro' });
    llenar({ run: '190110221' });
    registrar();
    expect(await screen.findByText(/RUN no válido/)).toBeTruthy();
    expect(api).not.toHaveBeenCalled();
  });

  it('si las contraseñas no coinciden, avisa y no envía', async () => {
    const api = spyOn(authApi, 'registrar');
    renderConApp(<Registro />, { ruta: '/registro' });
    llenar({ confirmarContrasena: 'otra12' });
    registrar();
    expect(await screen.findByText(/no coinciden/i)).toBeTruthy();
    expect(api).not.toHaveBeenCalled();
  });

  it('con datos válidos envía POST /auth/register como Cliente y muestra el éxito', async () => {
    const api = spyOn(authApi, 'registrar').and.returnValue(Promise.resolve({}));
    renderConApp(<Registro />, { ruta: '/registro' });
    llenar();
    registrar();
    expect(await screen.findByText(/cuenta creada con éxito/i)).toBeTruthy();
    const enviado = api.calls.mostRecent().args[0];
    expect(enviado.tipoUsuario).toBe('Cliente');
    expect(enviado.correo).toBe('ana@gmail.com'); // se envía en minúsculas
    expect(enviado.nombre).toBe('Ana');
  });

  it('si el backend responde 409 (correo repetido) muestra su mensaje', async () => {
    spyOn(authApi, 'registrar').and.returnValue(Promise.reject(errorHttp(409, 'Ya existe una cuenta con ese correo')));
    renderConApp(<Registro />, { ruta: '/registro' });
    llenar();
    registrar();
    expect((await screen.findByRole('alert')).textContent).toMatch(/Ya existe una cuenta con ese correo/);
  });
});
