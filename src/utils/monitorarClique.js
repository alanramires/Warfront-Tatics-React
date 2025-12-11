export function monitorarClique({ linha, coluna, estadoDeSelecao, unidadesEmCampo, construcoesEmCampo, setPainelAberto, setUnidadeSelecionada, setConstrucaoSelecionada }) {
    // 1️⃣ Verifica se o hex está vazio
    const unidadeNoHex = unidadesEmCampo.find(u => u.posicao.linha === linha && u.posicao.coluna === coluna);
    const construcaoNoHex = construcoesEmCampo.find(c => c.posicao.linha === linha && c.posicao.coluna === coluna);
  
    // 2️⃣ Regra: terreno vazio + estado neutro
    if (estadoDeSelecao === 'neutro' && !unidadeNoHex && !construcaoNoHex) {
      setPainelAberto('terreno');
      setUnidadeSelecionada(null);
      setConstrucaoSelecionada(null);
      return;
    }
  
    // 🔜 Aqui viremos adicionando as próximas regras!
  }
  