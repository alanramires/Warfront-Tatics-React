import React, { useEffect } from 'react';
import './PainelInicioDoTurno.css';
import { corHex } from '../utils/funcoes';

function PainelInicioDoTurno({
  cor,
  mensagem,
  onCancelar,
  setExecutarQuedaAerea // 🔹 nova prop
}) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        onCancelar();                 // 👈 fecha painel visualmente
        setExecutarQuedaAerea(true); // 👈 sinaliza para o pai executar depois
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!mensagem) return null;

  return (
    <div className="painel-inicio-overlay">
      <div className="painel-inicio" style={{ borderColor: corHex(cor) }}>
        <img
          src={`/img/generais/${cor}.png`}
          alt={`General ${cor}`}
          className="painel-inicio-imagem"
        />
        <div className="painel-inicio-titulo">{cor.toUpperCase()}</div>
        <div className="painel-inicio-texto">{mensagem}</div>
        <button
          className="painel-inicio-ok"
          onClick={() => {
            onCancelar();                 // 👈 fecha painel
            setExecutarQuedaAerea(true); // 👈 executa depois no App.js
          }}
        >
          ✅ OK [ENTER]
        </button>
      </div>
    </div>
  );
}

export default PainelInicioDoTurno;
