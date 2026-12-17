// Pruebas de COMPONENTE con formulario: crear y editar productos (validaciones + POST/PUT a la API REST)
import React from 'react';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import AdminProductoForm from '../pages/admin/AdminProductoForm';
import { productosApi } from '../api/gasVolcanApi';
import { obtenerProducto } from '../data/baseDatos';
import { ADMIN, prepararCache, renderConApp } from '../test-utils';

const Rutas = () => (
  <Routes>
    <Route path="/admin/productos/nuevo" element={<AdminProductoForm />} />
    <Route path="/admin/productos/:codigo/editar" element={<AdminProductoForm />} />
  </Routes>
);
const escribir = (id, valor) => fireEvent.change(document.getElementById(id), { target: { value: valor } });
const guardar = () => fireEvent.click(screen.getByRole('button', { name: /guardar/i }));

describe('Formulario de productos (Administrador)', () => {
  beforeEach(() => { localStorage.clear(); prepararCache(); });
  afterEach(() => cleanup());

  it('valida código, precio, stock y descuento antes de llamar al backend', async () => {
    const crear = spyOn(productosApi, 'crear');
    renderConApp(<Rutas />, { ruta: '/admin/productos/nuevo', sesion: ADMIN });
    escribir('codigo', 'C1');
    escribir('precio', '-5');
    escribir('descuento', '95');
    guardar();
    expect(await screen.findByText('El nombre es obligatorio')).toBeTruthy();
    expect(screen.getByText(/al menos 3 caracteres/i)).toBeTruthy();
    expect(screen.getByText(/precio debe ser un número igual o mayor a 0/i)).toBeTruthy();
    expect(screen.getByText(/descuento/i, { selector: '.error-message' })).toBeTruthy();
    expect(screen.getByText('El stock es obligatorio')).toBeTruthy();
    expect(crear).not.toHaveBeenCalled();
  });

  it('crea un producto con POST /productos y lo agrega a la copia local', async () => {
    const crear = spyOn(productosApi, 'crear').and.callFake((p) => Promise.resolve({ ...p }));
    renderConApp(<Rutas />, { ruta: '/admin/productos/nuevo', sesion: ADMIN });
    escribir('codigo', 'cl005');
    escribir('nombre', 'Cilindro GLP 25 kg');
    escribir('categoriaId', 'comercial');
    escribir('precio', '30000');
    escribir('stock', '12');
    escribir('imagen', 'img/gas45.jpg');
    guardar();
    expect(await screen.findByText(/producto guardado/i)).toBeTruthy();
    const enviado = crear.calls.mostRecent().args[0];
    expect(enviado.codigo).toBe('CL005'); // se envía en mayúsculas
    expect(enviado.precio).toBe(30000);
    expect(obtenerProducto('CL005').nombre).toBe('Cilindro GLP 25 kg');
  });

  it('al editar, el código no se puede cambiar y se usa PUT /productos/{codigo}', async () => {
    const actualizar = spyOn(productosApi, 'actualizar').and.callFake((codigo, p) => Promise.resolve({ ...p }));
    renderConApp(<Rutas />, { ruta: '/admin/productos/CL002/editar', sesion: ADMIN });
    expect(document.getElementById('codigo').readOnly).toBeTrue();
    escribir('stock', '150');
    guardar();
    expect(await screen.findByText(/producto guardado/i)).toBeTruthy();
    expect(actualizar.calls.mostRecent().args[0]).toBe('CL002');
    expect(actualizar.calls.mostRecent().args[1].stock).toBe(150);
  });
});
