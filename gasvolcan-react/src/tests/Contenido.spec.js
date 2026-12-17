// Pruebas de CONTENIDO WEB: video embebido y mapa (iframes) con título accesible
import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Nosotros from '../pages/Nosotros';
import Contacto from '../pages/Contacto';

describe('Contenido web embebido', () => {
  afterEach(() => cleanup());

  it('Nosotros muestra el video de la SEC embebido desde YouTube', () => {
    render(<MemoryRouter><Nosotros /></MemoryRouter>);
    const video = screen.getByTitle(/medidas de seguridad en la venta de cilindros/i);
    expect(video.tagName).toBe('IFRAME');
    expect(video.getAttribute('src')).toContain('youtube.com/embed/');
  });

  it('Contacto muestra el mapa de Chillán embebido', () => {
    render(<MemoryRouter><Contacto /></MemoryRouter>);
    const mapa = screen.getByTitle(/mapa de chillán/i);
    expect(mapa.getAttribute('src')).toContain('maps.google.com');
  });
});
