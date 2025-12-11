import React, { useEffect } from 'react';
import { corHex } from '../utils/funcoes';

function PainelDeCaptura({
  unidade,
  localAtual,
  capturarConstrucao,
  setPainelUnidadeAberto,
  cancelar,
  setCapturaEmAndamento,
  construcao
}) {

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.code === 'Escape') {
        e.preventDefault();
        cancelar();
      }

      if (e.code === 'Enter' || e.code === 'NumpadEnter') {
        e.preventDefault();
        setCapturaEmAndamento(true);
        setPainelUnidadeAberto(false);
        capturarConstrucao();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

    if (!unidade || !localAtual || !construcao) return null;

  const { linha, coluna } = localAtual;

    // Dados da construção completa
  const imagem = construcao?.imagem || 'default.png';
  const nome = construcao?.nome || 'Construção';
  const dono = construcao?.controladoPor || 'neutro';
  const capturaAtual = construcao?.capturaAtual ?? 0;
  const capturaMaxima = construcao?.captura ?? construcao?.capturaMaxima ?? 30;

  // Posição do painel
  const hexElement = document.getElementById(`hex-${linha}-${coluna}`);
  let top = 0;
  let left = 0;

  if (hexElement) {
    const rect = hexElement.getBoundingClientRect();
    top = rect.top + window.scrollY;
    left = rect.left + window.scrollX + rect.width + 10;
  }

  return (
    <div
      className="painel-embarque"
      style={{
        top: `${top}px`,
        left: `${left}px`,
        border: `2px solid ${corHex(unidade.cor)}`,
        boxShadow: `0 0 10px ${corHex(unidade.cor)}`
      }}
    >
      {/* Cabeçalho */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 26,
            height: 26,
            position: 'relative',
            flexShrink: 0
          }}>
            <div style={{
              backgroundColor: corHex(dono),
              width: '100%',
              height: '100%',
              WebkitMaskImage: `url(/img/construcoes/${imagem})`,
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskSize: 'contain',
              maskImage: `url(/img/construcoes/${imagem})`,
              maskRepeat: 'no-repeat',
              maskSize: 'contain'
            }} />
            <img
              src={`/img/construcoes/${imagem}`}
              alt={nome}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0.6
              }}
            />
          </div>
          <div style={{ fontSize: 13, color: corHex(dono) }}>
            <div><strong>{nome}</strong></div>
            <div>Controlado por: {dono}</div>
            <div style={{ color: 'gray' }}>({linha}, {coluna})</div>
          </div>
        </div>
      </div>

      {/* Corpo */}
      <p><strong>Unidade:</strong> {unidade.nome}</p>
      <p>
        {dono === unidade.cor ? (
          <>Deseja <span style={{ color: 'gold' }}>reparar</span> esta construção?</>
        ) : (
          <>Deseja <span style={{ color: 'red' }}>capturar</span> esta construção?</>
        )}
      </p>

      {/* Botões */}
      <div className="botoes">
        <button
          onClick={() => {
            setCapturaEmAndamento(true);
            setPainelUnidadeAberto(false);
            capturarConstrucao();
          }}
          style={{
            backgroundColor: 'black',
            color: 'limegreen',
            border: '1px solid limegreen',
            padding: '5px 10px',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          {dono === unidade.cor
            ? 'Confirmar Reparos?'
            : 'Confirmar Captura?'} [ENTER]
        </button>
        <button
          onClick={cancelar}
          style={{
            backgroundColor: 'black',
            color: 'limegreen',
            border: '1px solid limegreen',
            padding: '5px 10px',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          Cancelar [ESC]
        </button>
      </div>
    </div>
  );
}

export default PainelDeCaptura;
