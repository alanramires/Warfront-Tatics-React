import React, { useState, useEffect } from 'react';
import { corHex, consumoDeCombustivel } from '../utils/funcoes';
import { estimarNovaTropa } from '../utils/fusao';

function PainelDeFusao({ unidade, fusaoCandidatos, fundirUnidades, setPainelUnidadeAberto, cancelar, candidatosSelecionados, setCandidatosSelecionados, custoMinimoValidos }) {
   const [tropasAcumuladas, setTropasAcumuladas] = useState(unidade?.tropasAtual || 0);
   const [estimativa, setEstimativa] = useState(null);

  // gasto de combustivel
  const gasto = consumoDeCombustivel({
  unidade: unidade,
  custoMinimoValidos,
  posicaoFinal: unidade?.posicao
});
const combustivelRestante = Math.max(0, unidade.combustivelAtual - gasto);

useEffect(() => {
  if (unidade && unidade.armasEmbarcadas && candidatosSelecionados.length > 0) {
    const estimativa = estimarNovaTropa(
      { ...unidade, combustivelAtual: combustivelRestante },
      candidatosSelecionados
    );
    setEstimativa(estimativa);
  } else {
    setEstimativa(null);
  }
}, [unidade, candidatosSelecionados]);




  useEffect(() => {
    function handleKeyDown(e) {
      const key = e.key;
      if ((e.code === 'Enter' || e.code === 'NumpadEnter') && candidatosSelecionados.length > 0) {
        e.preventDefault();
        setPainelUnidadeAberto(false);
        fundirUnidades(unidade, candidatosSelecionados.map(u => u.id));
        return;
      }
      if (e.code === 'Escape') cancelar();
      if (/^[1-9]$/.test(key)) {
        const index = parseInt(key, 10) - 1;
        if (index < fusaoCandidatos.length) toggleSelecao(fusaoCandidatos[index]);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [candidatosSelecionados, fusaoCandidatos]);

  function toggleSelecao(unidadeCandidata) {
    const jaSelecionado = candidatosSelecionados.find(u => u.id === unidadeCandidata.id);
    if (jaSelecionado) {
      setCandidatosSelecionados(candidatosSelecionados.filter(u => u.id !== unidadeCandidata.id));
      setTropasAcumuladas(tropasAcumuladas - unidadeCandidata.tropasAtual);
    } else {
      const novaSoma = tropasAcumuladas + unidadeCandidata.tropasAtual;
      if (novaSoma <= 10) {
        setCandidatosSelecionados([...candidatosSelecionados, unidadeCandidata]);
        setTropasAcumuladas(novaSoma);
      }
    }
  }

  if (!unidade) return null;

  const hexElement = document.getElementById(`hex-${unidade.posicao.linha}-${unidade.posicao.coluna}`);
  let top = 0;
  let left = 0;
  if (hexElement) {
    const rect = hexElement.getBoundingClientRect();
    top = rect.top + window.scrollY;
    left = rect.left + window.scrollX + rect.width + 10;
  }





  return (
    <div
      className="painel-fusao"
      style={{
        top: `${top}px`,
        left: `${left}px`,
        position: 'absolute',
        backgroundColor: 'rgba(17, 17, 17, 0.85)',
        border: `2px solid ${corHex(unidade.cor)}`,
        borderRadius: '8px',
        padding: '10px',
        width: '300px',
        zIndex: 200,
        fontFamily: 'sans-serif',
        fontSize: '0.9em',
        color: 'white',
        boxShadow: `0 0 10px ${corHex(unidade.cor)}`
      }}
    >
      <p><strong>Unidades para fundir:</strong></p>
      <ul style={{ paddingLeft: 12 }}>
  {fusaoCandidatos.map((u, index) => {
    const estaSelecionado = candidatosSelecionados.some(s => s.id === u.id);
    return (
      <li key={u.id} style={{ marginBottom: 4 }}>
        <button
          onClick={() => toggleSelecao(u)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
            minWidth: 200,
            padding: 6,
            backgroundColor: estaSelecionado ? 'cyan' : 'black',
            border: `1px solid ${estaSelecionado ? 'black' : 'cyan'}`,
            borderRadius: 4,
            color: estaSelecionado ? 'black' : 'cyan',
            cursor: 'pointer'
          }}
        >
          <div style={{ width: 40, height: 40, position: 'relative' }}>
            <div
              style={{
                backgroundColor: corHex(u.cor),
                width: '100%',
                height: '100%',
                WebkitMaskImage: `url(/img/unidades/${u.imagem})`,
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskSize: 'contain',
                maskImage: `url(/img/unidades/${u.imagem})`,
                maskRepeat: 'no-repeat',
                maskSize: 'contain',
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
            {index < 9 ? `[${index + 1}] ` : ''} {u.nome} ({u.tropasAtual} tropas) ({u.posicao.linha},{u.posicao.coluna})<br/>
            {Array.isArray(u.armasEmbarcadas) && u.armasEmbarcadas.length > 1 ? (
                u.armasEmbarcadas.map((a, idx) => (
                  <React.Fragment key={idx}>
                    {idx > 0 && <br />}
                    {idx === 0 ? '🎯' : '🚀'}: {a.municaoAtual} × {u.tropasAtual} = {a.municaoAtual * u.tropasAtual} projéteis
                  </React.Fragment>
                ))
              ) : (
                `🎯: ${u.armasEmbarcadas?.[0]?.municaoAtual ?? '?'} × ${u.tropasAtual} = ${(u.armasEmbarcadas?.[0]?.municaoAtual ?? 0) * u.tropasAtual} projéteis`
              )}
                          <br />
            🛢️ {u.combustivelAtual} × {u.tropasAtual} = {u.combustivelAtual * u.tropasAtual} passos
          </span>
        </button>
      </li>
    );
  })}
</ul>
<span style={{color: 'cyan'}}>
Tropas estimada: {tropasAcumuladas} 
</span>
<div style={{ color: 'cyan', display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
  <div style={{ width: 40, height: 40, position: 'relative' }}>
    <div
      style={{
        backgroundColor: corHex(unidade.cor),
        width: '100%',
        height: '100%',
        WebkitMaskImage: `url(/img/unidades/${unidade.imagem})`,
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
        maskImage: `url(/img/unidades/${unidade.imagem})`,
        maskRepeat: 'no-repeat',
        maskSize: 'contain',
      }}
    />
    <img
      src={`/img/unidades/${unidade.imagem}`}
      alt={unidade.nome}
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

<span style={{ paddingLeft: 8, textAlign: 'left', whiteSpace: 'nowrap', fontSize: '0.9em' }}>
  {(Array.isArray(estimativa?.armas) && estimativa.armas.length > 0)
    ? (
      <>
        <div style={{ color: 'limegreen', marginBottom: 4 }}>
          📦Sua unidade contribui com:
          {estimativa.armaBase.map((a, idx) => (
            <div key={idx}>
              {idx === 0 ? '🎯' : '🚀'} {a.total} projéteis ({a.porTropa} × {unidade.tropasAtual} tropas)
            </div>
          ))}
          <div>
            🛢️ {estimativa.combustivelBase} passos ({combustivelRestante} × {unidade.tropasAtual} tropas)
          </div>
        </div>

        <div style={{ color: 'aqua', marginBottom: 4 }}>
         ➕ As demais contribuem com:
          {estimativa.armaBase.map((a, idx) => {
            const contribuido = estimativa.armas[idx].totalProjeteis - a.total;
            return (
              <div key={idx}>
                {idx === 0 ? '🎯' : '🚀'} {contribuido} projéteis
              </div>
            );
          })}
          <div>
            🛢️ {estimativa.totalPassos - estimativa.combustivelBase} passos
          </div>
        </div>

        <div style={{ color: 'white' }}>
         🪖 Sua unidade final:
          {estimativa.armas.map((a, idx) => (
            <div key={idx}>
              {a.totalProjeteis} projéteis / {estimativa.tropasAtual} = {a.quantidadeEstimada.toFixed(2)}  
              <br />{idx === 0 ? '🎯' : '🚀'} {a.quantidadeFinal} munição
            </div>
          ))}
          <div>
            {estimativa.totalPassos} passos / {estimativa.tropasAtual} = {estimativa.combustivelEstimado.toFixed(2)}  
            <br />🛢️ {estimativa.combustivelFinal} combustível
          </div>
        </div>
      </>
    )
    : (
      <>
        {Array.isArray(unidade?.armasEmbarcadas) && unidade.armasEmbarcadas.length > 0
          ? unidade.armasEmbarcadas.map((a, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <br />}
                {idx === 0 ? '🎯' : '🚀'}: {a.municaoAtual} × {unidade.tropasAtual} = {a.municaoAtual * unidade.tropasAtual} projéteis
              </React.Fragment>
            ))
          : '🎯: ? × ? = ? projéteis'
        }
        <br />
        🛢️ {combustivelRestante ?? '?'} × {unidade?.tropasAtual ?? '?'} = {(combustivelRestante ?? 0) * (unidade?.tropasAtual ?? 0)} passos
      </>
    )
  }
</span>


</div>



      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
        <button
          onClick={cancelar}
          style={{
            backgroundColor: 'black',
            color: 'aqua',
            border: '1px solid aqua',
            padding: '5px 10px',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          Cancelar [ESC]
        </button>
        {candidatosSelecionados.length > 0 && (
          <button
            onClick={() => {
              setPainelUnidadeAberto(false);
              fundirUnidades(unidade, candidatosSelecionados, estimativa);
            }}
            style={{
              backgroundColor: 'aqua',
              color: 'black',
              border: '1px solid black',
              padding: '5px 10px',
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
            Confirmar Fusão [ENTER]
          </button>
        )}
      </div>
    </div>
  );
}

export default PainelDeFusao;
