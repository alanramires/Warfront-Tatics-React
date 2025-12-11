// src/componentes/PainelErroCombate.js
import React from 'react';
import './PainelErroCombate.css';

export default function PainelErroCombate({ mensagem, onFechar }) {
  return (
    <div className="painel-erro-combate">
      <div className="painel-conteudo">
        <p>{mensagem}</p>
        <button onClick={onFechar}>Entendi</button>
      </div>
    </div>
  );
}
