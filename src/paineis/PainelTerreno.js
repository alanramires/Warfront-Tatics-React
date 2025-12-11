// componentes/PainelTerreno.js
import React, { useState, useEffect } from 'react';
import './PainelTerreno.css';
import { corHex } from '../utils/funcoes';

function PainelTerreno({ terreno, onClose, coordenada, embed = false }) {

  const [posicao, setPosicao] = useState({ top: 0, left: 0 });

  // CALCULA ANCORAGEM DO PAINEL A ESQUERDA OU DIREITA DA TELA
  useEffect(() => {
    if (!coordenada) return;
  
    const hexElement = document.getElementById(`hex-${coordenada.linha}-${coordenada.coluna}`);
  
    if (hexElement) {
      const rect = hexElement.getBoundingClientRect();
      const painelWidth = 160;
      const painelHeight = 120;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
  
      let top = rect.top + window.scrollY;
      let left = rect.left + window.scrollX + rect.width + 10;
  
      if (top + painelHeight > viewportHeight) {
        top = viewportHeight - painelHeight - 10;
      }
  
      if (left + painelWidth > viewportWidth) {
        left = rect.left + window.scrollX - painelWidth - 10;
      }
  
      setPosicao({ top, left });
    }
  }, [coordenada]);



  // FUNÇÕES DE ARRASTAR A TELA
  function iniciarDrag(e) {
    e.preventDefault();
    const offsetX = e.clientX - posicao.left;
    const offsetY = e.clientY - posicao.top;
  
    function moverMouse(e) {
      setPosicao({
        left: e.clientX - offsetX,
        top: e.clientY - offsetY
      });
    }
  
    function soltarMouse() {
      document.removeEventListener('mousemove', moverMouse);
      document.removeEventListener('mouseup', soltarMouse);
    }
  
    document.addEventListener('mousemove', moverMouse);
    document.addEventListener('mouseup', soltarMouse);
  }
  
  
  if (!terreno) return null;
  
  const estilo = {
     left: `${posicao.left}px`,
     top: `${posicao.top}px`,
     position: 'absolute',
     border: `2px solid 'black'`,
     boxShadow: `0 0 10px 'black'`,
  };
  
// Desenha Painel de Terreno
  return  (
    
    <div className={`painel-terreno ${embed ? 'embed' : ''}`} style={embed ? {} : estilo}
  {...(!embed && { onMouseDown: iniciarDrag })}>
  {!embed && (
      <div className="painel-fechar" onClick={onClose}>✕</div>
        )}
      <h3><img src={`/img/tiles/${terreno.imagem}`} alt={terreno.nome} style={{ width: '40px', height: '40px' }} /> {terreno.nome}</h3>
      <p>coordenada: {coordenada.linha},{coordenada.coluna}</p>
      <p>Movimento: {terreno.movimento}</p>
      {terreno.categoria && (
        <>
          <p>FD Bônus: {terreno.categoria.fd_bonus}</p>
          <p>Categoria: {terreno.categoria.nome}</p>
          <p>Pontos: {terreno.categoria.pontos}</p>
          {terreno.especial && <p><strong>Especial:</strong> {terreno.especial}</p>}
        </>
      )}
      <p>
        Permitido para:{" "}
        {terreno.unidades_permitidas?.join(", ") || "—"}
      </p>
    </div>
    
  );
}

export default PainelTerreno;
