import React, { useState, useEffect } from 'react';
import { obterInfoDoHex, obterUnidadeCompleta } from '../utils/funcoes';
import { corHex } from '../utils/funcoes';
import './PainelUnidade.css';

function PainelUnidade({ 
  unidade, 
  unidades, 
  unidadeModelo, 
  movimentoTemporario, 
  combustivelTemporario,
  unidadesEmCampo, 
  fechar, 
  mapaCompleto,
  construcoes, 
  construcoesEmCampo,
  terrenos,
  armas }) {

  const [posicao, setPosicao] = useState({ top: 20, right: 20 });
  const unidadeCompleta = obterUnidadeCompleta(unidade.id, unidades, unidadesEmCampo, armas);
 // console.log("unidade pra exibir no painel ", unidadeCompleta );
  const infoHex = unidade.posicao
  ? obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, unidade.posicao.linha, unidade.posicao.coluna)
  : null;

//console.log("Info do Hex Ocupado: ", infoHex);
  if (!unidadeModelo) {
    console.warn('Unidade modelo não encontrada para:', unidade.nome);
    return null;
  }
 
    // FUNÇÕES DE ARRASTAR A TELA
    function iniciarDrag(e) {
     e.preventDefault();
     const painel = document.getElementById('painel-unidade');
     const rect = painel.getBoundingClientRect();
     const offsetX = e.clientX - rect.left;
     const offsetY = e.clientY - rect.top;
 
     function moverMouse(e) {
       setPosicao({
         top: e.clientY - offsetY,
         left: e.clientX - offsetX,
         bottom: null,
         right: null,
       });
     }
 
     function soltarMouse() {
       document.removeEventListener('mousemove', moverMouse);
       document.removeEventListener('mouseup', soltarMouse);
     }
 
     document.addEventListener('mousemove', moverMouse);
     document.addEventListener('mouseup', soltarMouse);
   }
 
   // Posicionamento dinâmico baseado no mouse
   const estiloPainel = {
     position: 'fixed',
     ...(posicao.top !== undefined && { top: posicao.top }),
     ...(posicao.left !== undefined && { left: posicao.left }),
     ...(posicao.right !== undefined && { right: posicao.right }),
     ...(posicao.bottom !== undefined && { bottom: posicao.bottom }),
     zIndex: 1000
   };
  
  const imagem = unidadeModelo.imagem || unidade.imagem || 'default.png';

  return (
    <div
    id="painel-unidade"
    onMouseDown={iniciarDrag}
    className="painel-unidade"
    style={{
      ...estiloPainel,
      border: `2px solid ${corHex(unidade.cor)}`,
      color: corHex(unidade.cor),
      boxShadow: `0 0 10px ${corHex(unidade.cor)}`,
    }}
 
    >
     {/* Miniatura Colorida da Unidade */}
     <div style={{ 
        position: 'relative', 
        width: '80px', 
        height: '80px', 
        margin: '0 auto 0px auto' 
      }}>
        {/* Camada Colorida */}
        <div
          style={{
            backgroundColor: corHex(unidade.cor) || 'white',
            width: '100%',
            height: '100%',
            WebkitMaskImage: `url(/img/unidades/${imagem})`,
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskSize: 'contain',
            maskImage: `url(/img/unidades/${imagem})`,
            maskRepeat: 'no-repeat',
            maskSize: 'contain',
          }}
        />
        {/* Arte Original por Cima */}
        <img
          src={`/img/unidades/${imagem}`}
          alt={unidade.nome}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0.7,
          }}
        />
      </div>
      {/* Nome e Facção */}
      <div className="painel-unidade-header">
        <strong>{unidade.nome} ({unidade.cor})</strong>
        <span className="fechar" onClick={fechar}>❌</span>
      </div>

      <div className="painel-unidade-corpo">
        <p><strong>TROPAS:</strong> {unidade.tropasAtual} / 10</p>
        <p><strong>MOVIMENTO:</strong> {movimentoTemporario ?? unidade.movimento ?? unidadeModelo.movimento}</p>
       <p>
  <strong>COMBUSTÍVEL:</strong>{' '}
  <span style={{
    color: (combustivelTemporario ?? unidade.combustivelAtual) < unidadeModelo.combustivel * 0.15 ? 'red' : 'inherit'
  }}>
    {combustivelTemporario ?? unidade.combustivelAtual} / {unidadeModelo.combustivel}
  </span>
</p>

        <p><strong>Posição Atual:</strong> {unidade.posicao?.linha},{unidade.posicao?.coluna}</p>


{/* Lista as armas carregadas pela unidade */}
{Array.isArray(unidade.armasEmbarcadas) && unidade.armasEmbarcadas.length > 0 && (
  <>
  <hr />
  <div className="armas">
    <h3>Armas:</h3>
    <ul>
  {unidade.armasEmbarcadas.map((arma, index) => {
    const armaModelo = armas.find(a => a.id === arma.idArma);
    const modeloUnidadeArma = unidadeModelo.armas?.find(a => a.idArma === arma.idArma);

    return (
      <li key={index}>
         {index === 0 ? '🎯' : '🚀'} {arma.nome} <br />
        Munição: {arma.municaoAtual ?? '??'} / {modeloUnidadeArma?.municao ?? '??'} <br />
        Alcance: {armaModelo
          ? `${armaModelo.alcanceMin}${armaModelo.alcanceMin !== armaModelo.alcanceMax ? `~${armaModelo.alcanceMax}` : ''}`
          : '??'}
      </li>
    );
  })}
</ul>

  </div>
  </>
)}

{/* Suprimento disponível – apenas unidades de apoio */}
{unidadeCompleta.supridor && (  
  <>
  <hr />
    <p>
      <strong>SUPRIMENTO:</strong><br />{' '}
      {(() => {
        const estoque = unidadeCompleta.suprimentosDisponiveis ?? unidadeModelo.suprimentosDisponiveis ?? {};

        const caixasMax = estoque.caixasMaximo ?? 0;
        const caixasAtual = estoque.caixas ?? caixasMax;

        const galoesMax = estoque.galoesMaximo ?? 0;
        const galoesAtual = estoque.galoes ?? galoesMax;

        const pecasMax = estoque.pecasMaximo ?? 0;
        const pecasAtual = estoque.pecas ?? pecasMax;

        return (
          <>
            {caixasMax > 0 && (
              <>
                📦 {caixasAtual} / {caixasMax}
                <br />
              </>
            )}
            {galoesMax > 0 && (
              <>
                ⛽ {galoesAtual} / {galoesMax}
              </>
            )}
            {pecasMax > 0 && (
              <>
                🔧 {pecasAtual} / {pecasMax}
              </>
            )}            
          </>
        );
      })()}
    </p>
  </>
)}


{/* Lista as unidades embarcadas pelo transportador */}
{unidadeModelo.transportador && unidade.unidadesTransportadas?.length > 0 && (
  <>
    <hr />
    <div className="unidades-embarcadas">
      <h3>Unidades Embarcadas:</h3>
      <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
        {unidade.unidadesTransportadas.map((id, index) => {
          const embarcada = obterUnidadeCompleta(id, unidades, unidadesEmCampo, armas);
          if (!embarcada) return <li key={index}>❓ Unidade não encontrada</li>;

          return (
            <li key={id} style={{ marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {/* Miniatura */}
                <div style={{
                  width: 26,
                  height: 26,
                  position: 'relative',
                  flexShrink: 0
                }}>
                  <div style={{
                    backgroundColor: corHex(embarcada.cor),
                    width: '100%',
                    height: '100%',
                    WebkitMaskImage: `url(/img/unidades/${embarcada.imagem})`,
                    WebkitMaskRepeat: 'no-repeat',
                    WebkitMaskSize: 'contain',
                    maskImage: `url(/img/unidades/${embarcada.imagem})`,
                    maskRepeat: 'no-repeat',
                    maskSize: 'contain'
                  }} />
                  <img
                    src={`/img/unidades/${embarcada.imagem}`}
                    alt={embarcada.nome}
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

                {/* Info em linha */}
                <span style={{ fontSize: 13 }}>
                  <strong>{embarcada.nome} ({embarcada.tropasAtual})<br /></strong>
                  <span style={{ fontSize: 13 }}>
                    {Array.isArray(embarcada.armasEmbarcadas) && embarcada.armasEmbarcadas.length > 1
                      ? embarcada.armasEmbarcadas.map((a, idx) => `${idx === 0 ? '🎯' : '🚀'}: ${a.municaoAtual}`).join('  ')
                      : `🎯: ${embarcada.armasEmbarcadas?.[0]?.municaoAtual ?? '?'}`}
                    &nbsp;🛢️ {embarcada.combustivelAtual}
                  </span>
                </span>
              </div>

              {/* Nível 2: unidades embarcadas no embarcado */}
              {embarcada.unidadesTransportadas?.length > 0 && (
                <ul style={{ listStyle: 'none', paddingLeft: 30, marginTop: 4 }}>
                  {embarcada.unidadesTransportadas.map((idEmb, subIndex) => {
                    const subUnidade = obterUnidadeCompleta(idEmb, unidades, unidadesEmCampo, armas);
                    if (!subUnidade) return <li key={subIndex}>❓</li>;

                    return (
                      <li key={subIndex} style={{ marginBottom: 4 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{
                            width: 26,
                            height: 26,
                            position: 'relative',
                            flexShrink: 0
                          }}>
                            <div style={{
                              backgroundColor: corHex(subUnidade.cor),
                              width: '100%',
                              height: '100%',
                              WebkitMaskImage: `url(/img/unidades/${subUnidade.imagem})`,
                              WebkitMaskRepeat: 'no-repeat',
                              WebkitMaskSize: 'contain',
                              maskImage: `url(/img/unidades/${subUnidade.imagem})`,
                              maskRepeat: 'no-repeat',
                              maskSize: 'contain'
                            }} />
                            <img
                              src={`/img/unidades/${subUnidade.imagem}`}
                              alt={subUnidade.nome}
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

                          <span style={{ fontSize: 12 }}>
                            <strong>{subUnidade.nome} ({subUnidade.tropasAtual})<br /></strong>
                            {Array.isArray(subUnidade.armasEmbarcadas) && subUnidade.armasEmbarcadas.length > 1
                              ? subUnidade.armasEmbarcadas.map((a, idx) => `${idx === 0 ? '🎯' : '🚀'}: ${a.municaoAtual}`).join('  ')
                              : `🎯: ${subUnidade.armasEmbarcadas?.[0]?.municaoAtual ?? '?'}`}
                            <br/>🛢️ {subUnidade.combustivelAtual}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </>
)}




      </div>

<hr />

{/* Exibe Tile ou Construção na parte de baixo do painel */}
{infoHex && (
  <div style={{ fontSize: 12, marginTop: 4 }}>
    <strong>{infoHex.tipo === 'construcao' ? 'Construção' : 'Terreno'}:</strong> {infoHex.nome}
    <br />
   {infoHex.tipo === 'construcao' ? (
  <div style={{ 
    position: 'relative', 
    width: 30, 
    height: 30, 
    marginTop: 4 
  }}>
    <div
      style={{
        backgroundColor: corHex(infoHex.controladoPor) || '#888888', // ← usa cor de quem controla
        width: '100%',
        height: '100%',
        WebkitMaskImage: `url(/img/construcoes/${infoHex.imagem})`,
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
        maskImage: `url(/img/construcoes/${infoHex.imagem})`,
        maskRepeat: 'no-repeat',
        maskSize: 'contain'
      }}
    />
    <img
      src={`/img/construcoes/${infoHex.imagem}`}
      alt={infoHex.nome}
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
) : (
  // Só imagem normal para terreno
  <img
    src={`/img/tiles/${infoHex.imagem}`}
    alt={infoHex.nome}
    style={{ width: 30, height: 30, marginTop: 4 }}
  />
)}

    <br />
    
     {infoHex.tipo === 'construcao' && (
      <>
    <small>Controlado por: {infoHex.controladoPor}</small><br/>
    <small>Captura: {infoHex.capturaAtual}/{infoHex.captura}</small>
          {infoHex.suprimentosDisponiveis && (
        <p>
          <strong>Estoque:</strong>
          {' '}
          ⛽ {infoHex.suprimentosDisponiveis.galoes} /
          📦 {infoHex.suprimentosDisponiveis.caixas} /
          ⚙️ {infoHex.suprimentosDisponiveis.pecas}
        </p>
      )}
    </>
     )}
    <br />
    {infoHex.tipo === 'terreno' && (
      <>
        <small>Movimento: {infoHex.movimento ?? '—'}</small>
        <br />
        <small>FD Bônus: {infoHex.fd_bonus ?? '—'}</small>      
        <br />
       <>
    <small>Permitido para: {infoHex.permitido.join(', ')}</small>
    <br />
  </>
      </>
    )}
  </div>
)}



    </div>
  );
}

export default PainelUnidade;
