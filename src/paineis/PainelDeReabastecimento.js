import React, { useState, useEffect } from 'react';
import { corHex } from '../utils/funcoes';
import { obterUnidadeCompleta } from '../utils/funcoes';
import { estimarServicosPrestados } from '../utils/supridores';
import './PainelDeDesembarque.css'; // reutiliza o CSS já estilizado

export default function PainelDeReabastecimento({
  unidade,
  unidades,
  unidadesEmCampo,
  supriveisProximos,
  reabastecerUnidade,
  cancelar,
  setPainelUnidadeAberto,
  setReabastecimentoEmAndamento,
  armas
}) {
  const [selecionados, setSelecionados] = useState([]);
  const [servicos, setServicos] = useState({ reabastecimento: '-', rearmamento: '-', reparos: '-' });

// ESTIMAR O CUSTO DOS SERVIÇOS FORNECIDOS
useEffect(() => {
const unidadesSelecionadas = selecionados
  .map(id => obterUnidadeCompleta(id, unidades, unidadesEmCampo, armas))
  .filter(Boolean);

const novosServicos = estimarServicosPrestados({
  supridor: modeloSupridor,
  selecionados: unidadesSelecionadas,
});

console.log("🎯 Selecionados:", selecionados);
console.log("📦 Supríveis:", supriveisProximos);
console.log("🔍 Selecionados detalhados:", unidadesSelecionadas);

const granTotal = ['galoes', 'caixas', 'pecas']
  .map(k => {
    const valor = novosServicos[k];
    return valor === '-' ? 0 : parseInt(valor) || 0;
  })
  .reduce((a, b) => a + b, 0);

setServicos({ ...novosServicos, total: granTotal });
}, [selecionados, unidade, supriveisProximos, unidades]);


  const modeloSupridor = obterUnidadeCompleta(unidade.id, unidades, [unidade], armas);
 // console.log("Supridor: ",unidade);

function toggleSelecionado(id) {
  if (selecionados.includes(id)) {
    setSelecionados(selecionados.filter(s => s !== id));
  } else if (selecionados.length < modeloSupridor.limiteSuprimento) {
    setSelecionados([...selecionados, id]);
  }
}


function confirmarReabastecimento() {
  const supriveisArray = selecionados
    .map(id => supriveisProximos.find(u => u.id === id))
    .filter(Boolean);

  const supriveis = {};
  supriveisArray.forEach(u => {
    if (u) supriveis[u.id] = u;
  });

  setReabastecimentoEmAndamento(true);
  reabastecerUnidade(supriveis, unidade.id, servicos, armas);
}

// APOIO DE RESUPRIMENTO - EFICIENCIA DO GALÃO DE COMBUSTIVEL
function eficienciaPorBlindagem(classeBlindagem = "leve") {
  if (classeBlindagem === "leve") return 3;
  if (classeBlindagem === "media") return 2;
  return 1; // pesada ou default
}


  const hexElement = document.getElementById(`hex-${unidade.posicao?.linha}-${unidade.posicao?.coluna}`);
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
      <p><strong>Escolha até {modeloSupridor.limiteSuprimento} unidades para reabastecer:</strong></p>

      <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
        {supriveisProximos.map((u, idx) => {
          const selecionado = selecionados.includes(u.id);
          return (
            <li key={u.id} style={{ marginBottom: 4 }}>
              <button
                className="unidade-desembarque"
                onClick={() => toggleSelecionado(u.id)}
                style={{
                  backgroundColor: selecionado ? corHex(unidade.cor) : 'black',
                  color: selecionado ? 'black' : 'lime',
                  border: `1px solid ${corHex(unidade.cor)}`
                }}
              >
                <div style={{ width: 32, height: 32, position: 'relative', flexShrink: 0 }}>
                  <div
                    style={{
                      backgroundColor: corHex(u.cor),
                      width: '100%',
                      height: '100%',
                      WebkitMaskImage: `url(/img/unidades/${u.imagem})`,
                      WebkitMaskRepeat: 'no-repeat',
                      WebkitMaskSize: 'contain',
                      WebkitMaskPosition: 'center',
                      maskImage: `url(/img/unidades/${u.imagem})`,
                      maskRepeat: 'no-repeat',
                      maskSize: 'contain',
                      maskPosition: 'center',
                    }}
                  />
                  <img
                    src={`/img/unidades/${u.imagem}`}
                    alt={u.nome}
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
                  {` [${idx + 1}] ${u.nome} (${u.posicao.linha},${u.posicao.coluna})`}
                </span>
                  <span style={{ fontSize: '0.9em', color: 'red', textAlign: 'right' }}>
                      T: {u.tropasAtual} /{" "}
                      {
                        u.armasEmbarcadas?.length > 1
                          ? u.armasEmbarcadas.map((a, idx) => `${idx === 0 ? '🎯' : '🚀'}: ${a.municaoAtual}`).join('  ')
                          : `${idx === 0 ? '🎯' : '🚀'}: ${u.armasEmbarcadas?.[0]?.municaoAtual ?? '?'}`
                      }
                      <br />🛢️{u.combustivelAtual} / {u.combustivel}
                    </span>
              </button>
            </li>
            
          );
        })}
      </ul>


<p><strong>Serviços Prestados:</strong></p>
<ul>
  {modeloSupridor.fornece.includes("reabastecimento") && (
    <li>
      ⛽ Reabastecimento: 🛢️
      {servicos.galoesPrevisto === '-' ? '-' : `${servicos.galoesPrevisto}`}
      {servicos.galoes === '-' ? '' : ` $${servicos.galoes}`}

      
        <ul style={{ marginTop: 4, fontSize: '0.8em' }}>
          {selecionados.map(id => {
            const unidade = obterUnidadeCompleta(id, unidades, unidadesEmCampo, armas);
            if (!unidade) return null;
            const efi = eficienciaPorBlindagem(unidade.blindagem);
            return (
              <li key={id}>
                {unidade.nome} ({unidade.blindagem}) → eficiência {efi}:1
              </li>
            );
          })}
        </ul>
      
    </li>
  )}


  {modeloSupridor.fornece.includes("rearmamento") && (
    <li>
      🔫 Rearmamento: 📦
      {servicos.caixasPrevista === '-' ? '-' : `${servicos.caixasPrevista}`} 
      {servicos.caixas === '-' ? '' : ` $${servicos.caixas}`}
    </li>
  )}

  {modeloSupridor.fornece.includes("reparos") && (
    <li>
      🛠️ Reparos: 🔧
      {servicos.pecasPrevista === '-' ? '-' : `${servicos.pecasPrevista}`} 
      {servicos.pecas === '-' ? '' : ` $${servicos.pecas}`}
    </li>
  )}

  <li><strong>Total Geral: 💰${servicos.total}</strong></li>
</ul>




      

      <div className="botoes">
        <button onClick={cancelar}>Cancelar [ESC]</button>
        <button
          onClick={confirmarReabastecimento}
          disabled={selecionados.length === 0}
        >
          Confirmar [ENTER]
        </button>
      </div>
    </div>
  );
}
