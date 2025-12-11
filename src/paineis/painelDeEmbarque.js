// src/paineis/painelDeEmbarque.js
import React, { useState, useEffect } from 'react';
import { corHex } from '../utils/funcoes';

function PainelDeEmbarque({ unidade, destino, transportadoresProximos, embarcarNaUnidade, setPainelUnidadeAberto, cancelar, setEmbarqueEmAndamento}) {
  const [transportadorSelecionado, setTransportadorSelecionado] = useState(null);
  const listaTransportadores = [...transportadoresProximos];


  // ESC e ENTER
  useEffect(() => {
    function handleKeyDown(e) {
      const key = e.key;

      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && transportadorSelecionado) {
        e.preventDefault();
        setPainelUnidadeAberto(false);
        embarcarNaUnidade(unidade, transportadorSelecionado.id);
        return;
      }

      if (e.code === 'Escape') {
        if (transportadorSelecionado) {
          setTransportadorSelecionado(null);
        } else {
          cancelar();
        }
      }

      if (!transportadorSelecionado && /^[1-9]$/.test(key)) {
        const index = parseInt(key, 10) - 1;
        if (index < transportadoresProximos.length) {
          setTransportadorSelecionado(transportadoresProximos[index]);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transportadorSelecionado, transportadoresProximos]);

  if (!unidade || !destino) return null;

  // POSICIONAMENTO
  const hexElement = document.getElementById(`hex-${destino.linha}-${destino.coluna}`);
  const isEsquerda = false; // se quiser calcular com base no centro do mapa depois

  let top = 0;
  let left = 0;

  if (hexElement) {
    const rect = hexElement.getBoundingClientRect();
    top = rect.top + window.scrollY;
    left = isEsquerda
      ? rect.left + window.scrollX - 290
      : rect.left + window.scrollX + rect.width + 10;
  }

  return (
    <div
      className="painel-embarque"
      style={{
        top: `${top}px`,
        left: `${left}px`,
        position: 'absolute',
        backgroundColor: 'rgba(17, 17, 17, 0.85)',
        border: `2px solid ${corHex(unidade.cor)}`,
        borderRadius: '8px',
        padding: '10px',
        width: '300px',
        zIndex: 200,
        fontFamily: 'sans-serif',
        fontSize: '0.9em',
        color: 'white',
        boxShadow: `0 0 10px ${corHex(unidade.cor)}`
      }}
    >
      {!transportadorSelecionado && (
        <>
          <p><strong>Transportadores disponíveis:</strong></p>
          <ul style={{ paddingLeft: 12 }}>
            {listaTransportadores.map((t, index) => (
              <li key={t.id} style={{ marginBottom: 4 }}>
                <button
                  onClick={() => setTransportadorSelecionado(t)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    minWidth: 200,
                    padding: 6,
                    backgroundColor: 'black',
                    border: '1px solid lime',
                    borderRadius: 4,
                    color: 'lime',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'limegreen';
                    e.currentTarget.style.color = 'black';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'black';
                    e.currentTarget.style.color = 'lime';
                  }}
                >
                  <div style={{ width: 40, height: 40, position: 'relative', flexShrink: 0 }}>
                    <div
                      style={{
                        backgroundColor: corHex(t.cor),
                        width: '100%',
                        height: '100%',
                        WebkitMaskImage: `url(/img/unidades/${t.imagem})`,
                        WebkitMaskRepeat: 'no-repeat',
                        WebkitMaskSize: 'contain',
                        WebkitMaskPosition: 'center',
                        maskImage: `url(/img/unidades/${t.imagem})`,
                        maskRepeat: 'no-repeat',
                        maskSize: 'contain',
                        maskPosition: 'center',
                      }}
                    />
                    <img
                      src={`/img/unidades/${t.imagem}`}
                      alt={t.nome}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0.6,
                        zIndex: 1
                      }}
                    />
                  </div>
                  <span style={{ flexGrow: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>
                    {index < 9 ? `[${index + 1}] ` : ''} {t.nome} ({t.posicao.linha},{t.posicao.coluna})
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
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
        </>
      )}

      {transportadorSelecionado && (
        <>
         
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <div style={{ width: 60, height: 60, position: 'relative' }}>
        <div
          style={{
            backgroundColor: corHex(transportadorSelecionado.cor),
            width: '100%',
            height: '100%',
            WebkitMaskImage: `url(/img/unidades/${transportadorSelecionado.imagem})`,
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskSize: 'contain',
            maskImage: `url(/img/unidades/${transportadorSelecionado.imagem})`,
            maskRepeat: 'no-repeat',
            maskSize: 'contain',
          }}
        />
        <img
          src={`/img/unidades/${transportadorSelecionado.imagem}`}
          alt={transportadorSelecionado.nome}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0.6,
            zIndex: 1,
          }}
        />
      </div>
      <span style={{ fontWeight: 'bold', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
        <strong>Embarcar em <br/>{transportadorSelecionado.nome} ({transportadorSelecionado.posicao.linha},{transportadorSelecionado.posicao.coluna})?</strong>
      </span>
    </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            <button
              onClick={() => {
                setPainelUnidadeAberto(false);
                embarcarNaUnidade(unidade, transportadorSelecionado.id);
                setEmbarqueEmAndamento(true);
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
              Confirmar Embarque [ENTER]
            </button>
            <button
              onClick={() => setTransportadorSelecionado(null)}
              style={{
                backgroundColor: 'black',
                color: 'limegreen',
                border: '1px solid limegreen',
                padding: '5px 10px',
                borderRadius: 4,
                cursor: 'pointer'
              }}
            >
              Voltar [ESC]
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default PainelDeEmbarque;
