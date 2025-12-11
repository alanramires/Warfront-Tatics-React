import { podeEntrarNoTerreno } from './validacoesTerreno';
import { unidadeNoHex, obterInfoDoHex, obterUnidadeCompleta } from './funcoes';


// COMPONENTE CALCULAR HEXES E ALCANCE
export function calcularHexesComCustoOtimizado(
    inicio,
    movimentoMax,
    mapa, 
    mapaCompleto,
    construcoes,
    construcoesEmCampo,
    terrenos,
    unidade,  // a unidade aqui nem sempre vem completa... 
    unidadesEmCampo,
    unidadesBluePrint,
    armas
    ) {
      const unidadeCompleta = obterUnidadeCompleta(unidade.id, unidadesBluePrint, unidadesEmCampo, armas);
     // console.log("Unidade a calcular os hexes: ", unidadeCompleta);
    const caminhos = new Map();
    const custoMinimo = new Map();
    const fila = [{
      ...inicio,
      custo: 0,
      custoOtimizado: 0,
      caminho: [inicio],
      forcaEntrada: true // Não paga pelo primeiro hex
    }];
    // Zigue Zague 
    const movimentosHexPar = [ [0, 1], [0, -1], [-1, 0], [1, 0], [-1, 1], [1, 1] ];
    const movimentosHexImpar = [ [0, 1], [0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1] ];
     // Barriga aberta
  //  const movimentosHexPar = [ [-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1] ];
 //   const movimentosHexImpar = [ [-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0] ];
  
    // Mapeia todas as possibilidades de caminhos disponiveis
while (fila.length > 0) 
  {    
      const atual = fila.shift();
      //console.log("➡️ Verificando hex:", atual);
      const chave = `${atual.linha},${atual.coluna}`;

      // Tem construção no Hex? 
          const infoHex = obterInfoDoHex(
            mapaCompleto,
            construcoes,
            construcoesEmCampo,
            terrenos,
            atual.linha,
            atual.coluna
          );
      
          if (infoHex?.tipo === 'construcao') {
            console.log("Tem construção aqui, e são permitidos: ", infoHex.permitido);
          }
  
      const terrenoNome = mapa[atual.linha]?.[atual.coluna];
      const terreno = terrenos.find(t => t.tipo === terrenoNome);
     // console.log("➡️ Pode entrar? ", podeEntrarNoTerreno(unidade, unidadesBluePrint,infoHex));
      if (!terreno || !podeEntrarNoTerreno(unidade, unidadesBluePrint, infoHex)) continue;
      // podeEntrarNoTerreno(unidade, unidades, mapaCompleto, construcoes, construcoesEmCampo, terrenos, linha, coluna) 
  
      // Obtem modelo    
      if (!unidadeCompleta) {
        console.warn("❌ Modelo da unidade não encontrado:", unidade);
        return { caminhos: new Map(), custos: new Map() };
      }

      // Calcular custo base do terreno
      const movimento = unidadeCompleta.movimento ?? unidade.movimento;
      const tipoUnidade = unidadeCompleta.tipo?.toLowerCase();
      const nomeTerreno = terreno.tipo?.toLowerCase();
      
      // Começa com o valor padrão
      let movimentoBruto = terreno.movimento || 0;
      let custoTerreno = 1 + movimentoBruto;

      // FORÇA AÉREA
      if (tipoUnidade === "aeronáutica") {
        movimentoBruto = 1;
        custoTerreno = 1;
      }    
      
          // Lógica especial para montanha (somente para terrestres)
          else if (nomeTerreno === "montanha") {
            if (movimento <= 3) {
              // Unidades leves como soldados e bazuqueiros
              movimentoBruto = 2;
              custoTerreno = (atual.custo || 0) + movimentoBruto;
            } else if (movimento > 3) {
              if ((atual.custo || 0) === 0) {
                // Pode entrar na montanha apenas se for o 1º passo — consome tudo
                movimentoBruto = movimento;
                custoTerreno = (atual.custo || 0) + movimentoBruto;
              } else {
                continue; // Tentou entrar depois do primeiro passo → bloqueado
              }
            } else {
              continue; // Nenhuma regra cobriu → bloqueado
            }

            // Validação final de custo
            if (custoTerreno > movimentoMax) continue;

            // Armazenamento do caminho será feito no fluxo principal depois
            // portanto não faz caminhos.set nem fila.push aqui
          }

                
  
          // Não cobra o custo do primeiro hex (posição atual)
          if (atual.forcaEntrada) {
            custoTerreno = 0;
          }
      
          const novoCustoTotal = atual.custo + custoTerreno;
          const novoCustoOtimizado = (atual.custoOtimizado || 0) + (atual.forcaEntrada ? 0 : movimentoBruto);
      
          if (novoCustoTotal > movimentoMax) continue;
      
          // Verificar se deve sobrescrever o caminho existente
          if (custoMinimo.has(chave)) {
            const custoAtual = custoMinimo.get(chave);
      
            if (novoCustoTotal > custoAtual) continue;
      
            const caminhoExistente = caminhos.get(chave);
            const custoOtimizadoExistente = caminhoExistente?.custoOtimizado ?? Infinity;
            const custoExistente = custoMinimo.get(chave) ?? Infinity;
      
            // Qualidade do Caminho em relação ao custo de pontos de movimentos do terreno - JSON
            const deveIgnorar =
            novoCustoTotal > custoExistente ||
            (novoCustoTotal === custoExistente && novoCustoOtimizado >= custoOtimizadoExistente);
          
          if (deveIgnorar) continue;
          }

          // Bloqueia propagação se atingiu o movimento máximo
          if (novoCustoOtimizado > movimentoMax) {
            continue;
          }
      
          custoMinimo.set(chave, novoCustoTotal);
      
          if (novoCustoTotal <= movimentoMax && novoCustoOtimizado <= movimentoMax) {
            custoMinimo.set(chave, novoCustoTotal);
          
            caminhos.set(chave, {
              custoOtimizado: novoCustoOtimizado,
              casas: atual.caminho
            });
          }
      
          const movimentosHex = atual.linha % 2 === 1 ? movimentosHexPar : movimentosHexImpar;

    
          for (const [di, dj] of movimentosHex) {
            const ni = atual.linha + di;
            const nj = atual.coluna + dj;
            const dentroDoMapa = ni >= 0 && nj >= 0 && ni < mapa.length && nj < mapa[0].length;
      
         

            if (dentroDoMapa) {

               // 🔥 Nova proteção: verifica unidades no hex
            //  console.log("Calcular hex chamando verificar unidadeNoHex");
      

              const unidadeHex = unidadeNoHex(ni, nj, unidadesEmCampo, {
                incluirModelo: true,
                unidadesBlueprint: unidadesBluePrint
              });
              
          //   console.log("unidadeNoHex: ",unidadeHex);

              if (unidadeHex) {
                const mesmaCor = unidadeHex.cor === unidade.cor;
                const tipoAtual = unidadeCompleta.tipo?.toLowerCase();
                const tipoHex = unidadeHex.tipo?.toLowerCase();

                if (!mesmaCor) {
                  if (tipoAtual === "aeronáutica") {
                    if (tipoHex === "aeronáutica") {
                      continue; // 🚫 aeronáutica não pode passar por cima de aeronáutica inimiga
                    }
                    // Se não for aeronáutica, aeronáutica pode passar normal (exército/marinha)
                  } else if (tipoHex === "aeronáutica") {
                    // terrestre/marinha pode passar por baixo de aeronáutica
                  } else {
                    continue; // 🚫 terrestre/marinha bloqueado por terrestre/marinha inimigo
                  }
                }
                
                
                // Se mesma cor, deixa passar normal
              }
            
              // 🔥 Só agora, se passou em tudo, adiciona na fila

              fila.push({
                linha: ni,
                coluna: nj,
                custo: novoCustoTotal,
                custoOtimizado: novoCustoOtimizado,
                caminho: [...atual.caminho, { linha: ni, coluna: nj }],
                forcaEntrada: false,
              });
            }
          }
   } 
  
    // Só devolve as casas (lista de posições)
    const caminhosSimplificados = new Map();
    for (const [key, val] of caminhos.entries()) {
      caminhosSimplificados.set(key, val.casas);
    }
  
    return  { caminhos: caminhosSimplificados, custos: custoMinimo };
  }