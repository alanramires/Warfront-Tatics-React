import React, { useState } from 'react';
import './PainelResultadoDoCombate.css';
import { corHex } from '../utils/funcoes';

function ResultadoDoCombate({ resultado, setup, onFechar }) {
  const [modoExpandido, setModoExpandido] = useState(false);

  if (!resultado) return null;

  const {
    atacante,
    defensor,
    alvoSelecionado,
    tropasPerdidasAtacante,
    tropasPerdidasDefensor,
    tropasAtual_A,
    tropasAtual_D,
    atacanteGastaMunição,
    defensorGastaMunição,
    setupAtk,
    setupDef,
    modPrecisao_A,
    modPrecisao_D,
    log
  } = resultado;

  console.log("Resultado Recebido: ", resultado);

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


  return (
    <div className="painel-resultado-combate">
      {!modoExpandido ? (
        <>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px'
          }}>
            {/* Lado A - Atacante */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 30, height: 30, position: 'relative', margin: 'auto' }}>
                <div
                  style={{
                    backgroundColor: corHex(atacante?.cor) || 'white',
                    width: '100%',
                    height: '100%',
                    WebkitMaskImage: `url(/img/unidades/${atacante.imagem})`,
                    WebkitMaskRepeat: 'no-repeat',
                    WebkitMaskSize: 'contain',
                    maskImage: `url(/img/unidades/${atacante.imagem})`,
                    maskRepeat: 'no-repeat',
                    maskSize: 'contain',
                  }}
                />
                <img
                  src={`/img/unidades/${atacante.imagem}`}
                  alt={atacante.nome}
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
              <div style={{ fontWeight: 'bold', marginTop: 4, color: corHex(atacante?.cor) }}>{atacante.nome}</div>
              <div style={{ fontSize: 12 }}>
                <span title={`Precisão: ${modPrecisao_A.modificador}`}>{modPrecisao_A.icone}</span>
                <span title={`Setup FA: ${setupAtk.fa_setup.modificador} (${setupAtk.fa_setup.efeito})`}>{setupAtk.fa_setup.icone}</span>
                <span title={`Setup FD: ${setupAtk.fd_setup.modificador} (${setupAtk.fd_setup.efeito})`}>{setupAtk.fd_setup.icone}</span>
              </div>
            </div>

            {/* Centro */}
            <div style={{ fontSize: 24, fontWeight: 'bold', margin: '0 16px' }}>
              {tropasPerdidasAtacante > 0 ? `- ${tropasPerdidasAtacante}` : '0'} ⚔️ {tropasPerdidasDefensor > 0 ? `- ${tropasPerdidasDefensor}` : '0'}
            </div>

            {/* Lado B - Defensor */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 30, height: 30, position: 'relative', margin: 'auto' }}>
                <div
                  style={{
                    backgroundColor: corHex(defensor?.cor) || 'white',
                    width: '100%',
                    height: '100%',
                    WebkitMaskImage: `url(/img/unidades/${defensor.imagem})`,
                    WebkitMaskRepeat: 'no-repeat',
                    WebkitMaskSize: 'contain',
                    maskImage: `url(/img/unidades/${defensor.imagem})`,
                    maskRepeat: 'no-repeat',
                    maskSize: 'contain',
                  }}
                />
                <img
                  src={`/img/unidades/${defensor.imagem}`}
                  alt={defensor.nome}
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
              <div style={{ fontWeight: 'bold', marginTop: 4, color: corHex(defensor?.cor) }}>{defensor.nome}</div>
              <div style={{ fontSize: 12 }}>
                <span title={`Precisão: ${modPrecisao_D.modificador}`}>{modPrecisao_D.icone}</span>
                <span title={`Setup FA: ${setupDef.fa_setup.modificador} (${setupDef.fa_setup.efeito})`}>{setupDef.fa_setup.icone}</span>
                <span title={`Setup FD: ${setupDef.fd_setup.modificador} (${setupDef.fd_setup.efeito})`}>{setupDef.fd_setup.icone}</span>
              </div>
            </div>
          </div>

          <div className="botoes">
            <button onClick={() => setModoExpandido(true)}>Ver mais detalhes</button>
            <button onClick={onFechar}>Fechar</button>
          </div>
        </>
      ) : (                     
        <> 
        {/* ATACANTE */}
          <p><strong>Atacando: {alvoSelecionado.nome}?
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
              <strong>Atacante: {atacante.nome}</strong> → {alvoSelecionado.nome}:  
              <br />Eliminados (FAef / FDef) = ({FA_resultado_A} / {FD_fdEfetivo_D}) = {eliminadosDivisao_A.toFixed(2)} → <strong>{eliminadosFinal_A}</strong> {iconeArredondamento_A} ({descricaoArredondamento_A})
            </div>
            <div style={{ marginTop: 4, color: 'white' }}>
              <strong>Defensor: {alvoSelecionado.nome}</strong> → {atacante.nome}:  
              <br />Eliminados (FAef / FDef) = ({FA_resultado_D} / {FD_fdEfetivo_A}) = {eliminadosDivisao_D.toFixed(2)} → <strong>{eliminadosFinal_D}</strong> {iconeArredondamento_D} ({descricaoArredondamento_D})
            </div>
          </div>


          <div className="linha"><strong>Atacante:</strong> {atacante.nome}</div>
          <div className="linha"><strong>Defensor:</strong> {defensor.nome}</div>

          <hr />

          <div className="linha"><strong>Arma do Atacante:</strong> {alvoSelecionado.setupAtacante?.arma?.arma ?? 'Nenhuma'}</div>
          <div className="linha"><strong>Setup Ataque:</strong><br /> FA: {setupAtk?.fa_setup.modificador} | FD: {setupAtk?.fd_setup.modificador}</div>
          <div className="linha"><strong>Gasta Munição:</strong> {atacanteGastaMunição ? 'Sim' : 'Não'}</div>

          <div className="linha"><strong>Arma do Defensor:</strong> {alvoSelecionado.setupDefensor?.arma?.arma ?? 'Nenhuma'}</div>
          <div className="linha"><strong>Setup Defesa:</strong> <br />FA: {setupDef?.fa_setup.modificador} | FD: {setupDef?.fd_setup.modificador}</div>
          <div className="linha"><strong>Gasta Munição:</strong> {defensorGastaMunição ? 'Sim' : 'Não'}</div>

          <hr />

          <div className="linha"><strong>Perdas Atacante:</strong> {tropasPerdidasAtacante}</div>
          <div className="linha"><strong>Perdas Defensor:</strong> {tropasPerdidasDefensor}</div>
          <div className="linha"><strong>Sobreviventes Atacante:</strong> {tropasAtual_A}</div>
          <div className="linha"><strong>Sobreviventes Defensor:</strong> {tropasAtual_D}</div>

          {log && (
            <details className="log-expandido">
              <summary>📜 Log Detalhado</summary>
              <pre>
                {log.map((l, i) =>
                  typeof l === 'string' ? l : JSON.stringify(l, null, 2)
                ).join('\n')}
              </pre>
            </details>
          )}

          <div className="botoes">
            <button onClick={onFechar}>Fechar</button>
          </div>
        </>
      )}
    </div>
  );
}

export default ResultadoDoCombate;
