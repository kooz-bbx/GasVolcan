import React from 'react';
import { sugerenciasCorreo } from '../utils/validaciones';

// Lista de sugerencias (<datalist>) para un campo de correo.
// Se conecta al input con list="<id>". Props: id y valor (lo que va escrito).
const SugerenciasCorreo = ({ id, valor }) => (
  <datalist id={id}>
    {sugerenciasCorreo(valor).map((s) => (
      <option key={s} value={s} />
    ))}
  </datalist>
);

export default SugerenciasCorreo;
