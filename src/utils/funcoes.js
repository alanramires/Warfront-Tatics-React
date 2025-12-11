    // COR PARA HEXADECIMAL
    export function corHex(cor)
    {
    const corHex = {
        verde: '#00ff00',
        azul: '#0090ff',
        vermelho: '#ff2020',
        amarelo: '#ffff00',
        rosa: '#ff69b4',
        preto: '#222222',
        branco: '#ffffff',
        laranja: '#ff8800'
    };
    return corHex[cor];
    }

    // COR PARA RGBA
    export function corHexRGBA(cor)
    {
        const corHexRGBA = {
            verde: "rgba(0, 255, 0, 0.4)",
            azul: "rgba(0, 144, 255, 0.6)",
            vermelho: "rgba(255, 32, 32, 0.4)",
            amarelo: "rgba(255, 255, 0, 0.4)",
            rosa: "rgba(255, 105, 180, 0.4)",
            preto: "rgba(34, 34, 34, 0.4)",
            branco: "rgba(255, 255, 255, 0.4)",
            laranja: "rgba(255, 136, 0, 0.4)"
    };
    return corHexRGBA[cor];
    }

  
// Calcula Renda na virada do Turno
export function calcularRendaPorTurno(construcoesEmCampo, construcoesBlueprint, mapaCompleto) {
  const novaRenda = {};

  construcoesEmCampo.forEach(c => {
    const completa = obterConstrucaoCompleta(
      c.id,
      construcoesBlueprint,
      mapaCompleto?.construcoes,
      construcoesEmCampo
    );

    const cor = completa?.controladoPor;
    if (!cor || cor === 'neutro') return;

    if (!novaRenda[cor]) novaRenda[cor] = 0;
    novaRenda[cor] += completa?.renda ?? 0;
  });

  return novaRenda; // { verde: 11000, azul: 5000, ... }
}

// Aplica a Renda aumentando o dinheiro em caixa
  export function aplicarRenda(jogadores, jogador) {
    return jogadores.map(j => {
      if (j.cor === jogador) {
        return {
          ...j,
          dinheiro: j.dinheiro + j.rendaPorTurno,
          turnosJogados: j.turnosJogados + 1
        };
      }
      return j;
    });
  }

  // formatar dinheiro
  export function formatarDinheiro(valor) {
    if (typeof valor !== 'number') return '$ 0,00';
    return valor
      .toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 })
      .replace('R$', '$');
  }

  // Retorna todos os filhos diretos e indiretos de um transportador
export function getUnidadesTransportadasRecursivamente(unidades, transportador) {
  const todos = [];

  function coletarFilhos(transp) {
    transp.unidadesTransportadas?.forEach(id => {
      const filho = unidades.find(u => u.id === id);
      if (filho) {
        todos.push(filho);
        if (filho.transportador && filho.unidadesTransportadas?.length > 0) {
          coletarFilhos(filho);
        }
      }
    });
  }

  coletarFilhos(transportador);
  return todos;
}

// Calcula a distância entre dois hexes
function offsetToCube(linha, coluna) {
  const x = coluna - Math.floor(linha / 2);
  const z = linha;
  const y = -x - z;
  return { x, y, z };
}

function calcularDistanciaHexagonal(pos1, pos2) {
  const a = offsetToCube(pos1.linha, pos1.coluna);
  const b = offsetToCube(pos2.linha, pos2.coluna);

  return Math.max(
    Math.abs(a.x - b.x),
    Math.abs(a.y - b.y),
    Math.abs(a.z - b.z)
  );
} export { calcularDistanciaHexagonal };

export function vizinhosDoHex({ linha, coluna }) {
  const par = linha % 2 === 0;
//console.log("Coordenadas Informadas: ", linha, ",",coluna,". É linha par? ",par);
  const direcoes = par
    ? [
        { dl: -1, dc: 0 },   
        { dl: 0, dc: 1 },   
        { dl: 1, dc: 0 },  
        { dl: -1, dc: -1 },   
        { dl: 0, dc: -1 },  
        { dl: 1, dc: -1 }     
      ]
    : [
        { dl: -1, dc: 1 }, 
        { dl: 0, dc: 1 },   
        { dl: 1, dc: 1 },   
        { dl: -1, dc: 0 },   
        { dl: 0, dc: -1 },   
        { dl: 1, dc: 0 }    
      ];  


  return direcoes.map(({ dl, dc }) => ({
    linha: linha + dl,
    coluna: coluna + dc
  }));
}


// Valida se tem unidade no Hex
export function unidadeNoHex(
  linha,
  coluna,
  unidadesEmCampo,
  {
    ignorarId = null,
    incluirInvisivel = false,
    incluirModelo = false,
    unidadesBlueprint = []
  } = {}
) {
  const unidade = unidadesEmCampo
    .filter(u => incluirInvisivel || u.visivel !== false)
    .find(u =>
      u.posicao.linha === linha &&
      u.posicao.coluna === coluna &&
      (!ignorarId || u.id !== ignorarId)
    );

  if (!unidade) return null;

  if (!incluirModelo) return unidade;

  //console.log("unidade analisada; ",unidade);
  const modeloUnidade = unidadesBlueprint.find(m => m.id === unidade.idUnidade);

  if (!modeloUnidade) {
    console.warn("⚠️ Modelo de unidade não encontrado para:", unidade);
    return null;
  }

  return {
    ...modeloUnidade,
    posicao: unidade.posicao,
    combustivelAtual: unidade.combustivelAtual,
    tropasAtual: unidade.tropasAtual,
    armas: unidade.armas,
    cor: unidade.cor,
    id: unidade.id
  };
}

// Obtém informações do Tile / Construção
export function obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, linha, coluna) {
  const construcaoEmHex = construcoesEmCampo?.find(
    c => c.posicao.linha === linha && c.posicao.coluna === coluna
  );

  if (construcaoEmHex) {
    const construcaoCompleta = obterConstrucaoCompleta(
      construcaoEmHex.id,
      construcoes,                 // blueprint
      mapaCompleto.construcoes,    // do mapa.json
      construcoesEmCampo          // estado atual
    );

   //console.log("Construção Completa: ", construcaoCompleta);
    return {
      tipo: 'construcao',
      nome: construcaoCompleta?.construcao || 'Desconhecido',
      cor: construcaoCompleta?.controladoPor || 'neutro',
      imagem: construcaoCompleta?.imagem || 'default.png',
      controladoPor: construcaoCompleta?.controladoPor || 'neutro',
      captura: construcaoCompleta?.capturaMaxima ?? construcaoCompleta?.captura ?? 0,
      capturaAtual: construcaoCompleta?.capturaAtual ?? construcaoCompleta?.captura,
      suprimentosDisponiveis: construcaoCompleta?.suprimentosDisponiveis || {},
      permitido: construcaoCompleta?.unidades_permitidas,
      completo: construcaoCompleta
    };
  }

  const tipoTerreno = mapaCompleto.tiles?.[linha]?.[coluna];
  const terreno = terrenos?.find(t => t.tipo === tipoTerreno);
  // console.log("tipo de terreno: ",tipoTerreno, " de ", terreno);

  return {
    tipo: 'terreno',
    nome: terreno?.nome || tipoTerreno,
    imagem: terreno?.imagem || 'default.png',
    categoria: terreno?.categoria?.nome || 'Desconhecido',
    movimento: terreno?.movimento || 0,
    fd_bonus: terreno?.categoria?.fd_bonus ?? 0,
    especial: terreno?.especial || '',
    permitido: terreno?.unidades_permitidas || [],
    completo: terreno
  };
}


// CONSUMO DE COMBUSTIVEL DE UMA UNIDADE
export function consumoDeCombustivel({ unidade, custoMinimoValidos, posicaoFinal }) {
  if (!unidade || !posicaoFinal || !custoMinimoValidos) return 0;

  const chave = `${posicaoFinal.linha},${posicaoFinal.coluna}`;
  const passos = custoMinimoValidos.get(chave);

  if (typeof passos !== 'number') return 0;

  const multiplicador = unidade.custoCombustivelPorMovimento ?? 1;
  const gastoEstimado = passos * multiplicador;

  const combustivelAtual = unidade.combustivelAtual ?? unidade.combustivel ?? 0;
  return Math.min(combustivelAtual, gastoEstimado);
}


export function debugResetarUnidadesJaAgiu(unidadesEmCampo, setUnidadesEmCampo) {
  const unidadesResetadas = unidadesEmCampo.map(unidade => ({
    ...unidade,
    jaAgiu: false,
    posicao: unidade.posicao ?? { linha: 0, coluna: 0 }  // ✅ garante que existe
  }));
  console.log("🔄 Todas as unidades resetadas: jaAgiu = false");
  setUnidadesEmCampo(unidadesResetadas);
}


export function gerarIdUnico(unidadesEmCampo) {
  if (!Array.isArray(unidadesEmCampo)) return 1;  // segurança: se vier undefined ou null, começa no 1

  const novoId = Math.max(0, ...unidadesEmCampo.map(u => u.id || 0)) + 1;

  return novoId;
}

export function validarUnidadesBlueprint(unidades,armas) {
  const obrigatorios = [
    "id", "nome", "imagem", "tipo", "tropas", "categoria", "blindagem",
    "fd_base", "função", "dominios", "custo", "movimento", "combustivel",
    "combustivelPorRodada", "especial",
  ];

  const resultados = [];
  const armasValidas = armas.map(a => a.id);

  unidades.forEach(unidade => {
    const faltando = [];

    // Campos obrigatórios
    obrigatorios.forEach(campo => {
      if (!(campo in unidade)) {
        faltando.push(campo);
      }
    });

    // Tipo: dominios deve ser Array
    if (unidade.dominios && !Array.isArray(unidade.dominios)) {
      faltando.push("dominios deve ser Array");
    }

    // Valida transportador
    if (unidade.transportador) {
      if (!("vagasMaximas" in unidade)) {
        faltando.push("vagasMaximas");
      }

      if (!("vagasTipo" in unidade)) {
      faltando.push("vagasTipo");
    } else {
      if (!Array.isArray(unidade.vagasTipo)) {
        faltando.push("vagasTipo deve ser um array de objetos");
      } else {
        unidade.vagasTipo.forEach((perfil, idx) => {
          const chavesValidas = ["tipo", "categoria", "blindagem", "função"];
          const chavesPresentes = Object.keys(perfil).filter(k => chavesValidas.includes(k));
          if (chavesPresentes.length === 0) {
            faltando.push(`vagasTipo[${idx}] deve ter ao menos uma das chaves válidas`);
          }
        });
      }
    }
  }
    // Valida supridor
    if (unidade.supridor && !("suprimentosDisponiveis" in unidade)) {
      faltando.push("suprimentosDisponiveis");
    }

   // Valida armas
    if (unidade.carrega_armas) {
      if (!Array.isArray(unidade.armas) || unidade.armas.length === 0) {
        faltando.push("armas (array) faltando ou vazio");
      } else {
        unidade.armas.forEach((arma, idx) => {
          const camposArma = ["id_arma", "nome", "municao"];
          camposArma.forEach(campo => {
            if (!(campo in arma)) {
              faltando.push(`arma[${idx}].${campo} faltando`);
            }
          });
          // Aqui validamos se o id_arma existe na armas.json → você precisa passar armas como parâmetro
          if (!armasValidas.includes(arma.id_arma)) {
            faltando.push(`arma[${idx}].id_arma = ${arma.id_arma} não encontrado em armas.json`);
          }
        });
      }
    }


    if (faltando.length > 0) {
      resultados.push({
        unidade: unidade.nome,
        id: unidade.id,
        faltando: faltando
      });
    }
  });

  return resultados;
}

export function obterAlcanceParaOperador(arma, operador) {
  if (Array.isArray(arma.alcanceOperador)) {
    const perfil = arma.alcanceOperador.find(ao => {
      return Object.entries(ao.operador).every(([k, v]) => operador[k] === v);
    });
    if (perfil) {
      return { alcanceMin: perfil.alcanceMin, alcanceMax: perfil.alcanceMax };
    }
  }
  // Se não tiver perfil específico → usa padrão
  return { alcanceMin: arma.alcanceMin, alcanceMax: arma.alcanceMax };
}




export function getCentroDoHex(linha, coluna) {
  const x = (coluna * 52 + (linha % 2 === 0 ? 0 : 26) + 40);
  const y = (linha * 45 + 40);
  return { x, y };
}

export function inverterPara(origem, destino) {
  const pontoOrigem = getCentroDoHex(origem.linha, origem.coluna);
  const pontoDestino = getCentroDoHex(destino.linha, destino.coluna);
  return pontoOrigem.x > pontoDestino.x;
}



// Retorna o super objeto completo da UnidadeEmCampo + Unidade + Armas
export function obterUnidadeCompleta(id, unidadesBlueprint, unidadesEmCampo, armasDisponiveis) {
  const unidadeCampo = unidadesEmCampo.find(u => u.id === id);
  if (!unidadeCampo) return null;

  const modelo = unidadesBlueprint.find(m => m.id === unidadeCampo.idUnidade);
  if (!modelo) {
    console.warn("⚠️ Blueprint não encontrado para unidade em campo:", unidadeCampo);
    return null;
  }

  // Clona o modelo sem o campo 'armas'
  const { armas: _descartarArmas, ...modeloLimpo } = modelo;

  // Monta armas embarcadas com municaoAtual e municao máxima do modelo
  let armasCompletas = [];
  if (modelo.carrega_armas && modelo.armas && modelo.armas.length > 0) {
    armasCompletas = (unidadeCampo.armasEmbarcadas || []).map((a) => {
      const armaModelo = Array.isArray(armasDisponiveis)
        ? armasDisponiveis.find(w => w.id === a.idArma)
        : null;

      const armaBlueprint = modelo.armas?.find(w => w.idArma === a.idArma || w.id === a.idArma);

      return {
        ...armaModelo,
        ...a,
        municao: armaBlueprint?.municao ?? a.municao
      };
    });
  }

  // Mescla suprimentos com valores atual e máximo
  let suprimentosDisponiveisCombinado = undefined;
  if (modelo.supridor && modelo.suprimentosDisponiveis) {
    const estoqueAtual = unidadeCampo.suprimentosDisponiveis ?? {};
    const estoqueMaximo = modelo.suprimentosDisponiveis ?? {};

    suprimentosDisponiveisCombinado = {
      caixas: estoqueAtual.caixas ?? 0,
      caixasMaximo: estoqueMaximo.caixas ?? 0,
      galoes: estoqueAtual.galoes ?? 0,
      galoesMaximo: estoqueMaximo.galoes ?? 0,
      pecas: estoqueAtual.pecas ?? 0,
      pecasMaximo: estoqueMaximo.pecas ?? 0,
    };
  }

// Retorno final com tudo mesclado corretamente
return {
  ...modeloLimpo,
  ...unidadeCampo,
  armasEmbarcadas: armasCompletas,
  ...(suprimentosDisponiveisCombinado && { suprimentosDisponiveis: suprimentosDisponiveisCombinado }),
  idUnidade: unidadeCampo.idUnidade
};

}



export function criarUnidadeInstancia(modelo, cor, posicao, novoId) {
  const unidade = {
    id: novoId,
    idUnidade: modelo.id,
    nome: modelo.nome,
    movimento: modelo.movimento,
    cor: cor,
    inverter: false,
    visivel: true,
    visivelPara: modelo?.stealth ? cor : "todos",
    jaAgiu: true,
    posicao: { ...posicao },
    combustivelAtual: modelo.combustivel,
    tropasAtual: modelo.tropas,
  };

  // Se carrega armas, adiciona o estado de munição atual
  if (modelo.carrega_armas && modelo.armas && modelo.armas.length > 0) {
    unidade.armasEmbarcadas = modelo.armas.map(arma => ({
      idArma: arma.idArma,
      nome: arma.nome,
      municaoAtual: arma.municao
    }));
  }
  
  // Se é transportador, cria array vazio para unidades embarcadas
  if (modelo.transportador) {
    unidade.unidadesTransportadas = [];
  }

  // Se é supridor, inicializa suprimentos disponíveis
  if (modelo.supridor && modelo.suprimentosDisponiveis) {
    unidade.suprimentosDisponiveis = {
      galoes: modelo.suprimentosDisponiveis.galoes || 0,
      caixas: modelo.suprimentosDisponiveis.caixas || 0,
      pecas: modelo.suprimentosDisponiveis.pecas || 0
    };
  }

  return unidade;
}

export function centralizarCamera(linha, coluna, zoom = 1) {
  const tileSize = 52;
  const tileHeight = 45;

  const offsetX = coluna * tileSize + (linha % 2 === 0 ? 0 : tileSize / 2);
  const offsetY = linha * tileHeight;

  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;

  const scrollToX = (offsetX * zoom) - centerX + (tileSize * zoom) / 2;
  const scrollToY = (offsetY * zoom) - centerY + (tileHeight * zoom) / 2;

  window.scrollTo({
    left: scrollToX,
    top: scrollToY,
    behavior: 'smooth',
  });
}

export function obterConstrucaoCompleta(
  id,
  construcoesBlueprint,
  mapaConstrucoes,
  construcoesEmCampo
) {
  const listaCampo = Array.isArray(construcoesEmCampo) ? construcoesEmCampo : [];
  const listaMapa = Array.isArray(mapaConstrucoes) ? mapaConstrucoes : [];

  // 1) Achar construção em campo
  let campo =
    listaCampo.find(c => c.id === id) ||
    listaCampo.find(c => c.idConstrucaoMapa === id);

  // 2) Achar registro correspondente no mapa (se existir)
  let mapa = null;

  // 2.1: pelo idConstrucaoMapa
  if (campo && campo.idConstrucaoMapa != null && listaMapa.length > 0) {
    mapa = listaMapa.find(m => m.id === campo.idConstrucaoMapa);
  }

  // 2.2: fallback – pelo próprio id ou pela posição
  if (!mapa && listaMapa.length > 0) {
    mapa =
      listaMapa.find(m => m.id === id) ||
      (campo &&
        listaMapa.find(
          m =>
            m.posicao?.linha === campo.posicao?.linha &&
            m.posicao?.coluna === campo.posicao?.coluna
        ));
  }

  // 2.3: se não existe listaMapa (mapa.construcoes vazio), assume que o campo já é o "mapa"
  if (!mapa && listaMapa.length === 0 && campo) {
    mapa = campo;
  }

  // Se não achou nada em lugar nenhum, desiste
  if (!campo && !mapa) {
    console.warn("⚠️ Construção não encontrada em campo nem no mapa. id:", id);
    return null;
  }

  // 3) Descobrir qual é o blueprint
  const idModelo =
    campo?.idConstrucao ??
    mapa?.idConstrucao ??
    campo?.idModelo ??
    mapa?.idModelo;

  const modelo = construcoesBlueprint?.find(b => b.id === idModelo);

  if (!modelo && idModelo != null) {
    console.warn(
      "⚠️ Blueprint não encontrado para construção. idModelo:",
      idModelo,
      "campo:",
      campo,
      "mapa:",
      mapa
    );
  }

  // 4) Suprimentos mesclados (se for supridor)
  let suprimentosCompletos = undefined;
  if (modelo?.supridor) {
    const atual = campo?.estoqueAtual || {};
    const maxMapa = mapa?.estoque || {};
    const maxModelo = modelo?.suprimentosDisponiveis || {};

    suprimentosCompletos = {
      galoes: atual.galoes ?? maxMapa.galoes ?? maxModelo.galoes ?? 0,
      galoesMaximo: maxMapa.galoes ?? maxModelo.galoes ?? 0,

      caixas: atual.caixas ?? maxMapa.caixas ?? maxModelo.caixas ?? 0,
      caixasMaximo: maxMapa.caixas ?? maxModelo.caixas ?? 0,

      pecas: atual.pecas ?? maxMapa.pecas ?? maxModelo.pecas ?? 0,
      pecasMaximo: maxMapa.pecas ?? maxModelo.pecas ?? 0
    };
  }

  // 5) Retorno com precedência: modelo < mapa < campo
  return {
    ...(modelo || {}),
    ...(mapa || {}),
    ...(campo || {}),
    ...(suprimentosCompletos && { suprimentosDisponiveis: suprimentosCompletos }),
    idConstrucaoMapa: campo?.idConstrucaoMapa ?? mapa?.id ?? campo?.id,
    capturaAtual:
      campo?.capturaAtual ??
      mapa?.capturaAtual ??
      mapa?.captura ??
      modelo?.captura ??
      0
  };
}
