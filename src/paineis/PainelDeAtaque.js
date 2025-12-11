import React, { useState, useEffect } from 'react';
import './PainelDeAtaque.css';
import { corHex } from '../utils/funcoes';

// Painel de Ataque
function PainelDeAtaque({ alvos, unidadeAtacante, onCancelar, onAtacar, focarUnidadeAlvo, estadoDeSelecao, setEstadoDeSelecao, alvoSelecionado, setAlvoSelecionado}) {
  
  // LISTENER DO ENTER e TECLADO NUMÉRICO
useEffect(() => {
  function handleKeyDown(e) {
    // Ignora se já tem alvo selecionado
    const key = e.key;

    // 1️⃣ Enter sem alvo ainda → seleciona o primeiro
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !alvoSelecionado && alvos.length > 0) {
      e.preventDefault();
      const primeiro = alvos[0];
      focarUnidadeAlvo(primeiro);
      setAlvoSelecionado(primeiro);
      setEstadoDeSelecao(
        estadoDeSelecao === 'mirandoParado' ? 'atirandoParado' : 'atirandoMovimentando'
      );
      return;
    }

    // 2️⃣ Enter com alvo → ataca
    if ((e.code === 'Enter' || e.code === 'NumpadEnter') && alvoSelecionado) {
      e.preventDefault();
      onAtacar(alvoSelecionado.modeloAtacante, alvoSelecionado.modeloDefensor, alvoSelecionado);
      return; // ⛔ Sai aqui, não processa 1–9
    }

    // 3️⃣ Teclas numéricas para escolher alvo
    if (!alvoSelecionado && /^[1-9]$/.test(key)) {
      const index = parseInt(key, 10) - 1;
      if (index < alvos.length) {
        const alvo = alvos[index];
        focarUnidadeAlvo(alvo);
        setAlvoSelecionado(alvo);
        setEstadoDeSelecao(
          estadoDeSelecao === 'mirandoParado' ? 'atirandoParado' : 'atirandoMovimentando'
        );
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [alvos, alvoSelecionado, focarUnidadeAlvo, setAlvoSelecionado, setEstadoDeSelecao, estadoDeSelecao, onAtacar]);

  if (!alvos || alvos.length === 0 || !unidadeAtacante) return null;

  const destino = alvoSelecionado?.posicao || unidadeAtacante.posicao;
  const isEsquerda = alvoSelecionado && unidadeAtacante.posicao.coluna > alvoSelecionado.posicao.coluna;
  const hexElement = document.getElementById(`hex-${destino.linha}-${destino.coluna}`);

  let top = 0;
  let left = 0;

  if (hexElement) {
    const rect = hexElement.getBoundingClientRect();
    top = rect.top + window.scrollY;

    if (isEsquerda) {
      left = rect.left + window.scrollX - 330; // assume que o painel tem ~220px de largura + margem
    } else {
      left = rect.left + window.scrollX + rect.width + 10;
    }
    

  }

  // -- POR ESCRITO

  const infoHexD = alvoSelecionado?.resultadoCombate?.posicaoDefensor;
  const infoHexA = alvoSelecionado?.resultadoCombate?.posicaoAtacante;

  // ---------------------------------------------------------
  // Formula da Força de Ataque (FA) por escrito para o DEFENSOR
  // ---------------------------------------------------------
  const FA_faBase_D = alvoSelecionado?.setupDefensor?.arma?.fa_base ?? 0;
  const FA_modificador_D = alvoSelecionado?.setupDefensor?.fa_setup?.bonus ?? 0;
  const FA_tipoCalculo_D = alvoSelecionado?.setupDefensor?.fa_setup?.tipo_calculo ?? 'bonus';
  const tropasDefensor = alvoSelecionado?.resultadoCombate?.tropasAnteriorDefensor ?? 0;

  // Determina operador
  const FA_operador_D = FA_modificador_D >= 0 ? '+' : '-';
  const FA_valorAbs_D = Math.abs(FA_modificador_D);

  // Monta visual FA Ajustado
  let FA_formulaVisual_Ajustado_D = '';
  let FA_Ajustado_D = 0;

  if (FA_tipoCalculo_D === 'multiplicador') {
    FA_formulaVisual_Ajustado_D = `(${FA_faBase_D} * ${FA_valorAbs_D})`;
    FA_Ajustado_D = Math.max(0, FA_faBase_D * FA_modificador_D);
  } else {
    FA_formulaVisual_Ajustado_D = `(${FA_faBase_D} ${FA_operador_D} ${FA_valorAbs_D})`;
    FA_Ajustado_D = Math.max(0, FA_faBase_D + FA_modificador_D);
  }

  // Agora monta o FA Efetivo (multiplicado pelas tropas)
  const FA_formulaVisual_Efetivo_D = `${FA_formulaVisual_Ajustado_D} * ${tropasDefensor}`;
  const FA_resultado_D = FA_Ajustado_D * tropasDefensor;


  // ---------------------------------------------------------
  // Formula da Força de Defesa (FD) por escrito para o DEFENSOR
  // ---------------------------------------------------------
    // Parte 1 - FD Ajustado
    const FD_fdBase_D = alvoSelecionado?.modeloDefensor?.fd_base ?? 0;
    const FD_modificador_D = alvoSelecionado?.setupDefensor?.fd_setup?.bonus ?? 0;
    const FD_tipoCalculo_D = alvoSelecionado?.setupDefensor?.fd_setup?.tipo_calculo ?? 'bonus';
    const FD_terrenoOuConstrucao_D = alvoSelecionado?.resultadoCombate.defesaTerrenoOuConstrucaoDefensor ?? 0;

    // Determina operador    
    let FD_formulaVisual_Ajustado_D = '';
    let FD_AjustadoSemLimite_D = 0;

    if (FD_tipoCalculo_D === 'multiplicador') {
      FD_formulaVisual_Ajustado_D = `(${FD_fdBase_D} * ${FD_modificador_D})`;
      FD_AjustadoSemLimite_D = Math.max(6, FD_fdBase_D * FD_modificador_D);
    } else {
      const FD_operadorBonus_D = FD_modificador_D >= 0 ? '+' : '-';
      const FD_valorAbsMod_D = Math.abs(FD_modificador_D);
      FD_formulaVisual_Ajustado_D = `(${FD_fdBase_D} ${FD_operadorBonus_D} ${FD_valorAbsMod_D})`;
      FD_AjustadoSemLimite_D = Math.max(6, FD_fdBase_D + FD_modificador_D);
    }

    // Parte 2 - FD Efetivo (com bônus terreno/construção)
    const FD_terrenoOuConstrucaoBonus_D = FD_terrenoOuConstrucao_D >= 0 ? '+' : '-';
    const FD_valorAbsTerrenoOuConstrucaoBonus_D = Math.abs(FD_terrenoOuConstrucao_D);
    const FD_formulaVisual_Efetivo_D = `${FD_formulaVisual_Ajustado_D} ${FD_terrenoOuConstrucaoBonus_D} ${FD_valorAbsTerrenoOuConstrucaoBonus_D}`;
    const FD_fdEfetivo_D = Math.max(6, FD_AjustadoSemLimite_D + FD_terrenoOuConstrucao_D);

    // ---------------------------------------------------------
    // Formula da Força de Ataque por escrito para o ATACANTE
    // ---------------------------------------------------------
    const FA_faBase_A = alvoSelecionado?.setupAtacante?.arma?.fa_base ?? 0;
    const FA_modificador_A = alvoSelecionado?.setupAtacante?.fa_setup?.bonus ?? 0;
    const FA_tipoCalculo_A = alvoSelecionado?.setupAtacante?.fa_setup?.tipo_calculo ?? 'bonus';
    const tropasAtacante = alvoSelecionado?.resultadoCombate?.tropasAnteriorAtacante ?? 0;

    // Determina operador
    const FA_operador_A = FA_modificador_A >= 0 ? '+' : '-';
    const FA_valorAbs_A = Math.abs(FA_modificador_A);

    // Monta visual FA Ajustado
    let FA_formulaVisual_Ajustado_A = '';
    let FA_Ajustado_A = 0;

    if (FA_tipoCalculo_A === 'multiplicador') {
      FA_formulaVisual_Ajustado_A = `(${FA_faBase_A} * ${FA_valorAbs_A})`;
      FA_Ajustado_A = Math.max(0, FA_faBase_A * FA_modificador_A);
    } else {
      FA_formulaVisual_Ajustado_A = `(${FA_faBase_A} ${FA_operador_A} ${FA_valorAbs_A})`;
      FA_Ajustado_A = Math.max(0, FA_faBase_A + FA_modificador_A);
    }

    // Agora monta o FA Efetivo (multiplicado pelas tropas)
    const FA_formulaVisual_Efetivo_A = `${FA_formulaVisual_Ajustado_A} * ${tropasAtacante}`;
    const FA_resultado_A = FA_Ajustado_A * tropasAtacante;


    // ---------------------------------------------------------
    // Formula da Força de Defesa (FD) por escrito para o ATACANTE
    // ---------------------------------------------------------
      // Parte 1 - FD Ajustado
      const FD_fdBase_A = alvoSelecionado?.modeloAtacante?.fd_base ?? 0;
      const FD_modificador_A = alvoSelecionado?.setupAtacante?.fd_setup?.bonus ?? 0;
      const FD_tipoCalculo_A = alvoSelecionado?.setupAtacante?.fd_setup?.tipo_calculo ?? 'bonus';
      const FD_terrenoOuConstrucao_A = alvoSelecionado?.resultadoCombate.defesaTerrenoOuConstrucaoAtacante ?? 0;

      // Determina operador    
      let FD_formulaVisual_Ajustado_A = '';
      let FD_AjustadoSemLimite_A = 0;

      if (FD_tipoCalculo_A === 'multiplicador') {
        FD_formulaVisual_Ajustado_A = `(${FD_fdBase_A} * ${FD_modificador_A})`;
        FD_AjustadoSemLimite_A = Math.max(6, FD_fdBase_A * FD_modificador_A);
      } else {
        const FD_operadorBonus_A = FD_modificador_A >= 0 ? '+' : '-';
        const FD_valorAbsMod_A = Math.abs(FD_modificador_A);
        FD_formulaVisual_Ajustado_A = `(${FD_fdBase_A} ${FD_operadorBonus_A} ${FD_valorAbsMod_A})`;
        FD_AjustadoSemLimite_A = Math.max(6, FD_fdBase_A + FD_modificador_A);
      }

      // Parte 2 - FD Efetivo (com bônus terreno/construção)
      const FD_terrenoOuConstrucaoBonus_A = FD_terrenoOuConstrucao_A >= 0 ? '+' : '-';
      const FD_valorAbsTerrenoOuConstrucaoBonus_A = Math.abs(FD_terrenoOuConstrucao_A);
      const FD_formulaVisual_Efetivo_A = `${FD_formulaVisual_Ajustado_A} ${FD_terrenoOuConstrucaoBonus_A} ${FD_valorAbsTerrenoOuConstrucaoBonus_A}`;
      const FD_fdEfetivo_A = Math.max(6, FD_AjustadoSemLimite_A + FD_terrenoOuConstrucao_A);

// ---------------------------------------------------------
// Resultado: Tropas Eliminadas por escrito (ATACANTE → DEFENSOR)
// ---------------------------------------------------------

// Passo 1 – Divisão bruta
const eliminadosDivisao_A = FA_resultado_A / FD_fdEfetivo_D;

// Passo 2 – Arredondamento visual (baseado em tipo de precisão)
const tipoArredondamento_A = alvoSelecionado?.resultadoCombate.arredondamento_A.modificador ?? 'Neutro';
let eliminadosFinal_A = 0;
let descricaoArredondamento_A = '';
let iconeArredondamento_A = '';

switch (tipoArredondamento_A) {
  case 'Vantagem':
    eliminadosFinal_A = Math.ceil(eliminadosDivisao_A);
    descricaoArredondamento_A = 'arredondado para cima';
    iconeArredondamento_A = '⬆️';
    break;
  case 'Desvantagem':
    eliminadosFinal_A = Math.floor(eliminadosDivisao_A);
    descricaoArredondamento_A = 'arredondado para baixo';
    iconeArredondamento_A = '⬇️';
    break;
  default:
    eliminadosFinal_A = Math.round(eliminadosDivisao_A);
    descricaoArredondamento_A = 'arredondamento normal';
    iconeArredondamento_A = '🔁';
    break;
}

// Passo 3 – Fórmula visual
const formulaEliminadosVisual_A = `Eliminados (FAef / FDef) = (${FA_resultado_A} / ${FD_fdEfetivo_D}) = ${eliminadosDivisao_A.toFixed(2)} → ${eliminadosFinal_A} ${iconeArredondamento_A} (${descricaoArredondamento_A})`;

// ---------------------------------------------------------
// Resultado: Tropas Eliminadas por escrito (DEFENSOR → ATACANTE)
// ---------------------------------------------------------

// Passo 1 – Divisão bruta
const eliminadosDivisao_D = FA_resultado_D / FD_fdEfetivo_A;

// Passo 2 – Arredondamento visual (baseado em tipo de precisão)
const tipoArredondamento_D = alvoSelecionado?.resultadoCombate.arredondamento_D.modificador ?? 'Neutro';
let eliminadosFinal_D = 0;
let descricaoArredondamento_D = '';
let iconeArredondamento_D = '';

switch (tipoArredondamento_D) {
  case 'Vantagem':
    eliminadosFinal_D = Math.ceil(eliminadosDivisao_D);
    descricaoArredondamento_D = 'arredondado para cima';
    iconeArredondamento_D = '⬆️';
    break;
  case 'Desvantagem':
    eliminadosFinal_D = Math.floor(eliminadosDivisao_D);
    descricaoArredondamento_D = 'arredondado para baixo';
    iconeArredondamento_D = '⬇️';
    break;
  default:
    eliminadosFinal_D = Math.round(eliminadosDivisao_D);
    descricaoArredondamento_D = 'arredondamento normal';
    iconeArredondamento_D = '🔁';
    break;
}

// Passo 3 – Fórmula visual
const formulaEliminadosVisual_D = `Eliminados (FAef / FDef) = (${FA_resultado_D} / ${FD_fdEfetivo_D}) = ${eliminadosDivisao_D.toFixed(2)} → ${eliminadosFinal_D} ${iconeArredondamento_D} (${descricaoArredondamento_D})`;

  return (
    <>   
    <div className="painel-acoes-movimento" style={{
      top: `${top}px`,
      left: `${left}px`,
      border: `2px solid ${corHex(unidadeAtacante.cor) || 'white'}`,
      boxShadow: `0 0 10px ${corHex(unidadeAtacante.cor) || 'white'}`,
    }}  >

    {/* ALVO NÃO SELECIONADO MOSTRA O PAINEL DE ESCOLHA DE ALVOS */}
      {!alvoSelecionado && (
        <>
         
          <p><strong>Alvos em Alcance:</strong></p>
          <ul style={{ paddingLeft: 12 }}>
            {alvos.map((alvo, index) => (
              <li key={index} style={{ marginBottom: 4 }}>
                <button 
                 onClick={() => {
                      focarUnidadeAlvo(alvo); // <-- isso precisa ser recebido por prop no Painel
                      setAlvoSelecionado(alvo);
                      setEstadoDeSelecao(estadoDeSelecao === 'mirandoParado' ? 'atirandoParado' : 'atirandoMovimentando');
                     }}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 8, 
                    width: '100%', 
                    minWidth: 200, 
                    padding: 6 
                  }}
                >
                  <div style={{ width: 40, height: 40, position: 'relative', flexShrink: 0 }}>
                    {/* Camada colorida com máscara */}
                    <div
                      style={{
                        backgroundColor: corHex(alvo.cor) || 'white',
                        width: '100%',
                        height: '100%',
                        WebkitMaskImage: `url(/img/unidades/${alvo.imagem})`,
                        WebkitMaskRepeat: 'no-repeat',
                        WebkitMaskSize: 'contain',
                        maskImage: `url(/img/unidades/${alvo.imagem})`,
                        maskRepeat: 'no-repeat',
                        maskSize: 'contain',
                      }}
                    />
                    <img
                      src={`/img/unidades/${alvo.imagem}`}
                      alt={alvo.nome}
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
                  <span style={{ flexGrow: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>
                  {index < 9 ? `[${index + 1}] ` : ''} {alvo.nome} ({alvo.posicao.linha},{alvo.posicao.coluna})<br/>
                 <span style={{ color: 'inherit', fontSize: '0.8rem' }}>
                      arma: {alvo.setupAtacante?.arma.nome} (FA: {alvo.setupAtacante?.arma.fa_base}) <br/>
                      seu mod: {alvo.setupAtacante.fa_setup.icone} {alvo.setupAtacante.fa_setup.modificador} ({alvo.setupAtacante.fa_setup.efeito})
                    </span>
                  </span>
                </button>
              </li>

            ))}
          </ul>
          <div className="botoes">
            <button onClick={onCancelar}>Cancelar [ESC]</button>
          </div>
        </>
      )}

      {/*Aqui o ALVO FOI ESCOLHIDO, MOSTRA O PAINEL DE CONFIRMAR ALVO */}
      {alvoSelecionado && (        
        <> 
        {/* ATACANTE */}
          <p><strong>Atacar {alvoSelecionado.nome}?
          <span style={{ color: 'limegreen', fontSize: '0.8rem' }}>
                     <br/>  arma: {alvoSelecionado.resultadoCombate.arredondamento_A.icone} {alvoSelecionado.setupAtacante?.arma.arma} (FA: {alvoSelecionado.setupAtacante?.arma.fa_base})  <br/>
                     mod: {alvoSelecionado.setupAtacante.fa_setup.icone} {alvoSelecionado.setupAtacante.fa_setup.modificador} ({alvoSelecionado.setupAtacante.fa_setup.efeito}) <br/>
                     Efetivo: {FA_formulaVisual_Efetivo_A} = {FA_resultado_A} <br/>
                     def: {alvoSelecionado.modeloAtacante.fd_base} <br/>
                     mod: {alvoSelecionado.setupAtacante.fd_setup.icone} {alvoSelecionado.setupAtacante.fd_setup.modificador} ({alvoSelecionado.setupAtacante.fd_setup.efeito})
                     {/* Exibe Tile ou Construção na parte de baixo do painel */}
                        {infoHexA && (
                          <div style={{  marginTop: 0 }}>
                            {infoHexA === 'construcao' ? 'Construção' : 'Terreno'}: &nbsp;
                           
                          {infoHexA.tipo === 'construcao' ? (
                          <div style={{ 
                            position: 'relative', 
                            width: 10, 
                            height: 10, 
                            marginTop: 4 
                          }}>
                            <div
                              style={{
                                backgroundColor: corHex(infoHexA.controladoPor) || '#888888', // ← usa cor de quem controla
                                width: '100%',
                                height: '100%',
                                WebkitMaskImage: `url(/img/construcoes/${infoHexA.imagem})`,
                                WebkitMaskRepeat: 'no-repeat',
                                WebkitMaskSize: 'contain',
                                maskImage: `url(/img/construcoes/${infoHexA.imagem})`,
                                maskRepeat: 'no-repeat',
                                maskSize: 'contain'
                              }}
                            />
                            <img
                              src={`/img/construcoes/${infoHexA.imagem}`}
                              alt={infoHexA.nome}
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
                          <img
                            src={`/img/tiles/${infoHexA.imagem}`}
                            alt={infoHexA.nome}
                            style={{ width: 15, height: 15, marginTop: 0 }}
                          />
                        )}
                         &nbsp;{infoHexA.nome} (FD+ {infoHexA.fd_bonus})
                        </div>
                        )}
                        Efetivo: {FD_formulaVisual_Efetivo_A} = {FD_fdEfetivo_A} <br/>
                        
                    </span>
          </strong></p>
          
          {/* Imagem da Unidade Defensora */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 60, height: 60, position: 'relative' }}>
              {/* Camada colorida com máscara */}
              <div
                style={{
                  backgroundColor: corHex(alvoSelecionado.cor) || 'white',
                  width: '100%',
                  height: '100%',
                  WebkitMaskImage: `url(/img/unidades/${alvoSelecionado.imagem})`,
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskSize: 'contain',
                  maskImage: `url(/img/unidades/${alvoSelecionado.imagem})`,
                  maskRepeat: 'no-repeat',
                  maskSize: 'contain',
                }}
              />
              <img
                src={`/img/unidades/${alvoSelecionado.imagem}`}
                alt={alvoSelecionado.nome}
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
            <span style={{ fontWeight: 'bold', fontSize: '1rem', whiteSpace: 'nowrap' }}>
            {/* DEFENSOR SELECIONADO */}
              {alvoSelecionado.nome} ({alvoSelecionado.posicao.linha},{alvoSelecionado.posicao.coluna})              
              <br/>
              <span style={{ fontWeight: 'bold', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
              arma: {alvoSelecionado.resultadoCombate.arredondamento_D.icone} {alvoSelecionado.setupDefensor?.arma.arma} (FA: {alvoSelecionado.setupDefensor?.arma.fa_base})  <br/>
              mod: {alvoSelecionado.setupDefensor.fa_setup.icone} {alvoSelecionado.setupDefensor.fa_setup.modificador} ({alvoSelecionado.setupDefensor.fa_setup.efeito}) <br/>
              Efetivo: {FA_formulaVisual_Efetivo_D} = {FA_resultado_D} <br/>
              def: {alvoSelecionado.modeloAtacante.fd_base} <br/>
              mod: {alvoSelecionado.setupDefensor.fd_setup.icone} {alvoSelecionado.setupDefensor.fd_setup.modificador} ({alvoSelecionado.setupDefensor.fd_setup.efeito})
                        {/* Exibe Tile ou Construção na parte de baixo do painel */}
                        {infoHexD && (
                          <div style={{  marginTop: 0 }}>
                           {infoHexD === 'construcao' ? 'Construção' : 'Terreno'}: &nbsp;
                            
                          {infoHexD.tipo === 'construcao' ? (
                          <div style={{ 
                            position: 'relative', 
                            width: 10, 
                            height: 10, 
                            marginTop: 4 
                          }}>
                            <div
                              style={{
                                backgroundColor: corHex(infoHexD.controladoPor) || '#888888', // ← usa cor de quem controla
                                width: '100%',
                                height: '100%',
                                WebkitMaskImage: `url(/img/construcoes/${infoHexD.imagem})`,
                                WebkitMaskRepeat: 'no-repeat',
                                WebkitMaskSize: 'contain',
                                maskImage: `url(/img/construcoes/${infoHexD.imagem})`,
                                maskRepeat: 'no-repeat',
                                maskSize: 'contain'
                              }}
                            />
                            <img
                              src={`/img/construcoes/${infoHexD.imagem}`}
                              alt={infoHexD.nome}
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
                          <img
                            src={`/img/tiles/${infoHexD.imagem}`}
                            alt={infoHexD.nome}
                            style={{ width: 15, height: 15, marginTop:0 }}
                          />
                        )}
                         &nbsp; {infoHexD.nome} (FD+ {infoHexD.fd_bonus})
                        </div>
                        )}
                        Efetivo: {FD_formulaVisual_Efetivo_D} = {FD_fdEfetivo_D}<br />
                       
              </span>
            </span>         
          </div>

          {/* Resultado Previsto de Eliminação */}
<div style={{ 
  fontSize: '0.8rem', 
  backgroundColor: 'rgba(0,0,0,0.3)', 
  borderRadius: 4, 
  padding: 6, 
  marginBottom: 8, 
  marginTop: 4
}}>
  <div style={{color: 'green'}}>
    <strong>Atacante: {unidadeAtacante.nome}</strong> → {alvoSelecionado.nome}:  
    <br />Eliminados (FAef / FDef) = ({FA_resultado_A} / {FD_fdEfetivo_D}) = {eliminadosDivisao_A.toFixed(2)} → <strong>{eliminadosFinal_A}</strong> {iconeArredondamento_A} ({descricaoArredondamento_A})
  </div>
  <div style={{ marginTop: 4, color: 'white' }}>
    <strong>Defensor: {alvoSelecionado.nome}</strong> → {unidadeAtacante.nome}:  
    <br />Eliminados (FAef / FDef) = ({FA_resultado_D} / {FD_fdEfetivo_A}) = {eliminadosDivisao_D.toFixed(2)} → <strong>{eliminadosFinal_D}</strong> {iconeArredondamento_D} ({descricaoArredondamento_D})
  </div>
</div>


          <div className="botoes">
            <button onClick={() => onAtacar(alvoSelecionado.modeloAtacante, alvoSelecionado.modeloDefensor,alvoSelecionado)}>Confirmar Ataque [ENTER]</button>
            <button onClick={() => {
                const { linha, coluna } = unidadeAtacante.posicao;
                const x = coluna * 52 + (linha % 2 === 0 ? 0 : 26);
                const y = linha * 45;  
                focarUnidadeAlvo(unidadeAtacante);
                setAlvoSelecionado(null);          // volta à lista de alvos
                setEstadoDeSelecao(estadoDeSelecao === 'atirandoParado' ? 'mirandoParado' : 'mirandoMovimentando');
              }}>Voltar [ESC]</button>

          </div>
        </>
      )}
    </div>
    </>
  );
}

export default PainelDeAtaque;


