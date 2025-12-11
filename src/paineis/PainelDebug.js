import { useState } from 'react';
import { criarUnidadeInstancia, gerarIdUnico, validarUnidadesBlueprint, debugResetarUnidadesJaAgiu } from '../utils/funcoes';
import './PainelDebug.css';

function PainelDebug({ unidades, unidadesEmCampo, setUnidadesEmCampo, armas, salvarPartida }) {
  const [posicao, setPosicao] = useState({ top: null, left: null, bottom: 20, right: 20 });
  const [nomeUnidade, setNomeUnidade] = useState('Soldado');
  const [corUnidade, setCorUnidade] = useState('verde');
  const [linha, setLinha] = useState(5);
  const [coluna, setColuna] = useState(8);

   function criarNovaUnidade() {
    setUnidadesEmCampo(prev => {
      const novoId = gerarIdUnico(prev);
      const modelo = unidades.find(u => u.nome === nomeUnidade);
      if (!modelo) {
        console.warn("⚠️ Modelo não encontrado para:", nomeUnidade);
        return prev;
      }
      const novaUnidade = criarUnidadeInstancia(
        modelo,
        corUnidade,
        { linha: Number(linha), coluna: Number(coluna) },
        novoId
      );
      console.log("🛠️ Nova unidade criada:", novaUnidade);
      salvarPartida();
      return [...prev, novaUnidade];
    });
  }

  return (
    <div className="painel-criar-unidade">
      <input 
  type="text" 
  value={nomeUnidade} 
  onChange={e => setNomeUnidade(e.target.value)} 
  placeholder="Nome da Unidade"
  onKeyDown={e => e.stopPropagation()}
/>

<input 
  type="text" 
  value={corUnidade} 
  onChange={e => setCorUnidade(e.target.value)} 
  placeholder="Cor"
  onKeyDown={e => e.stopPropagation()}
/>

<input 
  type="number" 
  value={linha} 
  onChange={e => setLinha(e.target.value)} 
  placeholder="Linha"
  onKeyDown={e => e.stopPropagation()}
/>

<input 
  type="number" 
  value={coluna} 
  onChange={e => setColuna(e.target.value)} 
  placeholder="Coluna"
  onKeyDown={e => e.stopPropagation()}
/>


      <button className="botao-controle" onClick={criarNovaUnidade}>
        Criar Unidade
      </button>

      <button className="botao-controle" onClick={() => debugResetarUnidadesJaAgiu(unidadesEmCampo, setUnidadesEmCampo)}>
        Resetar Já Agiu
      </button>

      <button className="botao-controle" onClick={() => {
        const erros = validarUnidadesBlueprint(unidades, armas);
        if (erros.length > 0) {
          console.warn("Modelos com problemas:", erros);
        } else {
          console.log("✅ Todas as unidades validadas corretamente.");
        }
      }}>
        Validar JSON
      </button>
    </div>
  );
}

export default PainelDebug;
