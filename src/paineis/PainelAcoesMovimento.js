import React, { useState, useEffect } from 'react';
import './PainelAcoesMovimento.css';
import { corHex } from '../utils/funcoes';
import { obterUnidadeCompleta } from '../utils/funcoes';

function PainelAcoesMovimento({ 
  caminho, 
  destino, 
  unidade, 
  unidades,
  unidadesEmCampo,
  armas,
  cancelarMovimento, 
  confirmarMovimento, 
  forcarMovimentoFinal, 
  custoMovimento, 
  podeMirar, 
  podeEmbarcar,
  iniciarEmbarque, 
  hexOcupado, 
  podeDesembarcar, 
  iniciarDesembarque,
  podeCapturar, 
  tipoCaptura,
  iniciarCaptura, 
  podeSuprir, 
  iniciarReabastecimento,
  podeFundir,
  iniciarFusao
}) {

  if (!unidade || !caminho || caminho.length === 0 || !destino) return null;

  const modeloUnidade = obterUnidadeCompleta(unidade.id, unidades, unidadesEmCampo, armas);
  
  const casasAndadas = caminho.length - 1;
  const MovimentoRestante = unidade.movimento - custoMovimento;
 // console.log("movimento: ", unidade.movimento, " andou: ", custoMovimento, " podeEmbarcar?: ", podeEmbarcar);
 //console.log("Hex ocupado?: ",hexOcupado);
// console.log("Pode Mirar?: ", podeMirar); 
  // Comparações com Tamanho da Tela do Cliente
  const hexElement = document.getElementById(`hex-${destino.linha}-${destino.coluna}`);

  let top = 0;
  let left = 0;
  
  if (hexElement) {
    const rect = hexElement.getBoundingClientRect();
    top = rect.top + window.scrollY;
//    left = rect.left + window.scrollX + rect.width + 10; // tenta posicionar à direita
  
    const painelWidth = 320;
    const painelHeight = 120;
  
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    const margem = 20;
    const minLeft = margem;
    const maxRight = viewportWidth - painelWidth - margem;

    let leftDesejado = rect.left + window.scrollX + rect.width + margem; // tentativa: direita
    if (leftDesejado > maxRight) {
      leftDesejado = rect.left + window.scrollX - painelWidth - margem; // fallback: esquerda
    }
    if (leftDesejado < minLeft) {
      leftDesejado = minLeft; // fallback final: gruda na margem esquerda
    }

    left = leftDesejado;

  }
  
 const estilo ={
    top: `${top}px`,
    left: `${left}px`,
    border: `2px solid ${corHex(unidade.cor) || 'white'}`,
    boxShadow: `0 0 10px ${corHex(unidade.cor) || 'white'}`
  }


  return (
    <div className="painel-acoes-movimento" style={estilo} >
      <p><strong>Movimento planejado:</strong></p>
      <p>Casas: {casasAndadas}</p>
      <p>Combustível: {custoMovimento * (modeloUnidade.custoCombustivelPorMovimento ?? 1)}</p>


 
      <div className="botoes">      
      {podeMirar ? (
        <>
          <button onClick={confirmarMovimento}>Mirar [Enter]</button>
          {!hexOcupado && (
            <button onClick={forcarMovimentoFinal}>Mover [Espaço]</button>  
          )}
        </>
      ) : (
        <button onClick={forcarMovimentoFinal}>Mover [Enter]</button>
      )}

        

        {/* Botão inicial "Embarcar" */}
        {podeEmbarcar && (
          <button
            onClick={() => iniciarEmbarque()}
            disabled={MovimentoRestante < 1}
            title={MovimentoRestante < 1 ? "Precisa de pelo menos 1 ponto de movimento" : ""}
          >
            Embarcar
          </button>
        )}

        {/* Botão "Desembarcar" */}
        {podeDesembarcar && (
          <button
            onClick={() => iniciarDesembarque()} // 🔁 callback real
           
          >
            Desembarcar
          </button>
        )}

        {/* Botão Capturar */}
        {podeCapturar && (
          <button onClick={iniciarCaptura}>
          {tipoCaptura === 'reparar' ? '🛠️ Reparar' : '🏳️ Capturar'}
        </button>
        )}

        {/* Botão Reabastecer */}
        {podeSuprir && (
          <button onClick={iniciarReabastecimento}>
            ⛽ Reabastecer
          </button>
        )}

        {/* Botão Fundir / Mesclar */}
        {podeFundir && (
          <button
            onClick={iniciarFusao} 
          >
            Combinar Tropas
          </button>
        )}


        <button onClick={cancelarMovimento}>Cancelar [ESC]</button>
        {/*{hexOcupado && (
          <div style={{ color: 'red', marginTop: '10px' }}>
            ⚠️ Hex de destino ocupado. Escolha outro local.
          </div>
        )}*/}
      </div>
     

        
    
  </div>
  );
}

export default PainelAcoesMovimento;

//window.innerWidth inclui as barras de rolagem.
// document.documentElement.clientWidth é só a parte visível.