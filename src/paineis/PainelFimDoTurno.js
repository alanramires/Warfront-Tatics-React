import React, { useState, useEffect } from 'react';
import './PainelFimDoTurno.css';
import { corHex } from '../utils/funcoes';

function PainelFimDoTurno({ cor, mensagem, onConfirmar, onCancelar }) {
  // Atalhos de Teclado
  useEffect(() => {
  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.code === 'NumpadEnter') {
      e.preventDefault();
      onConfirmar(); // ⏎ Sim
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancelar(); // ❌ Cancelar
    }
  }

  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, []);

  if (!mensagem) return null;

  return (
    <div className="painel-fim-overlay">
      <div className="painel-fim" style={{ borderColor: corHex(cor) }}>
        <img
          src={`/img/generais/${cor}.png`}
          alt={`General ${cor}`}
          className="painel-fim-imagem"
        />
        <strong style={{ fontSize: '13px', marginTop: '4px' }}>{cor.toUpperCase()}</strong>
        <div className="painel-fim-texto">{mensagem}</div>
        <div className="painel-fim-botoes">
          <button className="painel-fim-botao confirmar" onClick={onConfirmar}>✔️ Sim [ENTER]</button>
          <button className="painel-fim-botao cancelar" onClick={onCancelar}>❌ Cancelar [ESC]</button>
        </div>
      </div>
    </div>
  );
}

export default PainelFimDoTurno;
