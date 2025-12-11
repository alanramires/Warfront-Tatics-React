import { obterTerreno } from './obterTerreno';
import { calcularDistanciaHexagonal, obterInfoDoHex } from './funcoes';

export function escolherArma({
  atacante,       // unidade em campo
  armas,          // armas.json (só para fallback)
  defensor,       // unidade em campo
  checarMunicao
}) {
  const tipoOponente = defensor.tipo;
  const categoriaOponente = defensor.categoria;
  const dominioAlvo = Array.isArray(defensor.dominio)
  ? defensor.dominio[0]
  : defensor.dominio ?? defensor.dominios?.[0] ?? "superfície";

  const distancia = calcularDistanciaHexagonal(atacante.posicao, defensor.posicao);

  //console.log("Atacante: ", atacante);
  //console.log("Defensor: ", defensor, " dominio alvo: ",dominioAlvo);

  const armasValidas = [];

  for (const arma of atacante.armasEmbarcadas ?? []) {
    
    const dominioOk = arma.dominio?.includes(dominioAlvo);
    //console.log("arma da vez: ", arma, " dominio da arma : ", arma.dominio, " está ok? ", dominioOk);

    const podeAtacarTipo = arma.alvos?.some(alvo =>
      (alvo.tipo && tipoOponente && alvo.tipo.toLowerCase() === tipoOponente.toLowerCase()) ||
      (alvo.categoria && categoriaOponente && alvo.categoria.toLowerCase() === categoriaOponente.toLowerCase())
    );

    //console.log("pode atacar? ", podeAtacarTipo);

    const municaoOk = checarMunicao ? arma.municaoAtual > 0 : true;

    const min = arma.alcanceMin ?? 1;
    const max = arma.alcanceMax ?? 1;
    const alcanceOk = distancia >= min && distancia <= max;

    if (dominioOk && podeAtacarTipo && municaoOk && alcanceOk) {
      armasValidas.push(arma);
    }
  }

  // 🪖 Fallback para arma "Nenhuma"
  if (armasValidas.length === 0) {
    const armaNenhuma = armas?.find(a => a.id === 0);
    if (armaNenhuma) {
      return {
        ...armaNenhuma,
        municaoAtual: 0
      };
    }
  }

  return armasValidas[0]; // pode ser undefined se nenhuma servir
}





export function descreverSetup(setupModificador, setupJson) {
  const setup = setupJson.find(s => s.modificador === setupModificador);
  return setup ? `${setup.icone} (${setup.efeito})` : setupModificador;
}


// Função utilitária para buscar objeto completo pelo nome do modificador
function obterSetupPorNome(nome, listaSetups) {
  return listaSetups.find(s => s.modificador === nome) || {
    modificador: nome,
    tipo: "Desconhecido",
    bonus: 0,
    icone: "❓"
  };
}

export function deduzirSetup(operador, arma, alvo, listaSetups) {
  if (!arma || !arma.setupPadrao) {
    console.warn("❌ Arma incompleta em deduzirSetup:", arma);
    return {
      fa_setup: obterSetupPorNome("Ataque", listaSetups),
      fd_setup: obterSetupPorNome("Defesa", listaSetups)
    };
  }

  let fa_nome = arma.setupPadrao?.setupDeAtaqueParaOperador || "Ataque";
  let fd_nome = arma.setupPadrao?.setupDefensivoParaAlvo || "Defesa";

  // 🔍 1. Setup ofensivo baseado no operador e no alvo
  if (arma.setupOperador) {
    for (const s of arma.setupOperador) {
      if (!matchCriterios(s.operador, operador)) continue;

      const alvosOrdenados = ordenarFiltros(s.alvo);
      for (const alvoCond of alvosOrdenados) {
        if (matchCriterios(alvoCond, alvo) && alvoCond.setupDeAtaqueParaOperador) {
          fa_nome = alvoCond.setupDeAtaqueParaOperador;
          break;
        }
      }
    }
  }

  // 🎯 2. Setup defensivo baseado no operador e no alvo
  if (arma.setupOperador) {
    for (const s of arma.setupOperador) {
      if (!matchCriterios(s.operador, operador)) continue;

      const alvosOrdenados = ordenarFiltros(s.alvo);
      for (const alvoCond of alvosOrdenados) {
        if (matchCriterios(alvoCond, alvo) && alvoCond.setupDefensivoParaAlvo) {
          fd_nome = alvoCond.setupDefensivoParaAlvo;
          break;
        }
      }
    }
  }

  return {
    fa_setup: obterSetupPorNome(fa_nome, listaSetups),
    fd_setup: obterSetupPorNome(fd_nome, listaSetups)
  };
}


// --------------------------------------------------------------------------------
//            BUSCADOR GRANULAR (QUEM TEM MAIS PROPRIEDADES APARECE PRIMEIRO)
//---------------------------------------------------------------------------------

// 1. Pontuação manual para priorizar ordem desejada
function pontuarFiltro(filtro) {
  const temCategoria = filtro.hasOwnProperty('categoria');
  const temBlindagem = filtro.hasOwnProperty('blindagem');
  const temFuncao = filtro.hasOwnProperty('função');

  if (temCategoria && temBlindagem && temFuncao) return 4;
  if (temCategoria && temBlindagem) return 3;
  if (temCategoria && temFuncao) return 2;
  if (temCategoria) return 1;
  return 0;
}

// 2. Ordena filtros usando pontuação
function ordenarFiltros(filtros) {
  return filtros.sort((a, b) => pontuarFiltro(b) - pontuarFiltro(a));
}


// 2. Função match adaptada (aceita subset)
function matchCriterios(filtro, unidade) {
  for (const chave in filtro) {
    if (chave === "setupDeAtaqueParaOperador" || chave === "setupDefensivoParaAlvo") continue;
    if (!(chave in unidade) || filtro[chave] !== unidade[chave]) {
      return false;
    }
  }
  return true; // Unidade tem TODAS as props do filtro (pode ter mais)
}

// 3. Busca hierárquica
function matchAlvo(filtros, unidade) {
  if (!filtros) return null;
  
  const filtrosOrdenados = ordenarFiltros(filtros);
  
  for (const filtro of filtrosOrdenados) {
    if (matchCriterios(filtro, unidade)) {
      return filtro;
    }
  }
  
  return null; // Nenhum match após todas as camadas
}

function calcularFdTerrenoOuConstrucao(posicao, terrenos, construcoesEmCampo, mapa, log=[]) {
  const terrenoNome = mapa?.[posicao.linha]?.[posicao.coluna];
  const terreno = terrenos.find(t => t.tipo === terrenoNome);
  const fdTerreno = terreno?.categoria?.fd_bonus ?? 0;

  const construcao = construcoesEmCampo.find(c =>
    c.posicao.linha === posicao.linha && c.posicao.coluna === posicao.coluna
  );
  const fdConstrucao = construcao?.fd_bonus ?? 0;

    if (fdConstrucao > fdTerreno) {
    log.push(`🏗 Construção forneceu mais defesa: ${fdConstrucao} (vs ${fdTerreno} do terreno)`);
  } else {
    log.push(`🌄 Terreno forneceu mais defesa: ${fdTerreno} (vs ${fdConstrucao} da construção)`);
  }

  return Math.max(fdTerreno, fdConstrucao);
}

// setupData deve ser o array JSON completo vindo do setup.json



// ---------------------------------------------------------------------------------------------------------
//                                    RESOLVER COMBATE
// ---------------------------------------------------------------------------------------------------------

export function resolverCombate({
  atacante,
  defensor,
  alvoSelecionado,
  terrenos,
  terrenosPrecisao,
  mapa,
  mapaCompleto,
  construcoes,
  construcoesEmCampo,
  setup
}) {
  const log = [];

  log.push("Dados do Atacante e Defensor:",{
    atacante,
    defensor
  });

  /*  console.log("Dados do Atacante e Defensor:",{
    atacante,
    defensor
  });*/

  // === ETAPA 1: Arma usada no Ataque e na Defesa
  const armaUsadaAtk = alvoSelecionado.setupAtacante.arma;
  const armaUsadaDef = alvoSelecionado.setupDefensor.arma;

  /* console.log("Arma usada no Ataque: ",armaUsadaAtk );
  console.log("Arma usada na Defesa: ",armaUsadaDef );
  console.log("Posicão do Atacante: ",atacante.posicao );
  console.log("Posição do Defensor: ",defensor.posicao ); */

  // Defesa da Unidade
  const FD_A = atacante?.fd_base ?? 8;
  const FD_D = defensor?.fd_base ?? 8;

  // Obtem terreno onde está o atacante e defensor
  const terrenoAtk = obterTerreno(atacante.posicao, mapa, terrenos);
  const terrenoDef = obterTerreno(defensor.posicao, mapa, terrenos);
 // console.log("Atacante está em: ",terrenoAtk );
 // console.log("Defensor está em: ",terrenoDef );

  // ===  Adiciona no Log ===  
  log.push("Setup Oficial: ", setup);
  log.push("Arma usada no Ataque: ",armaUsadaAtk );
  log.push("Arma usada na Defesa: ",armaUsadaDef );
  log.push("Atacante está em: ",terrenoAtk );
  log.push("Defensor está em: ",terrenoDef );
 
// ===== ETAPA 2 RETORNA OS FA DAS ARMAS ESCOLHIDAS
const faBaseAtk = armaUsadaAtk.fa_base;
const faBaseDef = armaUsadaDef.fa_base;

const setupAtk = { 
  fa_setup: alvoSelecionado.setupAtacante.fa_setup,
  fd_setup: alvoSelecionado.setupAtacante.fd_setup, 
};

const setupDef = { 
  fa_setup: alvoSelecionado.setupDefensor.fa_setup,
  fd_setup: alvoSelecionado.setupDefensor.fd_setup,   // def dele → para FD defensor
};

/*  console.log("Atacante SETUP: ",setupAtk );
  console.log("Defensor SETUP: ",setupDef );
  console.log("🎯 FA Atacante", faBaseAtk); 
  console.log("🎯 FD Atacante:", FD_A); 
  console.log("🎯 FA Defensor", faBaseDef); 
  console.log("🎯 FA Defensor:", FD_D); */
  

// ===  Adiciona no Log ===  
log.push("⚙️ Setup Atacante:", setupAtk);
log.push("⚙️ Setup Defensor:", setupDef);
log.push("🎯 FA Atacante", faBaseAtk); 
log.push("🎯 FD Atacante:", FD_A); 
log.push("🎯 FA Defensor", faBaseDef); 
log.push("🎯 FA Defensor:", FD_D); 
  
  // === ETAPA 3: Modificadores do setup ===
// Correto: atacante modifica FA com seu próprio fa_setup
const modAtk_A = setupAtk.fa_setup ?? { tipo: 'bonus', bonus: 0, tipo_calculo: 'bonus' };
const modDef_A = setupAtk.fd_setup ?? { tipo: 'bonus', bonus: 0, tipo_calculo: 'bonus' };
const modAtk_D = setupDef.fa_setup ?? { tipo: 'bonus', bonus: 0, tipo_calculo: 'bonus' };
const modDef_D = setupDef.fd_setup ?? { tipo: 'bonus', bonus: 0, tipo_calculo: 'bonus' };

/* console.log("🔧 Modificadores de setup:", {
  modAtk_A,
  modDef_A,
  modAtk_D,
  modDef_D,
}); */

log.push("🔧 Modificadores de setup:", {
  modAtk_A,
  modDef_A,
  modAtk_D,
  modDef_D,
});

  
// === ETAPA 4: FA Ajustadas ===
// Força de Ataque
let fa_Ajustada_A = modAtk_A.tipo_calculo === 'bonus' ? faBaseAtk + modAtk_A.bonus : faBaseAtk * modAtk_A.bonus;
let fa_Ajustada_D = modAtk_D.tipo_calculo === 'bonus' ? faBaseDef + modAtk_D.bonus : faBaseDef * modAtk_D.bonus;

fa_Ajustada_A = Math.max(0, fa_Ajustada_A);
fa_Ajustada_D = Math.max(0, fa_Ajustada_D);

// Força de Defesa
let fd_Ajustada_A = modDef_A.tipo_calculo === 'bonus' ? FD_A + modDef_A.bonus : FD_A * modDef_A.bonus;
let fd_Ajustada_D = modDef_D.tipo_calculo === 'bonus' ? FD_D + modDef_D.bonus : FD_D * modDef_D.bonus;

fd_Ajustada_A = Math.max(6, fd_Ajustada_A);
fd_Ajustada_D = Math.max(6, fd_Ajustada_D);

log.push("🎯 FA Ajustada:", {
  fa_Ajustada_A,
  fa_Ajustada_D
});

log.push("🛡 FD Ajustada:", {
  fd_Ajustada_A,
  fd_Ajustada_D
});

  // === ETAPA 5: FD Terreno ou Cnstrução (o que for maior) ===
  //console.log("Mapa completo> ", mapaCompleto);
  const posicaoAtacante=obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, atacante.posicao.linha, atacante.posicao.coluna);
  const posicaoDefensor=obterInfoDoHex(mapaCompleto, construcoes, construcoesEmCampo, terrenos, defensor.posicao.linha, defensor.posicao.coluna);

  log.push("🛡 Posição dos Atacantes e Defensores:", {
  posicaoAtacante,
  posicaoDefensor
});

const fd_Terreno_A = calcularFdTerrenoOuConstrucao(atacante.posicao, terrenos, construcoesEmCampo, mapa, log);
const fd_Terreno_D = calcularFdTerrenoOuConstrucao(defensor.posicao, terrenos, construcoesEmCampo, mapa, log);

  fd_Ajustada_A += fd_Terreno_A;
  fd_Ajustada_D += fd_Terreno_D;

  log.push("🛡 FD Ajustada + Terreno:", {
     terrenoAtk,
     terrenoDef,
    fd_Ajustada_A,
    fd_Ajustada_D
  });
  

  // === ETAPA 6: Precisão ===  
// 1. Captura a categoria do terreno de cada lado
const categoriaAtk = terrenoAtk?.categoria?.nome ?? 'Padrão';
const categoriaDef = terrenoDef?.categoria?.nome ?? 'Padrão';

// 2. Monta a chave de precisão
const precisaoKey = `${categoriaAtk}|${categoriaDef}`;

// 3. Busca a entrada correspondente no JSON de precisão
const entradaPrecisao = terrenosPrecisao[precisaoKey];

// 4. Define os modificadores de precisão
const textoPrecisao_A = entradaPrecisao?.Atacante_Precisao ?? 'Normal';
const textoPrecisao_D = entradaPrecisao?.Defensor_Precisao ?? 'Normal';

const modPrecisao_A = setup?.find(s => s.tipo === 'Precisão' && s.modificador === textoPrecisao_A)
  ?? { tipo: 'Precisão', modificador: 'Normal', efeito: 'N', tipo_calculo: 'arredondamento normal', icone: '🔁' };

const modPrecisao_D = setup?.find(s => s.tipo === 'Precisão' && s.modificador === textoPrecisao_D)
  ?? { tipo: 'Precisão', modificador: 'Normal', efeito: 'N', tipo_calculo: 'arredondamento normal', icone: '🔁' };



  log.push("🛡 Mods de Precisão:", {
    precisaoKey,
    categoriaAtk,
    categoriaDef,
    textoPrecisao_A,
    textoPrecisao_D,
    modPrecisao_A,
    modPrecisao_D,
 });
  
  // === ETAPA 7: Cálculo final ===
  const qtdA = atacante.tropasAtual ?? 10;
  const qtdD = defensor.tropasAtual ?? 10;
  const faFinal_A = fa_Ajustada_A * qtdA;
  const faFinal_D = fa_Ajustada_D * qtdD;
  const raw_A = faFinal_A / fd_Ajustada_D;
  const raw_D = faFinal_D / fd_Ajustada_A;

  log.push("🎯 Calculos Antes de Arredondar:", {
    qtdA,
    qtdD,
    faFinal_A,
    faFinal_D,
    raw_A,
    raw_D
 });

const arredondar = (valor, modPrecisao) => {
  if (modPrecisao.tipo_calculo === 'arredondamento para cima') return Math.ceil(valor);
  if (modPrecisao.tipo_calculo === 'arredondamento para baixo') return Math.floor(valor);
  return Math.round(valor); // arredondamento normal
};


  // === ETAPA 8: Oponentes Destruidos e Sobreviventes  ===  
  const mortos_D = arredondar(raw_A, modPrecisao_A);
  const mortos_A = arredondar(raw_D, modPrecisao_D);

  const sobreviventes_A = Math.max(0, qtdA - mortos_A);
  const sobreviventes_D = Math.max(0, qtdD - mortos_D);

  log.push("✅ Setup Completo:", {
  setupAtk,
  setupDef
});


  log.push("⚔️ Resultado do combate:", {
    tropasAnteriorAtacante: qtdA,
    tropasAnteriorDefensor: qtdD,
    tropasPerdidasDefensor: mortos_D,
    tropasPerdidasAtacante: mortos_A,
    tropasAtual_A: sobreviventes_A,
    tropasAtual_D: sobreviventes_D,
    atacante: atacante,
    defensor: defensor,
    alvoSelecionado,
    armaUsadaNoAtaque: armaUsadaAtk,
    armaUsadaNaDefesa: armaUsadaDef,
    atacanteGastaMunição: faBaseAtk > 0,
    defensorGastaMunição: faBaseDef > 0,
    setupAtk,
    setupDef, 
    modPrecisao_A,
    modPrecisao_D
  });
 
  return {
  tropasAnteriorAtacante: qtdA,
  tropasAnteriorDefensor: qtdD,
  tropasPerdidasDefensor: mortos_D,
  tropasPerdidasAtacante: mortos_A,
  tropasAtual_A: sobreviventes_A,
  tropasAtual_D: sobreviventes_D,
  log,
  atacante: atacante,
  posicaoAtacante: posicaoAtacante,
  posicaoDefensor: posicaoDefensor,
  defesaTerrenoOuConstrucaoAtacante: fd_Terreno_A,
  defesaTerrenoOuConstrucaoDefensor: fd_Terreno_D,
  defensor: defensor,
  alvoSelecionado,
  armaUsadaNoAtaque: armaUsadaAtk,
  armaUsadaNaDefesa: armaUsadaDef,
  atacanteGastaMunição: faBaseAtk > 0,
  defensorGastaMunição: faBaseDef > 0,
  setupAtk,
  setupDef,
  modPrecisao_A,
  modPrecisao_D
};

}

