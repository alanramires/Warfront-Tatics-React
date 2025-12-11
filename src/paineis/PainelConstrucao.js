import React, { useEffect, useState } from 'react';
import './PainelConstrucao.css';
import { corHex } from '../utils/funcoes';

// mesmo helper que usamos em Construcao
function normalizarNomeSprite(nome = '') {
  return nome
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // tira acento
    .replace(/\s+/g, '_')            // espaço -> underline
    .toLowerCase();                  // lowercase
}

function PainelConstrucao({ construcao, coordenada, onClose, jogadorInfo, unidades, onComprarUnidade }) {


   const [posicao, setPosicao] = useState({ top: 0, left: 0 });
   const dinheiroAtual = jogadorInfo?.dinheiro || 0;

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
     
     
    
     const unidades_Vendidas = construcao?.unidades_vendidas || [];


    const unidadesVendidas = unidades
      .filter(u => unidades_Vendidas.includes(u.tipo))
      .sort((a, b) => a.custo - b.custo); // opcional: ordenar por custo

    // 2️⃣ Só DEPOIS disso vem o useEffect
    useEffect(() => {
      function handleKeyDown(e) {
        if (!construcao || !unidadesVendidas) return;

        const key = e.key;
        if (/^[1-9]$/.test(key)) {
          const index = parseInt(key, 10) - 1;
          if (index < unidadesVendidas.length) {
            const unidade = unidadesVendidas[index];
            if (jogadorInfo?.dinheiro >= unidade.custo) {
              onComprarUnidade(unidade, construcao);
            }
          }
        }
      }

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [construcao, unidadesVendidas, jogadorInfo, onComprarUnidade]);

    if (!construcao) return null;
    const danificada = construcao.capturaAtual < construcao.captura;
    const muitoDanificada = (construcao.capturaAtual / construcao.captura) <= 0.5;


    const podeComprar = construcao?.controladoPor === jogadorInfo?.cor;

     const estilo = {
        left: `${posicao.left}px`,
        top: `${posicao.top}px`,
        position: 'absolute',
        border: `2px solid 'black'`,
        boxShadow: `0 0 10px 'black'`,
     };
   
 // Desenha Painel de Construção

  return (
    <div className="painel-construcao" style={estilo} onMouseDown={iniciarDrag}>
    <div className="painel-construcao-header">
      <strong>
        {construcao.modelo || construcao.construcao} ({construcao.controladoPor || "neutro"})
        {danificada && (
          <span style={{
            marginLeft: 6,
            fontSize: 22,
            animation: 'pulse 1s infinite ease-in-out',
          }}>
            {muitoDanificada ? '🔥🔥' : '🔥'}
          </span>
        )}
      </strong>

      <span className="fechar" onClick={onClose}>❌</span>
    </div>

    <div className="painel-construcao-body">
      <p><strong>Captura:</strong> {construcao.capturaAtual} / {construcao.captura}</p>
      <p><strong>Posição:</strong> {coordenada.linha},{coordenada.coluna}</p>
      <hr />
      <hr />
      {podeComprar && (
        <>
      <p><strong>Comprar Unidade:</strong></p>
      <ul style={{ paddingLeft: 12 }}>
          {unidadesVendidas.map((uni, index) => (
          <li key={index} style={{ marginBottom: 4 }}>
          <button
            disabled={dinheiroAtual < uni.custo}
            onClick={() => onComprarUnidade(uni, construcao)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              padding: '6px 10px',
              backgroundColor: dinheiroAtual < uni.custo ? '#222' : '#000',
              color: dinheiroAtual < uni.custo ? '#999' : 'lime',
              border: '1px solid #555',
              borderRadius: 6,
              fontWeight: 'bold',
              fontFamily: 'monospace',
              fontSize: 13,
              cursor: dinheiroAtual < uni.custo ? 'not-allowed' : 'pointer',
            }}
          >
          <span style={{ color: 'white' }}>{index + 1}.</span>

          {/* Mascara da Imagem */}
          <div style={{
          width: 36,
          height: 36,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div
            style={{
              backgroundColor: corHex(construcao.controladoPor),
              width: '100%',
              height: '100%',
              WebkitMaskImage: `url(/img/unidades/${uni.imagem})`,
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              WebkitMaskSize: 'contain',
              maskImage: `url(/img/unidades/${uni.imagem})`,
              maskRepeat: 'no-repeat',
              maskPosition: 'center',
              maskSize: 'contain',
            }}
          />
          <img
            src={`/img/unidades/${uni.imagem}`}
            alt={uni.nome}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              opacity: 0.6,
              zIndex: 1,
            }}
          />
        </div>
            <span style={{ flexGrow: 1 }}>{uni.nome}</span>
            <span style={{ color: 'lime', minWidth: 70, textAlign: 'right' }}>
              ${uni.custo.toLocaleString('pt-BR')}
            </span>
            </button>
          </li>
        ))}
      </ul>
      </>
      )}

      {construcao.suprimentosDisponiveis && (
        <p>
          <strong>Estoque:</strong>
          {' '}
          ⛽ {construcao.suprimentosDisponiveis.galoes} /
          📦 {construcao.suprimentosDisponiveis.caixas} /
          ⚙️ {construcao.suprimentosDisponiveis.pecas}
        </p>
      )}
    </div>
  </div>

  );
}

export default PainelConstrucao;
