import React, { useEffect, useRef, useState } from 'react';
import HexMiniTile from '../componentes/HexMiniTile';
import { corHex } from '../utils/funcoes';


function MiniMapa({ mapa, onClicarHex, zoom, unidadesEmCampo, jogadorDaVez }) {
  const [posicao, setPosicao] = useState({ top: 0, left: 0 });

    
const scrollX = window.scrollX;
const scrollY = window.scrollY;
const tileSize = 52;    // largura do hex padrão
const tileHeight = 45;  // altura do hex padrão
const miniHexWidth = 5; // largura de cada mini hex em pixels
const miniHexHeight = 4; // altura de cada mini hex em pixels

  const larguraHex = 5;
  const alturaHex = 4.5;
  const totalLinhas = mapa.length;
  const totalColunas = mapa[0]?.length || 0;

  const largura = totalColunas * larguraHex + larguraHex;
  const altura = totalLinhas * alturaHex;

  const containerRef = useRef(null);
  const [viewRect, setViewRect] = useState({ x: 0, y: 0, w: 0, h: 0 });

  // Atualiza retângulo vermelho com base no scroll
  const atualizarRetangulo = () => {
    const mapaW = totalColunas * 52 * zoom;
    const mapaH = totalLinhas * 45 * zoom;

    const proporcaoX = window.scrollX / mapaW;
    const proporcaoY = window.scrollY / mapaH;
    const proporcaoW = window.innerWidth / mapaW;
    const proporcaoH = window.innerHeight / mapaH;

    setViewRect({
      x: proporcaoX * largura,
      y: proporcaoY * altura,
      w: proporcaoW * largura,
      h: proporcaoH * altura
    });
  };

  useEffect(() => {
    atualizarRetangulo();
    window.addEventListener('scroll', atualizarRetangulo);
    window.addEventListener('resize', atualizarRetangulo);
    return () => {
      window.removeEventListener('scroll', atualizarRetangulo);
      window.removeEventListener('resize', atualizarRetangulo);
    };
  }, [zoom]);

  const handleClick = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const proporcaoX = clickX / largura;
    const proporcaoY = clickY / altura;

    const alvoColuna = Math.floor(proporcaoX * totalColunas);
    const alvoLinha = Math.floor(proporcaoY * totalLinhas);

    onClicarHex(alvoLinha, alvoColuna);
  };

  return (
    
    
    <div
      ref={containerRef}
      onClick={handleClick}
      style={{
        position: 'fixed',
        top: 10,
        left: 10,
        width: `${largura}px`,
        height: `${altura}px`,
        backgroundColor: '#000',
        overflow: 'hidden',
        border: '2px solid white',
        zIndex: 999
      }}
    >
      <div style={{ position: 'relative' }}>
        {mapa.map((linha, i) =>
          linha.map((tipo, j) => (
            <HexMiniTile
              key={`${i}-${j}`}
              linha={i}
              coluna={j}
              tipo={tipo}
              onClick={onClicarHex}
            />
          ))
        )}

        {/* RETÂNGULO DO VIEWPORT */}
            <div
            style={{
                position: 'absolute',
                left: `${scrollX * (miniHexWidth / tileSize / zoom)}px`,
                top: `${scrollY * (miniHexHeight / tileHeight / zoom)}px`,
                width: `${window.innerWidth * (miniHexWidth / tileSize / zoom)}px`,
                height: `${window.innerHeight * (miniHexHeight / tileHeight / zoom)}px`,
                border: '2px solid red',
                pointerEvents: 'none',
                boxSizing: 'border-box',
                zIndex: 999
            }}
            ></div>

            {/* Marcadores dos Inimigos */}
            {unidadesEmCampo
            .filter(u => u.visivel === true || (u.visivelPara && u.visivelPara.includes(jogadorDaVez)))
            //.filter(u => u.cor !== corDoJogador) // só inimigos, opcional
            .map((u, index) => (
                <div
                key={index}
                style={{
                    position: 'absolute',
                    width: '3px',
                    height: '3px',
                    backgroundColor:corHex(u.cor),
                    border: '1px solid black',
                    left: u.posicao.coluna * miniHexWidth + 3, // miniTileSize já usado nos tiles
                    top: u.posicao.linha * miniHexHeight  + 3,
                    zIndex: 999
                }}
                
                />
            ))}            
      </div>
    </div>
  );
}

export default MiniMapa;
