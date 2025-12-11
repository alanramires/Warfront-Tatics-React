import React, { useState, useEffect } from 'react';
import { corHex } from '../utils/funcoes';
import { obterInfoDoHex, obterUnidadeCompleta } from '../utils/funcoes';
import './PainelDeDesembarque.css';

export default function PainelDeDesembarque({
  unidade,
  unidades,
  destino,
  unidadesTransportadas,
  hexesDisponiveis,
  cancelar,
  confirmarDesembarque,
  construcoes,
  construcoesEmCampo,
  terrenos,
  mapa,
  mapaCompleto,
  setDesembarqueEmAndamento,
  unidadesEmCampo,
  setUnidadesEmCampo,
  setCombustivelTemporario,
  armas
}) {
  const [selecionada, setSelecionada] = useState(null);
  const [mapaDeDestino, setMapaDeDestino] = useState({});
  const [hexesMemorizados] = useState(hexesDisponiveis);

  useEffect(() => {
    console.log("📦 hexesDisponiveis recebidos no PainelDeDesembarque:");
    console.table(hexesDisponiveis);
  }, [hexesDisponiveis]);

  useEffect(() => {
    function handleKeyDown(e) {
      const key = e.key;

      if (e.code === 'Escape') {
        if (selecionada) {
          setSelecionada(null);
        } else {
          cancelar();
        }
      }

      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && Object.keys(mapaDeDestino).length > 0) {
        confirmarDesembarque(mapaDeDestino);
      }

      if (!selecionada && /^[1-9]$/.test(key)) {
        const index = parseInt(key, 10) - 1;
        if (index < unidadesTransportadas.length) {
          setSelecionada(unidadesTransportadas[index].id);
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selecionada, mapaDeDestino, unidadesTransportadas]);

function definirDestino(hex) {
  if (!selecionada) return;

  // ❌ Bloqueia seleção do transportador
  if (selecionada === unidade.id) {
    console.warn("🚫 Tentativa de mover o transportador ignorada.");
    return;
  }

  // ✅ Continua normalmente para os filhos
  setMapaDeDestino(prev => ({ ...prev, [selecionada]: hex }));
  setSelecionada(null);
}



  function voltarOuCancelar() {
    if (selecionada) {
      setSelecionada(null);
    } else {
      cancelar();
    }
  }

  const hexElement = document.getElementById(`hex-${destino.linha}-${destino.coluna}`);
  let top = 0, left = 0;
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
      {!selecionada && (
        <>
          <p><strong>Unidades embarcadas:</strong></p>
          <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
  {unidadesTransportadas.map((u, index) => {

    const passageiro = obterUnidadeCompleta(u.id, unidades, unidadesEmCampo, armas);
    if (!passageiro) return null;

    return (
      <li key={u.id} style={{ marginBottom: 4 }}>
        <button
          className="unidade-desembarque"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
          }}
          onClick={() => setSelecionada(u.id)}
        >
          <div style={{ width: 40, height: 40, position: 'relative', flexShrink: 0 }}>
            <div
              style={{
                backgroundColor: corHex(u.cor),
                width: '100%',
                height: '100%',
                WebkitMaskImage: `url(/img/unidades/${passageiro.imagem})`,
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskSize: 'contain',
                WebkitMaskPosition: 'center',
                maskImage: `url(/img/unidades/${passageiro.imagem})`,
                maskRepeat: 'no-repeat',
                maskSize: 'contain',
                maskPosition: 'center',
              }}
            />
            <img
              src={`/img/unidades/${passageiro.imagem}`}
              alt={u.nome}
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
          <span style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            whiteSpace: 'nowrap'
          }}>
            <span>
              {index < 9 ? `[${index + 1}] ` : ''} {u.nome} ({u.tropasAtual})
              {mapaDeDestino[u.id] && (
                <span style={{ fontSize: '0.8em', marginLeft: 6 }}>
                  → ({mapaDeDestino[u.id].linha},{mapaDeDestino[u.id].coluna})
                </span>
              )}
            </span>
            <span style={{ fontSize: '0.9em', color: 'red', textAlign: 'right' }}>
 {Array.isArray(passageiro.armasEmbarcadas) && passageiro.armasEmbarcadas.length > 1
                              ? passageiro.armasEmbarcadas.map((a, idx) => `${idx === 0 ? '🎯' : '🚀'}: ${a.municaoAtual}`).join('  ')
                              : `🎯: ${passageiro.armasEmbarcadas?.[0]?.municaoAtual ?? '?'}`}
                            🛢️ {passageiro.combustivelAtual}
            </span>
          </span>
        </button>
      </li>
    );
  })}
</ul>


          <div className="botoes">
            <button onClick={voltarOuCancelar}>Cancelar [ESC]</button>
            <button
            onClick={() => {
              const mapaFiltrado = Object.fromEntries(
                  Object.entries(mapaDeDestino).filter(([id]) => parseInt(id) !== unidade.id)
                );
                confirmarDesembarque(mapaFiltrado);
              setDesembarqueEmAndamento(true);
            }}
            disabled={Object.keys(mapaDeDestino).length === 0}
          >
            Confirmar [ENTER]
          </button>
          </div>
        </>
      )}

      {selecionada && (
        <>
          <p><strong>Escolha o destino para:</strong></p>
          <p style={{ fontWeight: 'bold', marginBottom: 6 }}>
            {unidadesTransportadas.find(u => u.id === selecionada)?.nome}
          </p>
          <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
            {hexesMemorizados.map((hex, idx) => {
              const ocupado = Object.values(mapaDeDestino).some(h =>
                h.linha === hex.linha && h.coluna === hex.coluna
              );
              const info = obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, hex.linha, hex.coluna);
              return (
                <li key={idx} style={{ marginBottom: 4 }}>
                  <button
                    className={`hex-desembarque ${ocupado ? 'ocupado' : ''}`}
                    disabled={ocupado}
                    onClick={() => definirDestino(hex)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      backgroundColor: mapaDeDestino[selecionada]?.linha === hex.linha && mapaDeDestino[selecionada]?.coluna === hex.coluna ? corHex(unidade.cor) : 'black',
                      color: 'lime',
                      border: `1px solid ${corHex(unidade.cor)}`,
                      padding: '4px 6px'
                    }}
                  >
                    <div style={{ width: 40, height: 40, position: 'relative', flexShrink: 0 }}>
                      {info.tipo === 'construcao' ? (
                        <>
                          <div
                            style={{
                              backgroundColor: corHex(info.cor),
                              width: '100%',
                              height: '100%',
                              WebkitMaskImage: `url(/img/construcoes/${info.imagem})`,
                              WebkitMaskRepeat: 'no-repeat',
                              WebkitMaskSize: 'contain',
                              WebkitMaskPosition: 'center',
                              maskImage: `url(/img/construcoes/${info.imagem})`,
                              maskRepeat: 'no-repeat',
                              maskSize: 'contain',
                              maskPosition: 'center',
                            }}
                          />
                          <img
                            src={`/img/construcoes/${info.imagem}`}
                            alt={info.nome}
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
                        </>
                      ) : (
                        <img
                          src={`/img/tiles/${info.imagem}`}
                          alt={info.nome}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: 4
                          }}
                        />
                      )}
                    </div>

                    <span style={{ flexGrow: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>
                      ({hex.linha},{hex.coluna}) - {info.nome} [{info.categoria || hex.categoria}]
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
              onClick={voltarOuCancelar}
              style={{
                backgroundColor: 'black',
                color: 'lime',
                border: `1px solid ${corHex(unidade.cor)}`,
                padding: '5px 10px',
                borderRadius: 4,
                cursor: 'pointer',
                marginTop: 10
              }}
              onMouseOver={e => {
                e.currentTarget.style.backgroundColor = 'lime';
                e.currentTarget.style.color = 'black';
                e.currentTarget.style.fontWeight = 'bold';
              }}
              onMouseOut={e => {
                e.currentTarget.style.backgroundColor = 'black';
                e.currentTarget.style.color = 'lime';
                e.currentTarget.style.fontWeight = 'normal';
              }}
            >
              Voltar
            </button>

        </>
      )}
    </div>
  );
}
