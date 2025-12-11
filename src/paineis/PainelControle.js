import React, { useState, useEffect } from 'react';
import { corHex } from '../utils/funcoes';
import { formatarDinheiro } from '../utils/funcoes';
import PainelDebug from './PainelDebug';
import './PainelControle.css';


function PainelControle({ finalizarTurno, baixarSavegame, jogadorDaVez, unidadesEmCampo, zoom, setZoom, onClose, jogadorInfo, salvarPartida, setUnidadesEmCampo, unidades, armas }) {
  const [painelDebugAberto, setPainelDebugAberto] = useState(false);
  const [posicao, setPosicao] = useState({ top: null, left: null, bottom: 20, right: 20 });

   // FUNÇÕES DE ARRASTAR A TELA
   function iniciarDrag(e) {
    e.preventDefault();
    const painel = document.getElementById('painel-controle');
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

  // Descobre quantas peças tem pra agir baseado na cor 
  const quantidadeUnidadesPraAgir = unidadesEmCampo.filter(
    (u) => u.cor === jogadorDaVez && !u.jaAgiu && !u.visivel
  ).length;
    const quantidadeUnidadesTotal= unidadesEmCampo.filter(
    (u) => u.cor === jogadorDaVez 
  ).length;

  // Posicionamento dinâmico baseado no mouse
  const estiloPainel = {
    position: 'fixed',
    zIndex: 99,
    border: `2px solid ${corHex(jogadorDaVez) || 'white'}`,
    ...(posicao.top !== null && posicao.left !== null
      ? {
          top: `${posicao.top}px`,
          left: `${posicao.left}px`
        }
      : {
          bottom: `${posicao.bottom}px`,
          left: `${posicao.right}px`
        })
  };
  
  // cor da fonte pra dar contraste com o General    
  const corTexto = (cor) => {
    if (cor === 'amarelo' || cor === 'verde') return 'black';
    return 'white';
  };

  // se não houverem jogadores da Vez, o painel não abre
  if (!jogadorDaVez) return null;

  return (
    <div id="painel-controle" className="painel-controle" style={estiloPainel} >
    {/* Cabeçalho Dragavel */}
    <div
        className="painel-controle-header"
        style={{
          backgroundColor: corHex(jogadorDaVez),
          color: corTexto(jogadorDaVez)
        }}
        onMouseDown={iniciarDrag}
      >
        <span><strong>🎖 Painel de Controle</strong></span>
        <button className="painel-controle-fechar" onClick={() => onClose()}>❌</button>
      </div>
    {/* Cabeçalho com foto e nome */}
    <div
        style={{
          backgroundColor: corHex(jogadorDaVez) || 'white',
          color: corTexto(jogadorDaVez),
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px',
          borderRadius: '8px',
          marginBottom: '10px'
        }}
      >
        <img
          src={`/img/generais/${jogadorDaVez}.png`}
          alt={jogadorDaVez}
          style={{ width: '50px', height: '50px', borderRadius: '4px', objectFit: 'cover', marginBottom: '6px' }}
        />
       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginLeft: '8px' }}>
          <strong style={{ fontSize: '13px', marginTop: '4px' }}>{jogadorDaVez.toUpperCase()}</strong>
          <div className="painel-controle-estatisticas" style={{ fontSize: '13px', marginTop: '4px', textAlign: 'left' }}>
            <div>💰 Dinheiro: {formatarDinheiro(jogadorInfo?.dinheiro)}</div>
            <div>🏭 Renda: {formatarDinheiro(jogadorInfo?.rendaPorTurno)}</div>
            <div>📅 Turnos: {jogadorInfo?.turnosJogados ?? 0}</div>
          </div>
        </div>
      </div>
      <div className="statusUnidades">
        Unidades Para agir: {quantidadeUnidadesPraAgir} / {quantidadeUnidadesTotal}
      </div>
      <button className="botao-controle" onClick={(e) => {e.currentTarget.blur(); finalizarTurno();}}>✔️ Finalizar Turno</button>
      <button className="botao-controle" onClick={baixarSavegame}>💾 Baixar Save</button>
      <button className="botao-controle" onClick={() => salvarPartida()}> 💾 Salvar Manualmente </button>
      <button 
        className="botao-controle" 
        onClick={() => setPainelDebugAberto(prev => !prev)}
      >
        PainelDebug
      </button>

      {painelDebugAberto && (
        <PainelDebug 
          unidades={unidades} 
          unidadesEmCampo={unidadesEmCampo}
          setUnidadesEmCampo={setUnidadesEmCampo} 
          salvarPartida={salvarPartida}
        />
      )}

     

      <div className="statusUnidades" style={{ marginTop: '10px', textAlign: 'center', color: 'lime', fontSize: '14px' }}>
  
  ZOOM:
  <input
    type="number"
    min="50"
    max="200"
    step="10"
    value={Math.round(zoom * 100)}
    onChange={(e) => {
      let value = parseFloat(e.target.value);
      if (isNaN(value)) return; // Se não for número, ignora
      if (value < 50) value = 50; // Limite inferior
      if (value > 200) value = 200; // Limite superior
      setZoom(value / 100);
    }}
    style={{
      width: '50px',
      marginLeft: '6px',
      marginRight: '6px',
      backgroundColor: 'black',
      color: 'lime',
      border: '1px solid lime',
      borderRadius: '4px',
      fontSize: '14px',
      textAlign: 'center',
    }}
  />
  %
  <button
    onClick={() => setZoom(1)}
    style={{
      marginLeft: '8px',
      padding: '2px 6px',
      fontSize: '12px',
      backgroundColor: 'black',
      color: 'lime',
      border: '1px solid lime',
      borderRadius: '4px',
      cursor: 'pointer',
    }}
  >
    Reset
  </button>
</div>
    </div>
    
  );
}

export default PainelControle;
