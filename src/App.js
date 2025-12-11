// src/App.js
import React, { useEffect, useState, useMemo } from 'react';
import HexTile from './componentes/HexTile';
import Construcao from './componentes/Construcao';
import Unidade from './componentes/Unidade';
import PainelTerreno from './paineis/PainelTerreno';
import PainelConstrucao from './paineis/PainelConstrucao';
import PainelUnidade from './paineis/PainelUnidade';
import PainelAcoesMovimento from './paineis/PainelAcoesMovimento';
import PainelControle from './paineis/PainelControle';
import PainelDeAtaque from './paineis/PainelDeAtaque';
import PainelMiniMapa from './paineis/PainelMiniMapa';
import PainelDirigir from './paineis/PainelDirigir';
import PainelFimDoTurno from './paineis/PainelFimDoTurno';
import PainelInicioDoTurno from './paineis/PainelInicioDoTurno';
import PainelDeEmbarque from './paineis/painelDeEmbarque.js'
import PainelDeDesembarque from './paineis/PainelDeDesembarque.js';
import PainelDeCaptura from './paineis/PainelDeCaptura.js';
import PainelDeReabastecimento from './paineis/PainelDeReabastecimento.js';
import PainelDeFusao from './paineis/painelDeFusao.js';
import PainelResultadoDoCombate from './paineis/PainelResultadoDoCombate.js';
import SetaDeAtaque from './utils/setaDeAtaque';
import SetaDeFusao from './utils/setaDeFusao.js';
import { centralizarCamera } from './utils/funcoes.js';
import { aplicarRenda, calcularRendaPorTurno, consumoDeCombustivel, obterUnidadeCompleta } from './utils/funcoes';
import { calcularAreaDeAmeaca  } from './utils/ameacas';
import { calcularHexesComCustoOtimizado  } from './utils/calcularHexesComCustoReal';
import { obterInfoDoHex } from './utils/funcoes';
import { calcularInverterComBaseEmUltimoPasso } from './utils/hexMovimentacao'; 
import { escanearOponentesParaCombate } from './utils/escaneamento.js';
import { resolverCombate } from './utils/resolverCombate';
import { getUnidadesTransportadasRecursivamente, getCentroDoHex, inverterPara } from './utils/funcoes';
import { escanearTransportadoresProximos } from './utils/transportadores.js';
import { listarLocaisDeDesembarqueValidos } from './utils/transportadores.js';
import { listarSupriveisProximos } from './utils/supridores.js';
import { listarCandidatosAFusaoProximos } from './utils/fusao.js';
import { unidadeNoHex, extrairEstadoVolatil } from './utils/funcoes.js';
import { propagarPosicaoParaEmbarcados } from './utils/transportadores.js';
import { custoCombustivelEmVoo, sequenciaDeQueda } from './utils/custoCombustivelEmVoo.js';
import { corHexRGBA } from './utils/funcoes';
import { criarUnidadeInstancia, obterConstrucaoCompleta } from './utils/funcoes';
import  tocarSom  from './utils/som.js';
import MiniPlayer from './componentes/MiniPlayer';
import './styles/tiro.css';
import './App.css';


function App() {
  // CONSTANTES DE CARREGAMENTO DE JOGO
  const [mapa, setMapa] = useState([]); // 🎨 Somente a matriz de terrenos (tiles) do mapa, usada para renderização e lógica de movimento
  const [nomeMapa, setNomeMapa] = useState(null); // 📛 Nome do arquivo do mapa (ex: "mapa_10x10.json")
  const [mapaCompleto, setMapaCompleto] = useState(null); // 📦 Objeto completo do mapa (contém tiles + construções iniciais)
  const [construcoes, setConstrucoes] = useState([]); // 🏗️ Blueprint fixo de construções (JSON de configuração)
  const [construcoesEmCampo, setConstrucoesEmCampo] = useState([]); // 🧱 Construções vivas no tabuleiro (posição, dono, captura)
  const [unidades, setUnidades] = useState([]); // 🪖 Blueprint fixo de unidades (JSON de configuração)
  const [unidadesEmCampo, setUnidadesEmCampo] = useState([]); // 🚧 Unidades vivas no campo (posições, estado, combustível)
  const [armas, setArmas] = useState([]); // 🔫 Tabela fixa de armas
  const [setupCombate, setSetupCombate] = useState([]); // 🧮 Configuração de combate unitário (FA/FD)
  const [matrizDeLutas, setMatrizDeLutas] = useState([]); // ⚔️ Matriz geral indexada por chave
  const [terrenos, setTerrenos] = useState([]); //🌍 Lista de terrenos com propriedades fixas (ex: custo, fd_bonus)
  const [terrenosPrecisao, setTerrenosPrecisao] = useState([]); // 🎯 Modificadores de precisão por terreno
  const [jogadores, setJogadores] = useState([]); // 💰 Jogadores e seus recursos
  const [jogadorDaVez, setJogadorDaVez] = useState("verde"); // 🎲 Cor do jogador atual
  const [jsonsLidos, setJsonsLidos] = useState(false);  // ✅ Controle de leitura dos JSONs fixos

  // SELEÇÃO DE HEX (COORDENADAS)
  const [estadoDeSelecao, setEstadoDeSelecao] = useState('neutro');
  const [coordenadaSelecionada, setCoordenadaSelecionada] = useState(null);

    // UNIDADES, TERRENOS E CONSTRUÇÕES
  const [unidadeSelecionadaId, setUnidadeSelecionadaId] = useState(null); // apenas o id, pra ir rapido nas funções
  const [unidadeConsultadaId, setUnidadeConsultadaId] = useState(null);   // para consulta livre
  const [terrenoSelecionado, setTerrenoSelecionado] = useState(null);
  const [construcaoSelecionada, setConstrucaoSelecionada] = useState(null);
  const [construcaoConsultada, setConstrucaoConsultada] = useState(null);

  // UNIDADES TEMPORÁRIAS
  const [unidadeTemporaria, setUnidadeTemporaria] = useState(null); // é uma unidade, não um vetor ou mapa
  const [destinoTemporario, setDestinoTemporario] = useState(null);
  const [posicaoTemporaria, setPosicaoTemporaria] = useState(null);
  const [inicioFixoTemporaria, setInicioFixoTemporaria] = useState(null);
  const [caminhoTemporario, setCaminhoTemporario] = useState(null);
  const [origemTemporaria, setOrigemTemporaria] = useState(null); 
  const [movimentoTemporario, setMovimentoTemporario] = useState(null); 
  const [custoMovimentoTemporario, setCustoMovimentoTemporario] = useState(0);
  const [combustivelTemporario, setCombustivelTemporario] = useState(null);

    // UNIDADES CLONES
  const [unidadesClone, setUnidadesClone] = useState([]);  // multiplos clones animados ao mesmo tempo
  const [filhosParaDesembarcar, setFilhosParaDesembarcar] = useState([]);
  const [mapaDesembarquePendentes, setMapaDesembarquePendentes] = useState({});
  const [desembarquePontoDePartida, setDesembarquePontoDePartida] = useState(null);
  const [clonesParaFundir, setClonesParaFundir] = useState([]);
  const [pontoDeFusaoFinal, setPontoDeFusaoFinal] = useState(null);
  const [unidadeFusaoAlvo, setUnidadeFusaoAlvo] = useState(null);
  const [candidatosParaFundir, setCandidatosParaFundir] = useState([]);
  const [estimativaDeFusao, setEstimativaDeFusao] = useState(null);
  const [posFusao, setPosFusao] = useState(false);

  // UNIDADES EM COMBATE
  const [unidadeAlvoId, setUnidadeAlvoId] = useState(null);
  const [alvoSelecionado, setAlvoSelecionado] = useState(null);
  const [hexesAlcance, setHexesAlcance] = useState([]);
  const [hexesAmeaca, setHexesAmeaca] = useState(new Map());
  const [caminhosValidos, setCaminhosValidos] = useState(new Map());
  const [custoMinimoValidos, setCustoMinimoValidos] = useState(new Map());
  const [resultadoDoCombate, setResultadoDoCombate] = useState(null);
  
  // Objeto da unidade selecionada, recuperado pelo ID
  const unidadeConsultada = unidadesEmCampo.find(u => u.id === unidadeConsultadaId); 
  const unidadeSelecionada = unidadesEmCampo.find(u => u.id === unidadeSelecionadaId);  //uma "cópia" da unidade em campo pelo id (pois 2 ou mais soldados em campo tem ids diferentes),
  const unidadeModeloSelecionada = unidades.find(u => u.nome === unidadeSelecionada?.nome); // uma "copia" do objeto JSON da unidades (props fixas e imutáveis), apartir da unidadeSelecionada.
  const unidadeModeloConsultada = unidades.find(u => u.nome === unidadeConsultada?.nome); // uma "copia" do objeto JSON da unidades (props fixas e imutáveis), apartir da unidadeSelecionada.

  // GAMEPLAY
  const [zoom, setZoom] = useState(1.5);
  const [jogoCarregado, setJogoCarregado] = useState(false);
  const [dirigindo, setDirigindo] = useState(false);
  const [posicaoFixa, setPosicaoFixa] = useState(null);
  const [executarQuedaAerea, setExecutarQuedaAerea] = useState(false);
  const [matarPassageiros, setMatarPassageiros] = useState(false);  

  // PAINÉIS
  const [painelUnidadeAberto, setPainelUnidadeAberto] = useState(false);
  const [painelControleVisivel, setPainelControleVisivel] = useState(true);
  const [painelResultadoVisivel, setPainelResultadoVisivel] = useState(false);
  const [miniPlayerVisivel, setMiniPlayerVisivel] = useState(true);
  const [minimapaVisivel, setMinimapaVisivel] = useState(true);
  const [mostrarPainelFim, setMostrarPainelFim] = useState(false);
  const [mensagemFimTurno, setMensagemFimTurno] = useState('');
  const [callbackFimTurno, setCallbackFimTurno] = useState(() => () => {});
  const [mostrarPainelInicio, setMostrarPainelInicio] = useState(false);
  const [mensagemInicioTurno, setMensagemInicioTurno] = useState('');
  const [mensagemErroCombate, setMensagemErroCombate] = useState(null);

  // Animações
  const [tirosEmExecucao, setTirosEmExecucao] = useState([]);
  const [listaAlvos, setListaAlvos] = useState([]);
  const [tipoCaptura, setTipoCaptura] = useState('');

  // Scanners
  const [podeMirar, setPodeMirar] = useState(false);
  const [podeEmbarcar, setPodeEmbarcar] = useState(false);
  const [podeDesembarcar, setPodeDesembarcar] = useState(false);
  const [podeCapturar, setPodeCapturar] = useState(false);  
  const [podeSuprir, setPodeSuprir] = useState(false);
  const [podeFundir, setPodeFundir] = useState(false);

  // UTLITÁRIOS DOS SCANNERS

  const [transportadoresProximos,setTransportadoresProximos] = useState(null);
  const [supriveisProximos ,setsupriveisProximos ] = useState(null);
  const [fusaoCandidatos ,setFusaoCandidatos ] = useState(null);
  const [candidatosSelecionados, setCandidatosSelecionados] = useState([]);
  const [embarqueEmAndamento, setEmbarqueEmAndamento] = useState(false);
  const [desembarqueEmAndamento, setDesembarqueEmAndamento] = useState(false);
  const [hexesValidosParaDesembarque, setHexesValidosParaDesembarque] = useState([]);
  const [capturaEmAndamento, setCapturaEmAndamento] = useState(false);
  const [fusaoEmAndamento, setFusaoEmAndamento] = useState(false);
  const [reabastecimentoEmAndamento, setReabastecimentoEmAndamento] = useState(false);
  const [suprimentosEmExecucao, setSuprimentosEmExecucao] = useState([]);

  // Verificar se a unidade ocupa o próprio hex
  const alcanceSet = new Set(hexesAlcance?.map(h => `${h.linha},${h.coluna}`));
  const hexOcupado = destinoTemporario &&
  unidadeTemporaria &&
  unidadeNoHex(
    unidadeTemporaria.posicao.linha,
    unidadeTemporaria.posicao.coluna,
    unidadesEmCampo,
    {
      ignorarId: unidadeTemporaria.id, // 🔧 ISSO AQUI FAZ FALTA!
      incluirModelo: true,
      unidadesBlueprint: unidades
    }
  );




// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                    lOADS, CARREGAMENTOS E USE EFFECTS DIVERSOS
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Rastreador de Vazamento de Memória
useEffect(() => {
  //console.log("🎯 (render) Estado Atual: ", estadoDeSelecao);
});

  // 1️⃣ Carregamento de tudo que é IMUTÁVEL
  useEffect(() => {
    async function carregarJsons() {
      try {
         // 💾 Recupera nome do mapa salvo no localStorage (fallback: mapa_10x10)
          const nomeMapaSalvo = (() => {
            try {
              const save = JSON.parse(localStorage.getItem('savegame'));
              return save?.mapa || "mapa_20x20.json";
            } catch {
              return "mapa_20x20.json";
            }
          })();
         // 1. Aguarda todas as respostas
        const [terrenosRes, precisaoRes, armasRes, setupRes, matrizRes, unidadesRes, construcoesRes, mapaRes] = await Promise.all([
          fetch('/configuracao/terrenos.json'),
          fetch('/configuracao/terrenosPrecisao.json'),
          fetch('/configuracao/armas.json'),
          fetch('/configuracao/setup.json'),
          fetch('/configuracao/matrizDeLutas.json'),
          fetch('/configuracao/unidades.json'),
          fetch('/configuracao/construcoes.json'),
          fetch(`/mapas/${nomeMapaSalvo}`) // ✅ carregamento dinâmico do mapa
        ]);

         // 2. Aguarda o parse de JSON
        const [terrenos, terrenosPrecisaoRaw, armas, setup, matrizRaw, unidadesRaw, construcoesBlueprint, mapaJson] = await Promise.all([
          terrenosRes.json(),
          precisaoRes.json(),
          armasRes.json(),
          setupRes.json(),
          matrizRes.json(),
          unidadesRes.json(),
          construcoesRes.json(),
          mapaRes.json(),
        ]);

         // 3. Indexa as estruturas
        const matrizDeLutas = {};
        matrizRaw.forEach(item => {
          if (item.chave) matrizDeLutas[item.chave] = item;
        });

        const terrenosPrecisao = {};
        terrenosPrecisaoRaw.forEach(item => {
          if (item.chave) terrenosPrecisao[item.chave] = item;
        });

         // 4. Extrai tiles e construções do novo JSON de mapa
         const { tiles } = mapaJson;

        // 5. Seta tudo
        setNomeMapa(nomeMapaSalvo);                      // 📛 nome do arquivo .json
        setMapa(tiles);                                  // 🗺️ mapa completo (tiles + overlays)
        setMapaCompleto(mapaJson);                       // 📦 mapa completo para debug ou reutilização
        setTerrenos(terrenos);                           // 🧱 tipos de terreno
        setTerrenosPrecisao(terrenosPrecisao);           // 🎯 modificadores de precisão por terreno
        setArmas(armas);                                 // 🔫 lista de armas
        setSetupCombate(setup);                          // 🧮 relação FA/FD por par de unidades
        setMatrizDeLutas(matrizDeLutas);                 // 🧩 matriz de combate indexada por chave
        setUnidades(unidadesRaw);                        // 🪖 blueprint de unidades
        setConstrucoes(construcoesBlueprint);            // 🏗️ blueprint de construções

        console.log("✅ JSONs fixos carregados com sucesso!");
        setJsonsLidos(true); // ✅ libera a leitura do savegame
      } catch (err) {
        console.error("❌ Erro ao carregar os JSONs fixos:", err);
      }
    }

    carregarJsons();
  }, []);

  // 2️⃣ Carregamento do SAVEGAME (só depois dos JSONs fixos)
  useEffect(() => {
    if (!jsonsLidos) return; // ⚠️ só carrega o save depois de ler todos os JSONs fixos

    const saveData = localStorage.getItem('savegame');

    if (saveData) {
      const dados = JSON.parse(saveData);
      console.log("📥 Savegame carregado do LocalStorage:", dados);

      setNomeMapa(dados.mapa);  // 📛 nome do mapa salvo
      setJogadores(dados.jogadores || []); // 💰 dados financeiros dos jogadores
      setJogadorDaVez(dados.jogadorDaVez || null); // 🟢 jogador atual
      setUnidadesEmCampo(dados.unidadesEmCampo || dados.unidades || []); // 🪖 unidades vivas no campo
      setConstrucoesEmCampo(dados.construcoesEmCampo || dados.construcoes || []); // 🏗️ construções vivas no campo
      setJogoCarregado(true);  // ✅ flag para liberar lógica de jogo
    } else {
       // 🧩 fallback: se não houver nada no localStorage, carrega do disco
      fetch('/save_game/save_partida_20x20.json')
        .then(res => res.json())
        .then(dados => {
          console.log("📥 Savegame carregado do disco:", dados);
          localStorage.setItem('savegame', JSON.stringify(dados));

          setNomeMapa(dados.mapa);
          setJogadores(dados.jogadores || []);
          setJogadorDaVez(dados.jogadorDaVez || null);
          setUnidadesEmCampo(dados.unidadesEmCampo || dados.unidades || []);
          setConstrucoesEmCampo(dados.construcoesEmCampo || dados.construcoes || []);
          setJogoCarregado(true); // após carregar o savegame
        })
        .catch(err => {
          console.error("❌ Erro ao carregar savegame do disco:", err);
        });
    }
  }, [jsonsLidos]); // ✅ só roda depois

  // CRIA CAMINHO COM AREA COM USE EFFECT
  useEffect(() => {
  if (!unidadeSelecionadaId) return;

  const unidadeCompleta = obterUnidadeCompleta(unidadeSelecionadaId, unidades, unidadesEmCampo, armas);
  if (!unidadeCompleta) {
    console.warn("❌ Falha ao montar unidade completa");
    trocarUnidade(); // ✅ limpa se morreu
    return;
  }

    if (unidadeCompleta.explodindo) {
    console.warn("💥 Unidade explodindo — trocando unidade.");
    trocarUnidade(); // ✅ se está explodindo, troca
    return;
  }

  criarCaminhoComArea(unidadeCompleta);
  criarUnidadeTemporaria(unidadeCompleta);
  setPainelUnidadeAberto(true);
  setEstadoDeSelecao('selecionado');
}, [unidadeSelecionadaId, unidades, unidadesEmCampo]);


  // 3️⃣ LISTENER DO STORAGE GAME (FORMATAÇÃO DO JSON)
useEffect(() => {
   // 🛑 Evita salvar antes do jogo estar pronto
  if (!jogoCarregado || !nomeMapa || unidadesEmCampo.length === 0) return;
  
    const saveData = {
      mapa:nomeMapa, // 📛 nome do mapa atual
      jogadores,  // 💰 estado financeiro dos jogadores
      jogadorDaVez, // 🎲 quem está jogando agora
      unidades: unidadesEmCampo,  // 🪖 estado atual das unidades no campo
      construcoes: construcoesEmCampo,  // 🧱 estado atual das construções no campo
    };
    localStorage.setItem('savegame', JSON.stringify(saveData, null, 2)); // 💾 salva formatado
  
}, [unidadesEmCampo, jogadores, jogadorDaVez, construcoesEmCampo, nomeMapa]); 

  // LISTENER DO TECLADO (TAB, ESC)
  useEffect(() => {
    if (!jogoCarregado) return;

    function handleKeyDown(event) {
      if (mostrarPainelFim || mostrarPainelInicio) return; // 🔒 bloqueia interação

      if (event.key === 'Escape') {
        tocarSom('/sounds/cancel.mp3');
        if (estadoDeSelecao === 'atirandoParado' || estadoDeSelecao === 'atirandoMovimentando') {
          focarUnidadeAlvo(unidadeSelecionada);  // nao vi problema em focar nela mesma para efeitos de enquadrar a tela :D
          setAlvoSelecionado(null);  
          voltarEstado();
        } else if (estadoDeSelecao === 'mirandoParado' || estadoDeSelecao === 'mirandoMovimentando') {
          voltarEstado();
        } else if (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando' || estadoDeSelecao === 'movimentando') {
          cancelarMovimentoFinal();
        } else if (estadoDeSelecao === 'selecionado') {
          trocarUnidade();
        } else if (estadoDeSelecao === 'neutro') {
          limparTudo();
        }
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        setMinimapaVisivel(prev => !prev);
      }
  
      if (event.key.toLowerCase() === 'c') {
        event.preventDefault();
        setPainelControleVisivel(prev => !prev);
      }

      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        setPainelResultadoVisivel(prev => !prev);
      }

      if (event.key.toLowerCase() === 'p') {
        event.preventDefault();
        setMiniPlayerVisivel(prev => !prev);
      }

      if (event.key.toLowerCase() === 'u') {
        event.preventDefault();
        setPainelUnidadeAberto(prev => !prev);
      }
  
      if (event.key === 'Tab') {
        event.preventDefault();    
  
        if (!jogoCarregado || unidadesEmCampo.length === 0) {
          console.warn("⏳ TAB ignorado - jogo ainda carregando unidades");
          return;
        }
  
        if (event.shiftKey) {
          focarUnidadeAnterior(); // 👈 vamos criar essa função
        } else {
          focarProximaUnidade(); // já existe
        }
      }

      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key) &&
        document.activeElement === document.body
      ) {
        event.preventDefault(); // evita scroll da página
        moverUnidadePorSeta(event.key);
      }

      if (event.code === 'Space') {
        event.preventDefault(); // evita scroll da página
        if (
          (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
          caminhoTemporario &&
          destinoTemporario
        ) {
          if (verificarSePodeMirarAgora()) {
            forcarMovimentoFinal(); // encerra o movimento e ativa mirar
          }
        }
      }

      if (event.key === 'Enter') {
        tocarSom('/sounds/interface.mp3');
        if(estadoDeSelecao === 'neutro'){
          const hq = construcoesEmCampo.find(c => c.construcao === 'HQ' && c.controladoPor === jogadorDaVez);
          console.log("HQ: ", hq);
          if (hq && hq.posicao) {
            centralizarCamera(hq.posicao.linha, hq.posicao.coluna);
          }
        }
        if (estadoDeSelecao === 'selecionado') {
          const unidade = unidadesEmCampo.find(u => u.id === unidadeSelecionadaId);
          if (unidade && unidade.id !== unidadeConsultadaId) {
            moverNoMesmoLugar(unidade);
          }
        }
        if (estadoDeSelecao === 'movimentando' && dirigindo && !hexOcupado) {
          setDirigindo(false);
          setEstadoDeSelecao(caminhoTemporario?.length > 1 ? 'moveuAndando' : 'moveuParado');
          return;
        }
        
        if (
          (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
          caminhoTemporario &&
          destinoTemporario
        ) {
          if (verificarSePodeMirarAgora()) {
            confirmarMovimentoFinal();
          } else {
            forcarMovimentoFinal();
          }
          
        }
      }
    }
  
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  
  }, [jogoCarregado, unidadeSelecionadaId, estadoDeSelecao, destinoTemporario]);
  
// DEVOLVE OS ATALHOS DE TECLADO AO FECHAR OS PAINEIS DE TURNO
useEffect(() => {
  if (!mostrarPainelFim && !mostrarPainelInicio && !executarQuedaAerea) {
    setTimeout(() => {
      focarProximaUnidade();
    }, 50); // ⏳ tempo para o estado 'visivel: false' aplicar
  }
}, [mostrarPainelFim, mostrarPainelInicio, executarQuedaAerea]);



  // LISTENER DOS ESTADOS DE SELEÇÃO DA UNIDADE
  useEffect(() => {
   // console.log("🎯 Estado de Seleção:", estadoDeSelecao);
  }, [estadoDeSelecao]);


useEffect(() => {
  const novaRenda = calcularRendaPorTurno(
    construcoesEmCampo,
    construcoes,             // blueprint
    mapaCompleto             // que contém .construcoes
  );

  setJogadores(prev =>
    prev.map(j =>
      novaRenda[j.cor]
        ? { ...j, rendaPorTurno: novaRenda[j.cor] }
        : j
    )
  );
}, [construcoesEmCampo, construcoes, mapaCompleto]);




  // VALIDA ALVOS PRÓXIMOS DURANTE O MOVIMENTO - PODE MIRAR
useEffect(() => {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada &&
    unidadeTemporaria
  ) {
   /* console.log("🚨 Verificando mirar:");
    console.log("🔍 Unidade:", unidadeSelecionada);
    console.log("📍 Pos:", unidadeTemporaria?.posicao);*/

    // ⬇️ Constrói versão COMPLETA da unidade para escaneamento
    const unidadeCompleta = obterUnidadeCompleta(unidadeSelecionada.id, unidades, unidadesEmCampo, armas);
    if (!unidadeCompleta) {
      console.warn("❌ Não foi possível montar unidade completa para escaneamento.");
      setPodeMirar(false);
      return;
    }
    //console.log("Unidade Completa com Armas e BluePrint: ", unidadeCompleta);
    // ⬇️ Altera apenas a posição para refletir a posição temporária
    const unidadeParaScan = {
      ...unidadeCompleta,
      posicao: unidadeTemporaria.posicao
    };

    const alvos = escanearOponentesParaCombate({
      atacante: unidadeParaScan,
      unidadesEmCampo,
      unidadesBlueprint: unidades,
      armasDisponiveis: armas,
      checarMunicao: true,
      apenasPrimeiro: true,
      mapa,
      mapaCompleto,
      terrenos,
      construcoes,
      construcoesEmCampo,
      terrenosPrecisao,
      setupCombate,
      modoCurtoAlcance: estadoDeSelecao === "moveuAndando"      
    });

    //console.log("Alvos Encontrados: ", alvos);
    setListaAlvos(alvos);

    // Determina se Pode Mirar
    setPodeMirar(alvos.length > 0);
  } else {
    setPodeMirar(false);
  }
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna,
  caminhoTemporario?.length,
  unidadesEmCampo,
  matrizDeLutas,
  mapa
]);

  // Comportamento do Centralizar Dinamico
useEffect(() => {
  if (unidadeSelecionadaId !== null) {  // 🎯 Corrigido aqui
    const unidade = unidadesEmCampo.find(u => u.id === unidadeSelecionadaId);
    if (unidade) {
      const tileSize = 52; // 📏 CONFIRMEI no seu HexTile.js que x usa 52px
      const tileHeight = 45; // 📏 E altura 45px

      const offsetX = unidade.posicao.coluna * tileSize + (unidade.posicao.linha % 2 === 0 ? 0 : tileSize / 2);
      const offsetY = unidade.posicao.linha * tileHeight;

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
  }
}, [unidadeSelecionadaId, unidadesEmCampo, zoom]);

// Comportamento do Centralizar no Alvo
useEffect(() => {
  if (unidadeAlvoId !== null) {
    const alvo = unidadesEmCampo.find(u => u.id === unidadeAlvoId);
    if (alvo) {
      const tileSize = 52;
      const tileHeight = 45;

      const offsetX = alvo.posicao.coluna * tileSize + (alvo.posicao.linha % 2 === 0 ? 0 : tileSize / 2);
      const offsetY = alvo.posicao.linha * tileHeight;

      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      const scrollToX = offsetX * zoom - centerX + tileSize / 2;
      const scrollToY = offsetY * zoom - centerY + tileHeight / 2;

      window.scrollTo({
        left: scrollToX,
        top: scrollToY,
        behavior: 'smooth',
      });
    }
  }
}, [unidadeAlvoId, unidadesEmCampo, zoom]);

// Comportamento do centralizar no Hex
function centralizarCamera(linha, coluna) {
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

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                   EMBARQUE E DESEMBARQUE - LISTENERS
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// VALIDANDO REABASTECEDORES e SUPRIDORES PROCURANDO POR UNIDADES PROXIMAS A SEREM SUPRIDAS
useEffect(() => {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada &&
    unidadeTemporaria &&
    unidadeTemporaria.posicao
  ) {
    const supridor = obterUnidadeCompleta(unidadeSelecionada?.id, unidades, unidadesEmCampo, armas);
  //  console.log("supridor para scan: ", supridor);
   if (!supridor || !supridor.supridor) return;

 console.log("Supridor: ",supridor);
       const unidadeParaScan = {
      ...supridor,
      posicao: unidadeTemporaria.posicao,
    };

    const supriveis = listarSupriveisProximos({
      supridor: unidadeParaScan,
      unidadesEmCampo,
      unidadesBlueprint: unidades,
      armas
    });

    console.log("🚚 Unidades próximas para serem reabastecidas:", supriveis, " podeSuprir: ", supriveis.length > 0);
    setsupriveisProximos(supriveis);
    setPodeSuprir(supriveis.length > 0);
  }
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna,
  unidadesEmCampo,
  unidades,
  movimentoTemporario 
]);


// VALIDANDO TRANSPORTADORES PROXIMOS DURANTE O MOVIMENTO - PODE EMBARCAR
useEffect(() => {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada && 
    unidadeTemporaria
  ) {
    
    // ⬇️ Constrói versão COMPLETA da unidade para escaneamento
    const unidadeCompleta = obterUnidadeCompleta(unidadeSelecionada.id, unidades, unidadesEmCampo, armas);
    if (!unidadeCompleta) {
      console.warn("❌ Não foi possível montar unidade completa para escaneamento.");
      setPodeEmbarcar(false);
      return;
    }

    const unidadeParaScan = {
      ...unidadeCompleta,
      posicao: unidadeTemporaria.posicao,
    };

    const movimentoRestante = movimentoTemporario ?? 0;

    const transportes = escanearTransportadoresProximos({
      unidade: unidadeParaScan,
      unidadesEmCampo,
      unidadesBlueprint: unidades,
      movimentoRestante,
      mapa,
      construcoesEmCampo,
      construcoesBlueprint: construcoes,
      terrenos,
      armas
    });
    
    const pode = transportes.length > 0 && movimentoRestante >= 1;

    //console.log("🚚 Transportadores próximos:", transportes, "➡️ Pode embarcar?", pode);
    setTransportadoresProximos(transportes);
    setPodeEmbarcar(pode);

  }
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna,
  unidadesEmCampo,
  unidades,
  movimentoTemporario,
  armas
]);

// VALIDA LOCAIS OU TERRENOS PROXIMOS VÁLIDOS PARA DESEMBARQUE SE TRANSPORTADOR ESTIVER EM LOCAL VALIDO
useEffect(() => {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada &&
    unidadeModeloSelecionada.transportador &&
    unidadeSelecionada.unidadesTransportadas?.length > 0
  ) {
    const transportador = obterUnidadeCompleta(unidadeSelecionadaId, unidades, unidadesEmCampo, armas);
    const regras = transportador?.desembarqueLiberadoSeTransportadorEm;

    console.log("modelo do transportador: ", transportador);

    const { linha, coluna } = unidadeTemporaria?.posicao || unidadeSelecionada.posicao;
    const tipoTerreno = mapa[linha]?.[coluna];
    const modeloTerreno = terrenos.find(t => t.tipo === tipoTerreno);
    const dominio = modeloTerreno?.dominio;
    const categoria = modeloTerreno?.categoria?.nome;

    const construcao = construcoesEmCampo.find(
      c => c.posicao.linha === linha && c.posicao.coluna === coluna
    );
    const nomeConstrucao = construcao?.construcao;

    const podePorConstrucao =
      nomeConstrucao &&
      (regras?.construcoes?.includes(nomeConstrucao) || regras?.construcoes?.includes("qualquer"));

    const podePorTerreno =
      regras?.terrenos_categoria?.includes(categoria) &&
      regras?.dominios?.includes(dominio);

    const podeDesembarcarAqui = podePorConstrucao || podePorTerreno;

    if (!podeDesembarcarAqui) {
      setPodeDesembarcar(false);
      setHexesValidosParaDesembarque([]);
      return;
    }

   const transportadorParaScan = {
      ...transportador,
      posicao: unidadeTemporaria?.posicao || unidadeSelecionada.posicao
    };

    const hexesValidos = listarLocaisDeDesembarqueValidos({
      transportador: transportadorParaScan,
      unidadesEmCampo,
      unidadeTemporaria,
      mapa,
      terrenos,
      construcoesEmCampo,
      construcoesBlueprint: construcoes,
      unidadesBlueprint: unidades
    });

    setPodeDesembarcar(hexesValidos.length > 0);
    setHexesValidosParaDesembarque(hexesValidos);
  } else {
    setPodeDesembarcar(false);
    setHexesValidosParaDesembarque([]);
  }
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeSelecionada?.unidadesTransportadas,
  mapa,
  terrenos,
  construcoesEmCampo,
  unidadesEmCampo,
  unidades,
  movimentoTemporario,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna
]);


// MOVER UNIDADE CLONE POR USE EFFECT NO DESEMBARQUE DOS CLONES
useEffect(() => {
  if (!filhosParaDesembarcar || filhosParaDesembarcar.length === 0) return;

  const origemDoTransporte = desembarquePontoDePartida;

  filhosParaDesembarcar.forEach((unidade, i) => {
    const destino = mapaDesembarquePendentes[unidade.id];
    if (!destino) return;

    const unidadeClonada = {
      ...JSON.parse(JSON.stringify(unidade)),
      posicao: { ...origemDoTransporte },
      visivel: true
    };

    // ⬅️ Clona e já insere, pra garantir que moverClonePassoAPasso vai encontrá-la
    setUnidadesClone(prev => [...prev, unidadeClonada]);

    const caminho = [origemDoTransporte, destino];

    setTimeout(() => {
      moverClonePassoAPasso(unidadeClonada, caminho, 0, () => {
        const unidadeFinalizada = {
          ...unidadeClonada,
          posicao: {
            linha: destino.linha,
            coluna: destino.coluna
          },
          embarcadoEm: null,
          jaAgiu: true,
          combustivelAtual: Math.max(0, (unidadeClonada.combustivelAtual ?? 0) - 1)
        };

        setUnidadesEmCampo(prev =>
          prev.filter(u => u.id !== unidadeFinalizada.id).concat(unidadeFinalizada)
        );
      });
    }, i * 500);
  });

  const tempoTotal = filhosParaDesembarcar.length * 500 + 200;
  const timeout = setTimeout(() => {
    setEstadoDeSelecao('neutro');
    setUnidadeSelecionadaId(null);
    limparUnidadeTemporaria();
    setUnidadesClone([]);
    limparAreaDeAlcance();
    setPainelUnidadeAberto(false);
    setDesembarqueEmAndamento(false);
    setFilhosParaDesembarcar([]);
    setMapaDesembarquePendentes({});
  }, tempoTotal);

  return () => clearTimeout(timeout);
}, [filhosParaDesembarcar]);


//--------------------------------------------------------
// FUSÃO DOS CLONES NA UNIDADE PRINCIPAL
//--------------------------------------------------------
// 🔁 Animação de movimento dos clones em direção à fusão
useEffect(() => {
  if (!clonesParaFundir || clonesParaFundir.length === 0 || !pontoDeFusaoFinal) return;

  // 🔹 Para cada clone, inicia a animação com delay progressivo
  clonesParaFundir.forEach((candidato, i) => {
    const caminho = [candidato.posicao, pontoDeFusaoFinal]; // Você pode usar sua função A* ou linear

    setTimeout(() => {
      moverClonePassoAPasso(candidato.id, caminho, 0, () => {
        // Ao final da animação, remove o clone
        const original = unidadesEmCampo.find(u => u.id === candidato.id);
          if (!original) return;

        const unidadeFinalizada = {
          ...original,  // <--- aqui tem que ser o unidadeEmCampo filtrado pelo id do candidato
          posicao: {
            linha: pontoDeFusaoFinal.linha,
            coluna: pontoDeFusaoFinal.coluna
          }
        };

        // 🔄 Substitui a unidade no array (ou adiciona se tiver sido removida antes)
        setUnidadesEmCampo(prev =>
          prev.filter(u => u.id !== unidadeFinalizada.id).concat(unidadeFinalizada)
        );
      });
    }, i * 500); // delay progressivo entre os clones
  });

  // 🔹 Ativa o flag para render seguinte
  const tempoTotal = clonesParaFundir.length * 500 + 300;
  const finalizar = setTimeout(() => {
    setPosFusao(true);
  }, tempoTotal);

  // 🔁 Cleanup em caso de unmount durante animação
  return () => clearTimeout(finalizar);
}, [clonesParaFundir, pontoDeFusaoFinal]);


// 🔁 Finaliza a fusão visualmente após a animação
useEffect(() => {
  if (!posFusao) return;

  // 🔹 Marca os candidatos como "fundidos"
  setUnidadesEmCampo(prev =>
    prev.map(u => {
      if (candidatosParaFundir.some(c => c.id === u.id)) {
        return {
          ...u,
          fundiuEm: unidadeFusaoAlvo.id,
          jaAgiu: true,
          visivel: false,
          combustivelAtual: 0,
          tropasAtual: 0
        };
      }
      return u;
    })
  );

  // 🔹 Limpa os clones visuais
  setUnidadesClone([]);
  limparUnidadeTemporaria();

  // 🔹 Limpa os estados temporários da fusão
  setPosFusao(false);
  setCandidatosParaFundir([]);
  setUnidadeFusaoAlvo(null);
  setPontoDeFusaoFinal(null);
  setEstimativaDeFusao(null);
  setClonesParaFundir([]);
  trocarUnidade();

}, [posFusao]);




// ---------------------------------------------------------------------------------------------------------------------------------------
//                    CAPTURA E FUSÃO
// -----------------------------------------------------------------------------------------------------------------------------------------

// VALIDANDO UNIDADES PRÓXIMAS PARA FUSÃO
useEffect(() => {
  const condicaoDeVerificacao =
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada?.id &&
    unidadeTemporaria?.posicao;

  if (!condicaoDeVerificacao) return;

  const unidadeParaFundir = obterUnidadeCompleta(
    unidadeSelecionada.id,
    unidades,
    unidadesEmCampo,
    armas
  );

  if (!unidadeParaFundir) return;

  // Posiciona temporariamente a unidade no novo local para o scan
  const unidadeParaScan = {
    ...unidadeParaFundir,
    posicao: unidadeTemporaria.posicao
  };

  const candidatosAFusao = listarCandidatosAFusaoProximos({
    unidadeParaFundir: unidadeParaScan,
    unidadesEmCampo,
    unidadesBlueprint: unidades,
    armas,
    setCandidatosSelecionados
  });

  //console.log("🔍 Unidade para fusão:", unidadeParaFundir);
  //console.log("🤝 Candidatos encontrados:", candidatosAFusao);

  setFusaoCandidatos(candidatosAFusao);
  setPodeFundir(candidatosAFusao.length > 0);
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna,
  unidadesEmCampo,
  unidades,
  movimentoTemporario
]);

//console.log("Apenas infantaria pode capturar construções");
  // console.log("Info do Hex onde estou: ",infoHex);

// RETORNA SE PODE CAPTURAR ou RECONQUISTAR
useEffect(() => {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada
  ) {
    const unidade = obterUnidadeCompleta(
      unidadeTemporaria.id,
      unidades,
      unidadesEmCampo,
      armas
    );

    if (unidade.categoria !== 'infantaria') {
      setPodeCapturar(false);
      setTipoCaptura(null);
      return;
    }

    const { linha, coluna } = unidadeTemporaria?.posicao || unidadeSelecionada.posicao;

    const infoHex = obterInfoDoHex(
      mapaCompleto,
      construcoes,
      construcoesEmCampo,
      terrenos,
      linha,
      coluna
    );

    if (infoHex?.tipo !== 'construcao') {
      setPodeCapturar(false);
      setTipoCaptura(null);
      return;
    }

    const alvo = construcoesEmCampo.find(
      c => c.posicao.linha === linha && c.posicao.coluna === coluna
    );
    if (!alvo) {
      setPodeCapturar(false);
      setTipoCaptura(null);
      return;
    }

    const alvoCompleto = obterConstrucaoCompleta(
      alvo.id,
      construcoes,
      mapaCompleto.construcoes,
      construcoesEmCampo
    );
    if (!alvoCompleto) {
      setPodeCapturar(false);
      setTipoCaptura(null);
      return;
    }

    const corUnidade = unidade.cor;
    const corConstrucao = alvoCompleto.controladoPor;
    const danificado = alvoCompleto.capturaAtual < alvoCompleto.captura;
    const inimigoOuNeutro = corConstrucao === 'neutro' || corConstrucao !== corUnidade;

    const podeCapturarAgora = (corConstrucao === corUnidade && danificado) || inimigoOuNeutro;
    const subtipoCaptura = corConstrucao === corUnidade ? 'reparar' : 'capturar';

    setPodeCapturar(podeCapturarAgora);
    setTipoCaptura(subtipoCaptura);
  } else {
    setPodeCapturar(false);
    setTipoCaptura(null);
  }
}, [
  estadoDeSelecao,
  unidadeSelecionada?.id,
  unidadeTemporaria?.posicao?.linha,
  unidadeTemporaria?.posicao?.coluna,
  unidadesEmCampo,
  unidades,
  movimentoTemporario
]);



 /*     console.log("🔎 Verificando captura:", {
        estadoDeSelecao,
        corUnidade: corAtual,
        unidadeTipo: tipo,
        unidadeCategoria: categoria,
        corConstrucao,
        capturaAtual,
        capturaMaxima,
        podeCapturar: podeCapturarAgora
      });*/



// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                    MAPA DE ESTADOS
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Mapa de transição de estados (avançar/voltar)
const mapaEstados = {
  embarcando:                { proximo: 'transportadorSelecionado', anterior:'moveuParado'},
  transportadorSelecionado:  { proximo: null, anterior:'embarcando'},

  embarcandoAndando:                { proximo: 'transportadorSelecionado', anterior:'moveuAndando'},
  transportadorSelecionadoAndando:  { proximo: null, anterior:'embarcandoAndando'},

  desembarcando:           { proximo: 'desembarqueSelecionado', anterior:'moveuParado'},
  desembarqueSelecionado:  { proximo: null, anterior:'desembarcando'},

  desembarcandoAndando:           { proximo: 'desembarqueSelecionadoAndando', anterior:'moveuAndando'},
  desembarqueSelecionadoAndando:  { proximo: null, anterior:'desembarcandoAndando'},

  capturando:              { proximo: 'construcaoSelecionada', anterior:'moveuParado'},
  construcaoSelecionada:   { proximo: null, anterior:'capturando'},

  capturandoAndando:              { proximo: 'construcaoSelecionadaAndando', anterior:'moveuAndando'},
  construcaoSelecionadaAndando:   { proximo: null, anterior:'capturandoAndando'},

  fundindo:               { proximo: null, anterior:'moveuParado'},
  fundindoAndando:        { proximo: null, anterior:'moveuAndando'},

  reabastecendo:          { proximo: null, anterior:'moveuParado'},
  reabastecendoAndando:   { proximo: null, anterior:'moveuAndando'},

  movimentando:			      { proximo: null, anterior: 'selecionado' },

  moveuParado:            { proximo: 'mirandoParado', anterior: 'selecionado' },
  mirandoParado:          { proximo: 'atirandoParado', anterior: 'moveuParado' },
  atirandoParado:         { proximo: null, anterior: 'mirandoParado' },

  moveuAndando:           { proximo: 'mirandoMovimentando', anterior: 'selecionado' },
  mirandoMovimentando:    { proximo: 'atirandoMovimentando', anterior: 'moveuAndando' },
  atirandoMovimentando:   { proximo: null, anterior: 'mirandoMovimentando' },

  selecionado:            { proximo: null, anterior: 'neutro' },
  neutro:                 { proximo: null, anterior: null },
  inicio:                 { proximo: null, anterior: null }
};

function avancarEstado() {
  const atual = estadoDeSelecao;
  const proximo = mapaEstados[atual]?.proximo;
  if (proximo) setEstadoDeSelecao(proximo);
}

function voltarEstado() {
  const atual = estadoDeSelecao;
  const anterior = mapaEstados[atual]?.anterior;
  if (anterior) setEstadoDeSelecao(anterior);
  
  else if (atual === 'selecionado') trocarUnidade();
}

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                    FUNÇÕES DE LIMPAR
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Fecha os painéis visuais de terreno e construção. Usado quando o jogador muda o foco e não deve mais ver informações do hex atual.
 function fecharPaineis () {
  setTerrenoSelecionado(null);
  setConstrucaoSelecionada(null);
}

// Limpa os dados temporários da unidade em movimento (animação, origem, destino, combustível, etc). Essencial após mover ou cancelar o movimento da unidade.
function limparUnidadeTemporaria () {
  setOrigemTemporaria(null);
  setMovimentoTemporario(null);
  setCombustivelTemporario(null);
  setPosicaoTemporaria(null);
  setDestinoTemporario(null);
  setCaminhoTemporario(null);
  setCustoMovimentoTemporario(0);
  setUnidadeTemporaria(null);
}

// Limpa dados de unidades consultadas se houver
function limparConsulta() {
  setUnidadeConsultadaId(null);
  setHexesAmeaca(new Map());
}

// Remove toda a área de movimentação e ameaça visível no mapa. Usado quando a unidade é desmarcada ou após uma ação ser concluída.
 function limparAreaDeAlcance () {
  setHexesAlcance([]); // Remove área verde de alcance
  setHexesAmeaca(new Map()); // Área de ameaça (ex: alcance de armas)
  setCaminhosValidos(new Map()); // Limpa caminhos válidos
  setCustoMinimoValidos(new Map()); // Caminhos válidos de movimento
}

// Limpa os dados relacionados a alvos (quando estamos no modo ataque).
function limparAlvos() {
  setUnidadeAlvoId(null);
  setAlvoSelecionado(null);
  setListaAlvos([]);
}

// Comando completo de "encerrar ação da unidade": limpa alvos, áreas, unidade temporária, fecha paineis e volta ao estado neutro.
 function limparTudo () {
  limparAlvos();
  limparAreaDeAlcance();
  trocarUnidade(); 
}

// Retira o foco da unidade ativa: fecha painéis, limpa temporários e reseta o estado de seleção.
 function trocarUnidade() {
  setUnidadeSelecionadaId(null);
  setUnidadeConsultadaId(null);
  setPainelUnidadeAberto(false);
  fecharPaineis();
  limparUnidadeTemporaria();  
  limparAreaDeAlcance();
  setEstadoDeSelecao('neutro');
  // Limpando scanners
  setPodeMirar(false);
  setPodeEmbarcar(false);
  setPodeDesembarcar(false);
  setPodeCapturar(false);  
  setPodeSuprir(false);
  setPodeFundir(false);
console.log("Trocou de unidade");
}

// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                   FOCAR EM UNIDADES
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Focar em Avião caindo em pleno voo por falta de combustivel
useEffect(() => {
  if (executarQuedaAerea) {
    // Executa só depois que o painel saiu da tela
    const novasUnidades = custoCombustivelEmVoo(
      jogadorDaVez,
      unidadesEmCampo,
      unidades,
      construcoesEmCampo,
      construcoes,
      mapa,
      mapaCompleto,
      terrenos,
      armas
    );

     sequenciaDeQueda({
      novasUnidades,
      setUnidadesEmCampo
    });
    setExecutarQuedaAerea(false); // limpa flag
  }
}, [executarQuedaAerea]);
  

 // Focar ALVO Inimigo da Lista de Alvos (pra renderizar o painel de Confirmar Ataque ao Lado dele)
 function focarUnidadeAlvo(unidade) {
  if (!unidade) return;

  setUnidadeAlvoId(unidade.id);
  setPainelUnidadeAberto(false); // se quiser ocultar o painel do atacante
}


// Ao Clicar TAB ele emula o click na unidade, escolhe uma unidade do seu exército (cor) que não agiu
function focarProximaUnidade() {
  limparConsulta();
  //console.log("Jogador da Vez: ", jogadorDaVez);
  if (destinoTemporario) {
    console.log("Unidade está andando...");
    return;
  }

  const unidadesDisponiveis = unidadesEmCampo.filter(
    u => u.cor === jogadorDaVez && !u.jaAgiu && u.visivel === true
  );
  if (unidadesDisponiveis.length === 0) return;

  const indexAtual = unidadesDisponiveis.findIndex(u => u.id === unidadeSelecionadaId);
  const proximaUnidade =
    indexAtual === -1 || indexAtual === unidadesDisponiveis.length - 1
      ? unidadesDisponiveis[0]
      : unidadesDisponiveis[indexAtual + 1];

 // console.log("🔁 Foco em nova unidade:", proximaUnidade?.id);

  // Aponta unidade selecionada
  setUnidadeSelecionadaId(proximaUnidade.id);

  // Caminhos e Área de Movimento
  criarCaminhoComArea(proximaUnidade);

  // Clone Temporário
  criarUnidadeTemporaria(proximaUnidade);

  // Interface
  setPainelUnidadeAberto(true);
  setEstadoDeSelecao('selecionado');
}


// Ao Clicar Shift + Tab escolhe uma unidade anterior do seu exército (cor) que não agiu
function focarUnidadeAnterior() {
  limparConsulta();
  if (destinoTemporario) {
    console.log("Unidade está andando...");
    return;
  }

  const minhasUnidades = unidadesEmCampo.filter(
    u => u.cor === jogadorDaVez && !u.jaAgiu && u.visivel === true
  );
  if (minhasUnidades.length === 0) return;

  const atualIndex = minhasUnidades.findIndex(u => u.id === unidadeSelecionadaId);
  const anteriorUnidade = minhasUnidades[
    (atualIndex - 1 + minhasUnidades.length) % minhasUnidades.length
  ];

  if (!anteriorUnidade) return;

  console.log("🔄 SHIFT+TAB focou unidade anterior:", anteriorUnidade.id);

  // Aponta unidade
  setUnidadeSelecionadaId(anteriorUnidade.id);

  // Caminhos e Área
  criarCaminhoComArea(anteriorUnidade);

  // Unidade Temporária
  criarUnidadeTemporaria(anteriorUnidade);

  // Interface
  setPainelUnidadeAberto(true);
  setEstadoDeSelecao('selecionado');
}


// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                                    FUNÇÕES UTILITÁRIAS
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------

// Controle do Painel de Encerrar Turno
function encerrarTurno() {
  setMostrarPainelFim(false);

  const saveData = JSON.parse(localStorage.getItem('savegame'));
  if (!saveData || !saveData.unidades) {
    console.warn('Savegame ou unidades não carregados corretamente.');
    return;
  }

  const { jogadores, jogadorDaVez, unidades } = saveData;

  // 🔧 Marca como agido as unidades do jogador Atual
  const unidadesComAgir = unidades.map(u => {
    if (u.cor === jogadorDaVez && !u.jaAgiu) {
      return { ...u, jaAgiu: true };
    }
    return u;
  });

  // Atualizar Jogador Da Vez
  const coresJogadores = jogadores.map(j => j.cor); // ['verde', 'azul', ...]
  const indexAtual = coresJogadores.indexOf(jogadorDaVez);
  const proximoIndex = (indexAtual + 1) % coresJogadores.length;
  const novoJogadorDaVez = coresJogadores[proximoIndex];

  // 🔥 Aqui reseta o jaAgiu das unidades do novo jogador
  const unidadesAtualizadas = unidadesComAgir.map(u => {
    if (u.cor === novoJogadorDaVez) {
      return { ...u, jaAgiu: false };
    }
    return u;
  });

  // Aplica a renda do novo jogador da vez
  const jogadoresAtualizados = aplicarRenda(jogadores, novoJogadorDaVez);
  setJogadores(jogadoresAtualizados); // ✅ agora sim a UI vai refletir a nova grana
  salvarPartidaNoLocalStorage();

  // Atualiza também o estado local da aplicação
  setUnidadesEmCampo(unidadesAtualizadas);
  setJogadorDaVez(novoJogadorDaVez);
  limparTudo();

  setMensagemInicioTurno(`É a vez do jogador ${novoJogadorDaVez.toUpperCase()}!`);
  setMostrarPainelInicio(true);

}

// Controle da Partida
function finalizarTurno() {
  limparTudo();
  const saveData = JSON.parse(localStorage.getItem('savegame'));
  if (!saveData || !saveData.unidades) {
    console.warn('Savegame ou unidades não carregados corretamente.');
    return;
  }

  const { jogadorDaVez, unidades } = saveData;
  const minhasUnidades = unidades.filter(u => u.cor === jogadorDaVez);
  const unidadesNaoAgiram = minhasUnidades.filter(u => !u.jaAgiu);

  const mensagem = unidadesNaoAgiram.length > 0
    ? "Você tem peças que ainda podem agir. Deseja encerrar o turno mesmo assim?"
    : "Deseja passar o turno?";

  setMensagemFimTurno(mensagem);
  setCallbackFimTurno(() => () => encerrarTurno());
  setMostrarPainelFim(true);
}

// Save Manual (Anytime)
function salvarPartidaNoLocalStorage() {
  const saveData = {
    mapa: nomeMapa,
    jogadores,
    jogadorDaVez,
    unidades: unidadesEmCampo,
    construcoes: construcoesEmCampo
  };
  localStorage.setItem('savegame', JSON.stringify(saveData, null, 2));
}

    // download da Partida
    function baixarSavegame() {
      const saveData = localStorage.getItem('savegame');
      if (!saveData) {
        console.warn('Nenhum savegame encontrado!');
        return;
      }
    
      const blob = new Blob([saveData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
    
      const link = document.createElement('a');
      link.href = url;
      link.download = 'save_partida_20x20.json';
      link.click();
    
      URL.revokeObjectURL(url);
    }
  
    // Compra uma nova unidade e poe em jogo
    function comprarUnidade(unidadeModelo, construcaoOrigem) {
  const ocupado = unidadesEmCampo.some(u => 
    u.posicao.linha === construcaoOrigem.posicao.linha &&
    u.posicao.coluna === construcaoOrigem.posicao.coluna
  );
  if (ocupado) return; // ou avisar o jogador

  const jogadorIndex = jogadores.findIndex(j => j.cor === jogadorDaVez);
  if (jogadorIndex === -1) return;

  if (jogadores[jogadorIndex].dinheiro < unidadeModelo.custo) return;

  const novoId = Math.max(0, ...unidadesEmCampo.map(u => u.id)) + 1;
  console.log("Unidade Comprada: ", unidadeModelo);

  const novaUnidade = criarUnidadeInstancia(
    unidadeModelo, 
    jogadorDaVez, 
    construcaoOrigem.posicao, 
    novoId
  );

  setUnidadesEmCampo(prev => [...prev, novaUnidade]);

  const novosJogadores = [...jogadores];
  novosJogadores[jogadorIndex].dinheiro -= unidadeModelo.custo;
  setJogadores(novosJogadores);

  setConstrucaoSelecionada(null);
  setCoordenadaSelecionada(null);
}


function verificarSePodeMirarAgora() {
  if (
    (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando') &&
    unidadeSelecionada &&
    unidadeTemporaria
  ) {

     // ⬇️ Constrói versão COMPLETA da unidade para escaneamento
    const unidadeCompleta = obterUnidadeCompleta(unidadeSelecionada.id, unidades, unidadesEmCampo, armas);
    if (!unidadeCompleta) {
      console.warn("❌ Não foi possível montar unidade completa para escaneamento.");
      setPodeMirar(false);
      return;
    }

    const unidadeParaScan = {
      ...unidadeCompleta,
      posicao: unidadeTemporaria.posicao
    };

    const alvos = escanearOponentesParaCombate({
      atacante: unidadeParaScan,
      unidadesEmCampo,
      unidadesBlueprint:unidades,
      armasDisponiveis: armas,  // 👈 armas.json completo
      checarMunicao: true,
      apenasPrimeiro: true,
      mapa,
      mapaCompleto,
      construcoes,
      construcoesEmCampo,
      terrenos,
      terrenosPrecisao,
      setupCombate,
      modoCurtoAlcance: estadoDeSelecao === "moveuAndando"      
    });

    return alvos.length > 0;
  }

  return false;
}

// -----------------------------------------------------------------------------------------------------------------------------
// FUNÇÃO DE FUSÃO COM ANIMAÇÃO DE "EMBARQUE REVERSO"
function fundirUnidades(unidade, candidatosSelecionados, estimativa) {
  if (!unidade || !Array.isArray(candidatosSelecionados) || !estimativa) return;

  const posicaoFinal = unidade.posicao;

  console.log("📦 Unidades para Fundir:", candidatosSelecionados);
  console.log("estimativas: ", estimativa);

  const unidadeAtual = unidadesEmCampo.find(u => u.id === unidade.id);
  if (!unidadeAtual) return;

  // 🔹 Atualiza o pai imediatamente
 const unidadeAtualizada = {
  ...unidadeAtual,
  tropasAtual: estimativa.tropasAtual,
  combustivelAtual: estimativa.combustivelFinal,
  armasEmbarcadas: estimativa.armas.map(a => ({
    idArma: a.idArma,
    nome: a.nome,
    municaoAtual: a.quantidadeFinal
  })),
  posicao: { ...unidade.posicao },
  jaAgiu: true
};

  setUnidadesEmCampo(prev =>
    prev.map(u => u.id === unidade.id ? unidadeAtualizada : u)
  );

  // 🔹 Cria os clones
  const clonesVisuais = candidatosSelecionados.map(u => ({
    ...JSON.parse(JSON.stringify(u)),
    posicao: { ...u.posicao }
  }));

  setUnidadesClone(prev => [...prev, ...clonesVisuais]);

  // 🔹 Dispara fase de animação
  setClonesParaFundir(clonesVisuais);
  setPontoDeFusaoFinal(posicaoFinal);
  setUnidadeFusaoAlvo(unidade);
  setCandidatosParaFundir(candidatosSelecionados);
  setEstimativaDeFusao(estimativa);
}





// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                ⛽🔧📦     FUNÇÕES DE MOVIMENTO E ANIMAÇÕES       ⛽🔧📦  
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------    
    
// Animação de Abastecimento
function dispararSuprimento(origem, destino, tipo) {
  if (!origem || !destino) return;

  const idUnico = `s-${Date.now()}-${Math.random()}`;
  const novoSuprimento = { id: idUnico, origem, destino, tipo };

  setSuprimentosEmExecucao(prev => [...prev, novoSuprimento]);

  setTimeout(() => {
    setSuprimentosEmExecucao(prev => prev.filter(s => s.id !== novoSuprimento.id));
  }, 600);
}


// REABASTECIMENTO DE UNIDADES PRÓXIMAS
function reabastecerUnidade(supriveis, idReabastecedor, servicos, armas) {
  console.log(
  "⚙️ Reabastecimento iniciado para:",
  Object.values(supriveis).map(u => `${u.nome} (${u.id})`)
);


  const reabastecedor = obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas);
   const limiteReparosPorUnidade = reabastecedor.limiteReparosPorUnidadePorRodada ?? Infinity;

  if (!reabastecedor?.supridor || !reabastecedor.suprimentosDisponiveis) {
    console.warn("⛔ Unidade não é supridora ou modelo inválido.");
    return;
  }

  const estoqueAtual = reabastecedor.suprimentosDisponiveis ?? reabastecedor.suprimentosDisponiveis;
  let novasUnidades = [...unidadesEmCampo];
  const animacoes = [];

  const galoesConsumidos = servicos.galoesPrevisto ?? 0;
  const caixasConsumidas = servicos.caixasPrevista ?? 0;
  const pecasConsumidas = servicos.pecasPrevista ?? 0;

  console.log("📦 Recursos previstos → ⛽ Galões:", galoesConsumidos, "| 📦 Caixas:", caixasConsumidas, "| 🔧 Peças:", pecasConsumidas);
  const listaSupriveis = Array.isArray(supriveis) ? supriveis : Object.values(supriveis);


  for (const unidadeAlvo of listaSupriveis) {
 
    const cliente = obterUnidadeCompleta(unidadeAlvo.id, unidades, unidadesEmCampo, armas);
    if (!cliente) continue;

    let combustivelAtualizado = cliente.combustivelAtual ?? 0;
    let municaoAtualizada = cliente.armasEmbarcadas?.map(a => a.municaoAtual ?? 0) ?? [];
    let tropasAtualizadas = cliente.tropasAtual;

    console.log("Investigando:", unidadeAlvo.nome);
    console.log("Combustível Atual:", combustivelAtualizado);
    console.log("Munição Atual:", municaoAtualizada);
    console.log("Tropas Atual:", tropasAtualizadas);
    console.log("Modelo supridor fornece:", reabastecedor.fornece);
    console.log("Serviços prévios:", servicos);

    // ⛽ Combustível
    if (reabastecedor.fornece.includes("reabastecimento") && servicos?.galoesPrevisto > 0) {
      console.log("Abastecendo: ",unidadeAlvo.nome);
      const falta = unidadeAlvo.combustivel - unidadeAlvo.combustivelAtual;
      const eficiencia = eficienciaPorBlindagem(unidadeAlvo.blindagem);
      const passosRecuperados = Math.min(falta, servicos.galoesPrevisto * eficiencia);
      const galoesConsumidos = Math.ceil(passosRecuperados / eficiencia);

      if (passosRecuperados > 0) {
        animacoes.push({ id: unidadeAlvo.id, tipo: 'galoes', destino: unidadeAlvo.posicao });
      }

      combustivelAtualizado += passosRecuperados;
      servicos.galoesPrevisto -= galoesConsumidos;
    }

    // 📦 Munição
    if (reabastecedor.fornece.includes("rearmamento") && servicos?.caixasPrevista > 0) {
      console.log("Rearmando: ", unidadeAlvo.nome);
      for (let i = 0; i < unidadeAlvo.armasEmbarcadas?.length; i++) {
        const armaAtual = unidadeAlvo.armasEmbarcadas[i];
        console.log("Arma atual que receberá munição: ", armaAtual);

        const falta = armaAtual.municao - armaAtual.municaoAtual;
        const fornecido = Math.min(falta, servicos.caixasPrevista);

        if (fornecido > 0) {
          animacoes.push({ id: unidadeAlvo.id, tipo: 'caixas', destino: unidadeAlvo.posicao });
        }

        municaoAtualizada[i] += fornecido;
        servicos.caixasPrevista -= fornecido;
      }
    }


    // 🔧 Reparos
    if (reabastecedor.fornece.includes("reparos") && servicos?.pecasPrevista > 0) {
      console.log("Reparando: ",unidadeAlvo.nome);
      const falta = unidadeAlvo.tropas - unidadeAlvo.tropasAtual;
      const tropasReparadas = Math.min(falta, limiteReparosPorUnidade, servicos.pecasPrevista);

      if (tropasReparadas > 0) {
        animacoes.push({ id: unidadeAlvo.id, tipo: 'pecas', destino: unidadeAlvo.posicao });
      }

      tropasAtualizadas += tropasReparadas;
      servicos.pecasPrevista -= tropasReparadas;
    }

   // Atualiza a unidade no campo
    novasUnidades = novasUnidades.map(u => {
      if (u.id !== unidadeAlvo.id) return u;

      const armasOriginais = u.armasEmbarcadas ?? [];
      const armasAtualizadas = armasOriginais.map((arma, i) => ({
        ...arma,
        municaoAtual: municaoAtualizada[i]
      }));

      return {
        ...u,
        combustivelAtual: combustivelAtualizado,
        armasEmbarcadas: armasAtualizadas,
        tropasAtual: tropasAtualizadas
      };
    });

  }

  // Gasto do próprio supridor
  const posicaoFinal = unidadeTemporaria?.posicao ?? reabastecedor.posicao;
  const gasto = consumoDeCombustivel({
    unidade: unidadeSelecionada,
    custoMinimoValidos,
    posicaoFinal
  });
  const combustivelRestante = Math.max(0, unidadeSelecionada.combustivelAtual - gasto);

const novoEstoqueFinal = montarEstoqueFinal(reabastecedor, {
  galoes: (estoqueAtual.galoes ?? 0) - galoesConsumidos,
  caixas: (estoqueAtual.caixas ?? 0) - caixasConsumidas,
  pecas: (estoqueAtual.pecas ?? 0) - pecasConsumidas,
});

  // Atualiza posição e combustivel se o supridor andou até as unidades para oferecer seus serviços
  novasUnidades = novasUnidades.map(u => {
    if (u.id !== reabastecedor.id) return u;
    return {
      ...u,
      jaAgiu: true,
      posicao: posicaoFinal,
      combustivelAtual: combustivelRestante,
      suprimentosDisponiveis: novoEstoqueFinal
    };
  });

  
      // 🧾 Deduz dinheiro do jogador
      const jogador = jogadores.find(j => j.cor === reabastecedor.cor);
      if (jogador) {
        jogador.dinheiro = Math.max(0, jogador.dinheiro - (servicos?.total || 0));
      }

  // ⛽📦 Animações
  const origem = posicaoFinal;
  let delayAcumulado = 0;

animacoes.forEach(({ destino, tipo }, i) => {
  setTimeout(() => {
    dispararSuprimento(origem, destino, tipo);
  }, delayAcumulado);

  // Se for o mesmo destino da anterior, espaça
  const proximo = animacoes[i + 1];
  if (proximo && proximo.destino === destino) {
    delayAcumulado += 150; // delay entre ⛽,🔧  e 📦 da mesma unidade
  }
});


  // Aplicar no estado
  setUnidadesEmCampo(novasUnidades);
  setReabastecimentoEmAndamento(false);
  setPainelUnidadeAberto(false);
  trocarUnidade();
}

// APOIO DE RESUPRIMENTO - RETORNA O ESTOQUE DE ARMAS E MUNIÇÃO DO TRANSPORTADOR
function montarEstoqueFinal(modelo, atualizado) {
  return {
    caixas: atualizado.caixas ?? modelo.suprimentosDisponiveis?.caixas ?? 0,
    galoes: atualizado.galoes ?? modelo.suprimentosDisponiveis?.galoes ?? 0,
    pecas: atualizado.pecas ?? modelo.suprimentosDisponiveis?.pecas ?? 0,
  };
}


// APOIO DE RESUPRIMENTO - EFICIENCIA DO GALÃO DE COMBUSTIVEL
function eficienciaPorBlindagem(classeBlindagem = "leve") {
  if (classeBlindagem === "leve") return 3;
  if (classeBlindagem === "media") return 2;
  return 1; // pesada ou default
}


// ------------------------------------------------------------------------------------------------------------------------------------------------------------------
//                                           FUNÇÕES DE EMBARQUE E DESEMBARQUE
// ------------------------------------------------------------------------------------------------------------------------------------------------------------------  

// EMBARCAR NA UNIDADE
function embarcarNaUnidade(unidade, idTransportador) {
  const transportador = unidadesEmCampo.find(u => u.id === idTransportador);
  if (!transportador || !unidade) return;

  const caminho = [
    { linha: unidadeTemporaria.posicao.linha, coluna: unidadeTemporaria.posicao.coluna },
    { linha: transportador.posicao.linha, coluna: transportador.posicao.coluna }
  ];

  moverUnidadePassoAPasso(caminho, false, () => {
    setTimeout(() => {
      const { linha, coluna } = transportador.posicao;
      const terrenoNome = mapa[linha]?.[coluna];
      const construcao = construcoesEmCampo?.find(
        c => c.posicao.linha === linha && c.posicao.coluna === coluna
      );

      let custoExtra = 0;

      if (construcao) {
        const modeloConstrucao = construcoes.find(c => c.nome === construcao.construcao);
        custoExtra = modeloConstrucao?.movimento ?? 0;
      } else {
        const modeloTerreno = terrenos.find(t => t.nome.toLowerCase() === terrenoNome?.toLowerCase());
        custoExtra = modeloTerreno?.movimento ?? 0;
      }

      const custoEmbarque = 1 + custoExtra;

      const combustivelGasto = combustivelTemporario !== null
        ? (unidade.combustivelAtual - combustivelTemporario + custoEmbarque)
        : custoEmbarque;

      const novaPosicao = { ...transportador.posicao };

      const atualizadoTransportador = {
        ...transportador,
        unidadesTransportadas: [...(transportador.unidadesTransportadas || []), unidade.id],
        jaAgiu: true
      };

      const unidadeAtualizada = {
        ...unidadesEmCampo.find(u => u.id === unidade.id),
        posicao: novaPosicao,
        combustivelAtual: Math.max(0, unidade.combustivelAtual - combustivelGasto),
        embarcadoEm: transportador.id,
        visivel: false,
        jaAgiu: true
      };

      // atualiza só os dois diretamente
      const novasUnidadesBase = unidadesEmCampo.map(u => {
        if (u.id === transportador.id) return atualizadoTransportador;
        if (u.id === unidade.id) return unidadeAtualizada;
        return u;
      });

      // propaga a nova posição da unidade (caso tenha filhos invisíveis)
      const novasUnidades = propagarPosicaoParaEmbarcados({
        unidadesEmCampo: novasUnidadesBase,
        transportadoraId: unidade.id,
        novaPosicao
      });

      setUnidadesEmCampo(novasUnidades);
      setUnidadeSelecionadaId(null);
      setEmbarqueEmAndamento(false);
      limparUnidadeTemporaria();
      limparAreaDeAlcance();
      setEstadoDeSelecao('neutro');
    }, 500);
  });
}

// ------------

// DESEMBARCAR SOMENTE AS UNIDADES FILHAS, CRIANDO OS CLONES NO FINAL PARA SEREM MOVIDOS VIA USE EFFECT 
function desembarcarUnidades(mapaDeDestino) {
  if (!unidadeSelecionada || !mapaDeDestino) return;

  // 🔹 1. Isola apenas as unidades embarcadas com destino definido
  const unidadesTransportadas = (unidadeSelecionada.unidadesTransportadas ?? [])
    .map(id => unidadesEmCampo.find(u => u.id === id))
    .filter(u => u && mapaDeDestino[u.id]);

  console.log("📦 Unidades para Desembarcar:", unidadesTransportadas);

  // 🔹 2. Cálculo da posição e combustível do transportador
  const posicaoInicial = unidadeSelecionada.posicao;
  const posicaoFinal = unidadeTemporaria?.posicao ?? unidadeSelecionada.posicao;
  const gasto = consumoDeCombustivel({
    unidade: unidadeSelecionada,
    custoMinimoValidos,
    posicaoFinal: unidadeTemporaria?.posicao ?? unidadeSelecionada.posicao
  });

const combustivelRestante = Math.max(0, unidadeSelecionada.combustivelAtual - gasto);

  console.log("📍 De:", posicaoInicial, "➡️ Para:", posicaoFinal);
  console.log("⛽️ Consumo:", gasto, "Restante:", combustivelRestante);

  // 🔹 3. Atualiza transportador no campo
  const transportadorAtualizado = {
    ...unidadeSelecionada,
    posicao: posicaoFinal,
    combustivelAtual: combustivelRestante,
    unidadesTransportadas: (unidadeSelecionada.unidadesTransportadas ?? [])
      .filter(id => !unidadesTransportadas.some(u => u.id === id)),
    jaAgiu: true
  };

  setUnidadesEmCampo(prev =>
    prev.map(u => u.id === transportadorAtualizado.id ? transportadorAtualizado : u)
  );

    // 🔹 3.5 Cria os clones visuais antes de mover
  const clonesVisuais = unidadesTransportadas.map(u => ({
    ...JSON.parse(JSON.stringify(u)),
    posicao: { ...posicaoFinal }, // todos começam sobre a fragata
    visivel: true
  }));

  setUnidadesClone(prev => [...prev, ...clonesVisuais]);

  // Atualiza posição do transportador para os filhos
  propagarPosicaoParaEmbarcados({
    unidadesEmCampo,
    unidadeSelecionadaId,
    posicaoFinal
  })

  // Propaga posição para os filhos dos filhos (netos)
setUnidadesEmCampo(prev => {
  let atualizadas = [...prev];

  unidadesTransportadas.forEach(filho => {
    const novaPosicao = mapaDeDestino[filho.id];
    if (!novaPosicao) return;

    const { linha, coluna } = mapaDeDestino[filho.id];

    atualizadas = propagarPosicaoParaEmbarcados({
      unidadesEmCampo: atualizadas,
      transportadoraId: filho.id,
      novaPosicao: { linha, coluna }
    });
  });

  return atualizadas;
});

  // 🔹 4. Dispara fase de animação via useEffect
  setFilhosParaDesembarcar(unidadesTransportadas);
  setDesembarquePontoDePartida(posicaoFinal); // vamos criar isso
  setMapaDesembarquePendentes(mapaDeDestino);
}



  // ANIMAÇÃO DE TIRO
  function limparTirosDepoisDe(ms = 600) {
    setTimeout(() => {
      setTirosEmExecucao([]);
    }, ms);
  }



// Criar Unidade Temporária
function criarUnidadeTemporaria(unidade, custo = 0) {
  if (!unidade) return;
 // console.log("Criando Temporária de : ",unidade);

  setUnidadeTemporaria({
    ...unidade, // copia da Unidade Principal
    posicao: { ...unidade.posicao }, // posição inicial
   // inicioFixo: { ...unidade.posicao }, // pivô
  });

  setPosicaoFixa({ ...unidade.posicao });
  setOrigemTemporaria({ ...unidade.posicao });
  setDestinoTemporario(null);
  setCaminhoTemporario(null);
  setMovimentoTemporario(unidade.movimento);
  setCombustivelTemporario(unidade.combustivelAtual);
  setCustoMovimentoTemporario(custo); // ← agora vem de fora
}


// Criar Unidade Clone para Desembarques
function adicionarUnidadeClone(unidadeClonada) {
  setUnidadesClone(prev => [...prev, unidadeClonada]);
}


// Calcula os caminhos válidos da unidade Selecionada com Area de Movimento colorida pelo exército 
function criarCaminhoComArea(unidade) {
  if (!unidade) return;

  const modeloUnidade = unidades.find(m => m.id === unidade.idUnidade);
    if (!modeloUnidade) {
    console.warn("⚠️ Modelo de unidade não encontrado x para:", unidade);
    return;
  }
  const unidadeCaminho = unidadesEmCampo.find(u => u.id === unidade.id);
  const combustivelDisponivel = unidadeCaminho?.combustivelAtual ?? modeloUnidade.combustivel ?? 0;
  const movimentoMaximo = Math.min(modeloUnidade.movimento, combustivelDisponivel);

 // console.log("Combustivel: ",combustivelDisponivel);
 // console.log("movimentoMAxim: ",movimentoMaximo);
  
  const caminhosComCustos = calcularHexesComCustoOtimizado(
    unidade.posicao,
    movimentoMaximo,
    mapa,
    mapaCompleto,
    construcoes,
    construcoesEmCampo,
    terrenos,
    unidade,
    unidadesEmCampo,
    unidades,
    armas
  );
  //console.log("Voltou caminhos? ", caminhosComCustos);
  
  setCaminhosValidos(caminhosComCustos.caminhos);
  setCustoMinimoValidos(caminhosComCustos.custos);

  const areaDeMovimento = Array.from(caminhosComCustos.caminhos.keys()).map(k => {
    const [linha, coluna] = k.split(',').map(Number);
    return { linha, coluna, cor: unidade.cor };
  });

 // console.log("🟩 Área de movimento:", areaDeMovimento);
  setHexesAlcance(areaDeMovimento);
}

// mover unidade animada usando unidadeTemporaria corretamente, porem apenas para clique de Mouse e local determinado
function moverUnidadePassoAPasso(caminho, limpar = true, aoTerminar = null) {
    // 🛑 Verifica antes de tudo
  if (['moveuParado', 'moveuAndando'].includes(estadoDeSelecao)) {
    console.log("⛔ Já moveu nesta rodada. Ignorando movimentação.");
    return;
  }
const origemChave = `${caminho[0].linha},${caminho[0].coluna}`;
custoMinimoValidos.set(origemChave, 0); // Garante que o ponto inicial tenha custo 0
const unidadeReal = obterUnidadeCompleta(unidadeSelecionadaId, unidades, unidadesEmCampo, armas);
const multiplicadorCombustivel = unidadeReal?.custoCombustivelPorMovimento ?? 1;

// ✅ NOVO BLOQUEIO DE COMBUSTÍVEL INSUFICIENTE
let custoTotal = 0;
for (let i = 1; i < caminho.length; i++) {
  const atual = `${caminho[i].linha},${caminho[i].coluna}`;
  const anterior = `${caminho[i - 1].linha},${caminho[i - 1].coluna}`;
  const custoAtual = custoMinimoValidos.get(atual) ?? 0;
  const custoAnterior = custoMinimoValidos.get(anterior) ?? 0;
  custoTotal += (custoAtual - custoAnterior);
}

const combustivelNecessario = custoTotal * multiplicadorCombustivel;
const combustivelAtual = unidadeReal.combustivelAtual ?? unidadeReal.combustivel ?? 0;

if (combustivelAtual < combustivelNecessario) {
  console.log(`⛔ Combustível insuficiente! Requer ${combustivelNecessario}, disponível ${combustivelAtual}`);
  return;
}

  //console.log("🚶 Unidade começou a mover...");
  if (!unidadeSelecionadaId || caminho.length <= 1) return;
  let custoAteAnterior = 0;

  caminho.forEach((passo, index) => {
    setTimeout(() => {
      setUnidadeTemporaria(prev => {
        if (!prev) return prev;

        const origem = prev.posicao;
        const destino = passo;

        // hexMovimentacao
        const inverterNovo = calcularInverterComBaseEmUltimoPasso(
          prev.inverter ?? false,
          [origem, destino]
        );

        return {
          ...prev,
          posicao: { ...destino },
          inverter: inverterNovo          
        };
      });

      if (index > 0) {
        const chave = `${passo.linha},${passo.coluna}`;
        const custoAteAqui = custoMinimoValidos.get(chave) ?? 0;

        const gastoAgora = custoAteAqui - custoAteAnterior;

        setMovimentoTemporario(prev => Math.max(0, (prev ?? 0) - gastoAgora));
        setCombustivelTemporario(prev => Math.max(0, (prev ?? 0) - gastoAgora * multiplicadorCombustivel));


        custoAteAnterior = custoAteAqui;
      }

      // Define o proximo Passo do Estado
      if (index === caminho.length - 1) {
        if (caminho.length === 1) {
          setEstadoDeSelecao('moveuParado');
        } else {
          setEstadoDeSelecao('moveuAndando');
        }
      }
    }, index * 150);
  });

  // Limpar seleções depois que terminar
  if (limpar) {
      setTimeout(() => {
      setUnidadeSelecionadaId(null);
      setHexesAlcance([]);
      setCaminhosValidos(new Map());
    }, caminho.length * 150);
  }

  // Chama função depois que terminar
  if (aoTerminar) {
    setTimeout(() => {
      aoTerminar();
    }, caminho.length * 150);
  }
}


// mover clone passo a passo
function moverClonePassoAPasso(cloneId, caminho, delayBase = 0, aoTerminar = null) {
 //console.log("📦 Clones ativos:", unidadesClone);
// console.log("🚶 Tentando mover clone com id:", clone.id);
  caminho.forEach((passo, index) => {
    setTimeout(() => {
      setUnidadesClone(prev =>
        prev.map(u =>
          u.id === cloneId
            ? {
                ...u,
                posicao: { ...passo },
                inverter: calcularInverterComBaseEmUltimoPasso(
                  u.inverter ?? false,
                  [u.posicao, passo]
                )
              }
            : u
        )
      );
    }, index * 150 + delayBase);
  });

  if (aoTerminar) {
    setTimeout(aoTerminar, caminho.length * 150 + delayBase);
  }
}


// Confirma o movimento mas se tiver alvos detectados avança para a próxima etapa
function confirmarMovimentoFinal() { 
  const ocupante = unidadeNoHex(unidadeTemporaria.posicao.linha, unidadeTemporaria.posicao.coluna, unidadesEmCampo,{
                incluirModelo: true,
                unidadesBlueprint: unidades
              });
if (ocupante && ocupante.id !== unidadeSelecionadaId) {
  console.log("⛔ Hex de destino está ocupado por outra unidade:", ocupante.nome);
  return;
}
 
  setDirigindo(false);
  if (!caminhoTemporario || !unidadeSelecionadaId || !unidadeTemporaria){
    console.log("🎯 Alvos não encontrados");
     return;
  }

// Busca a lista de alvos salva no Use Effect
  if (listaAlvos.length > 0) {
    console.log("🎯 Alvos encontrados! avançando automaticamente para o ataque"); 
    avancarEstado();
    return;
  }

  // 👇 Fallback se nenhum alvo for detectado
  console.log("🎯 Sem alvos, escolha o Forçar Movimento Final!");  
}

// FORÇAR MOVIMENTO
function forcarMovimentoFinal() {
  const transportador = unidadesEmCampo.find(u => u.id === unidadeSelecionadaId);
  const unidadesTransportadas = getUnidadesTransportadasRecursivamente(unidadesEmCampo, transportador);

  // Verifica se tem uniddes no Hex
  const ocupante = unidadeNoHex(unidadeTemporaria.posicao.linha, unidadeTemporaria.posicao.coluna, unidadesEmCampo,{
                incluirModelo: true,
                unidadesBlueprint: unidades
              });

  // Impede de Mover para um Hex Ocupado por alguem
if (ocupante && ocupante.id !== unidadeSelecionadaId) {
  console.log("⛔ Hex de destino está ocupado por outra unidade:", ocupante.nome);
  return;
}

// Cancela o movimento se essas variaveis não estiverem presentes
if (!caminhoTemporario || !unidadeSelecionadaId || !unidadeTemporaria) return;

  // Atualiza Posição da Unidade em Campo
  setUnidadesEmCampo(prev =>
  propagarPosicaoParaEmbarcados({
    unidadesEmCampo: prev.map(u => {
      if (u.id === unidadeSelecionadaId) {
        return {
          ...u,
          posicao: { ...unidadeTemporaria.posicao },
          combustivelAtual: combustivelTemporario ?? u.combustivelAtual,
          movimento: unidadeModeloSelecionada ? unidadeModeloSelecionada.movimento : u.movimento,
          inverter: unidadeTemporaria.inverter,
          jaAgiu: true
        };
      }
      return u;
    }),
    transportadoraId: unidadeSelecionadaId,
    novaPosicao: unidadeTemporaria.posicao
  })
);

  // Limpa Variaveis usadas
  limparUnidadeTemporaria();
  limparAreaDeAlcance();
  limparAlvos();
  salvarPartidaNoLocalStorage();
  trocarUnidade();
}


// Cancela o movimento
function cancelarMovimentoFinal() {
  setDirigindo(true);
  
  console.log("Unidade Cancelou o movimento");
  const estadoAnterior = estadoDeSelecao; // ✅ salva antes
  voltarEstado(); // ⬅️ muda o estado aqui

  if (!origemTemporaria || !unidadeSelecionadaId) return;

  // Voltar a unidade pra origem no campo real
  if (estadoAnterior  === 'moveuParado' || estadoAnterior  === 'moveuAndando') {
  setUnidadesEmCampo(prev =>
    prev.map(u => {
      if (u.id === unidadeSelecionadaId) {
        return {
          ...u,
          posicao: { ...origemTemporaria },
          movimento: unidadeModeloSelecionada ? unidadeModeloSelecionada.movimento : u.movimento
        };
      }
      return u;
    })
  );
};

  // Limpar os temporários
  limparUnidadeTemporaria();


  const unidade = unidadesEmCampo.find(u => u.id === unidadeSelecionadaId);
  if (unidade) {
    const posChave = `${unidade.posicao.linha},${unidade.posicao.coluna}`;
    const custo = custoMinimoValidos.get(posChave) ?? 0;
    criarUnidadeTemporaria(unidade, custo);
    criarCaminhoComArea(unidade);
    setEstadoDeSelecao('selecionado');
    setUnidadeSelecionadaId(unidade.id);
  }
  
  console.log("Movimento desfeito");

}

//MOVER NO MESMO LUGAR
function handleMoverNoMesmoLugar() {
  moverNoMesmoLugar(unidadeSelecionada);
}

function moverNoMesmoLugar(unidade) {
  criarUnidadeTemporaria(unidade, 0); // custo 0
  setDestinoTemporario({ ...unidade.posicao });
  setCaminhoTemporario([{ ...unidade.posicao }]);
  setEstadoDeSelecao('moveuParado');
  criarCaminhoComArea(unidade);
  console.log("Unidade clicou em si mesma");
}


// MOVER COM arrow key do teclado (up,down,left,right)
function moverUnidadePorSeta(direcao) {
  if (!dirigindo) return;
  if (
    !['selecionado', 'movimentando'].includes(estadoDeSelecao) ||
    !unidadeSelecionadaId ||
    !unidadeTemporaria ||
    !posicaoFixa
  ) return;

  const delta = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1]
  }[direcao];
  if (!delta) return;

  const novaLinha = unidadeTemporaria.posicao.linha + delta[0];
  const novaColuna = unidadeTemporaria.posicao.coluna + delta[1];
  const chave = `${novaLinha},${novaColuna}`;
  const novoCaminho = caminhosValidos.get(chave);
  const custoDestino = custoMinimoValidos.get(chave);
  const chaveOrigem = `${posicaoFixa.linha},${posicaoFixa.coluna}`;
  const custoOrigem = custoMinimoValidos.get(chaveOrigem);

  if (!novoCaminho || custoDestino === undefined || custoOrigem === undefined) return;

  const gasto = Math.max(0, custoDestino - custoOrigem);

  const unidadeReal = obterUnidadeCompleta(unidadeSelecionadaId, unidades, unidadesEmCampo, armas);
  const multiplicador = unidadeReal?.custoCombustivelPorMovimento ?? 1;

  const gastoFinal = gasto * multiplicador;
  const combustivelBase = unidadeReal.combustivelAtual ?? 0;
  const movimentoBase = unidadeReal.movimento ?? 0;

  const novoCombustivel = Math.max(0, combustivelBase - gastoFinal);
  const novoMovimento = Math.max(0, movimentoBase - gasto);

  const novoDestino = { linha: novaLinha, coluna: novaColuna };
  const inverterNovo = calcularInverterComBaseEmUltimoPasso(
    unidadeTemporaria.inverter ?? false,
    [unidadeTemporaria.posicao, novoDestino]
  );

  setUnidadeTemporaria(prev => ({
    ...prev,
    posicao: novoDestino,
    inverter: inverterNovo
  }));

  setDestinoTemporario(novoDestino);
  setCaminhoTemporario(novoCaminho);
  setCombustivelTemporario(novoCombustivel);
  setMovimentoTemporario(novoMovimento);
  setCustoMovimentoTemporario(custoDestino);

  centralizarCamera(novaLinha, novaColuna);
  setEstadoDeSelecao('movimentando');
}



   /*console.log("🔥 Atacante recebido:", atacante);
   console.log("🔥 Defensor recebido:", defensor);
   console.log("🔥 Informações do Alvo Selecionado:", alvoSelecionado);
   console.log("🔧 Setup para enviar:", setupCombate); */

  // Disparar Armas!
function confirmarAtaqueFinal(atacante, defensor, alvoSelecionado) {
  if (!atacante || !defensor) return;

  const resultado = resolverCombate({
    atacante,
    defensor,
    alvoSelecionado,
    terrenos,
    terrenosPrecisao,
    mapa,
    mapaCompleto,
    construcoes,
    construcoesEmCampo,
    setup: setupCombate
  });

  if (!resultado) {
    console.log("⚠️ Combate cancelado: sem arma válida ou sem entrada na matriz.");
    return;
  }

  setResultadoDoCombate(resultado);
  setPainelResultadoVisivel(true);
  setEstadoDeSelecao('atacando');

  // 1️⃣ Dispara ataque visual imediato
  if (resultado.armaUsadaNoAtaque) {
    console.log("🎯 Disparando ataque", resultado.armaUsadaNoAtaque?.arma, "por", atacante.nome, atacante.cor);
    dispararTiro(atacante, defensor, resultado.armaUsadaNoAtaque?.arma, 'atacante');
  }

  // 2️⃣ Dispara resposta da defesa após pequeno atraso
  if (resultado.armaUsadaNaDefesa) {
    setTimeout(() => {
      console.log("🎯 Disparando defesa", resultado.armaUsadaNaDefesa?.arma, "por", defensor.nome, defensor.cor);
      dispararTiro(defensor, atacante, resultado.armaUsadaNaDefesa?.arma, 'defensor');
    }, 200);
  }

  // 3️⃣ Após tempo total da animação, aplica o resultado do combate
  setTimeout(() => {
    const transportadorA = unidadesEmCampo.find(u => u.id === atacante.id);
    const transportadorD = unidadesEmCampo.find(u => u.id === defensor.id);

    const transportadosA = getUnidadesTransportadasRecursivamente(unidadesEmCampo, transportadorA);
    const transportadosD = getUnidadesTransportadasRecursivamente(unidadesEmCampo, transportadorD);

    const taxaA = atacante.tropasAtual > 0 ? resultado.tropasAtual_A / atacante.tropasAtual : 0;
    const taxaD = defensor.tropasAtual > 0 ? resultado.tropasAtual_D / defensor.tropasAtual : 0;

    setUnidadesEmCampo(prev => {
      const atualizadas = prev.map(u => {
        if (u.id === atacante.id) {
          const novaMuni = { ...u.municaoAtual };
          if (resultado.atacanteGastaMunição && resultado.armaUsadaNoAtaque) {
            const nomeArma = resultado.armaUsadaNoAtaque;
            const muniRestante = novaMuni[nomeArma] ?? 0;
            novaMuni[nomeArma] = Math.max(0, muniRestante - 1);
          }

          return {
            ...u,
            posicao: unidadeTemporaria?.posicao ?? u.posicao,
            combustivelAtual: combustivelTemporario ?? u.combustivelAtual,
            movimento: unidadeModeloSelecionada?.movimento ?? u.movimento,
            inverter: inverterPara(unidadeTemporaria?.posicao ?? atacante.posicao, defensor.posicao),
            tropasAtual: resultado.tropasAtual_A,
            armasEmbarcadas: u.armasEmbarcadas.map(a => {
              if (resultado.atacanteGastaMunição && a.nome === resultado.armaUsadaNoAtaque?.arma) {
                return {
                  ...a,
                  municaoAtual: Math.max(0, (a.municaoAtual ?? a.municao ?? 0) - 1)
                };
              }
              return a;
            }),
            jaAgiu: true,
            explodindo: resultado.tropasAtual_A <= 0
          };
        }

        if (u.id === defensor.id) {
          const novaMuni = { ...u.municaoAtual };
          if (resultado.defensorGastaMunição && resultado.armaUsadaNaDefesa) {
            const nomeArma = resultado.armaUsadaNaDefesa;
            const muniRestante = novaMuni[nomeArma] ?? 0;
            novaMuni[nomeArma] = Math.max(0, muniRestante - 1);
          }

          return {
            ...u,
            tropasAtual: resultado.tropasAtual_D,
            explodindo: resultado.tropasAtual_D <= 0,
            inverter: inverterPara(defensor.posicao, atacante.posicao),
            armasEmbarcadas: u.armasEmbarcadas.map(a => {
              if (resultado.defensorGastaMunição && a.nome === resultado.armaUsadaNaDefesa?.arma) {
                return {
                  ...a,
                  municaoAtual: Math.max(0, (a.municaoAtual ?? a.municao ?? 0) - 1)
                };
              }
              return a;
            }),
          };
        }

        return u;
      });

      const atualizadasFinal1 = propagarPosicaoParaEmbarcados({
        unidadesEmCampo: atualizadas,
        transportadoraId: atacante.id,
        novaPosicao: unidadeTemporaria?.posicao ?? atacante.posicao,
        taxaDePerda: taxaA,
        tropasTransportadora: resultado.tropasAtual_A
      });

      const atualizadasFinal2 = propagarPosicaoParaEmbarcados({
        unidadesEmCampo: atualizadasFinal1,
        transportadoraId: defensor.id,
        novaPosicao: defensor.posicao,
        taxaDePerda: taxaD,
        tropasTransportadora: resultado.tropasAtual_D
      });

      return atualizadasFinal2;
    });

    // 💥 limpa os tiros visuais após tempo padrão
    limparTirosDepoisDe(900);

    // ☠️ remove unidades explodidas após o efeito visual
    setTimeout(() => {
      setUnidadesEmCampo(prev => prev.filter(u => !u.explodindo));
    }, 600);

    salvarPartidaNoLocalStorage();
    limparTudo();
  }, 500); // ⏱ espera total da animação de impacto
}


function capturarConstrucao() {
  if (!unidadeSelecionada || !unidadeTemporaria) return;

  const { linha, coluna } = unidadeTemporaria.posicao ?? unidadeSelecionada.posicao;

  const alvoAvaliado = construcoesEmCampo.find(
    c => c.posicao.linha === linha && c.posicao.coluna === coluna
  );

  const alvo = obterConstrucaoCompleta(
    alvoAvaliado.id,
    construcoes,
    mapaCompleto.construcoes,
    construcoesEmCampo
  );

  console.log("Alvo a Capturar ou Reparar: ", alvo);
  if (!alvo) return;

  const minhaCor = unidadeSelecionada.cor;
  const novaPosicao = unidadeTemporaria?.posicao ?? unidadeSelecionada.posicao;

  const gasto = consumoDeCombustivel({
    unidade: unidadeSelecionada,
    custoMinimoValidos,
    posicaoFinal: novaPosicao
  });

  const combustivelRestante = Math.max(0, unidadeSelecionada.combustivelAtual - gasto);

  const unidadeAtualizada = {
    ...unidadesEmCampo.find(u => u.id === unidadeSelecionada.id),
    posicao: novaPosicao,
    combustivelAtual: combustivelRestante,
    jaAgiu: true
  };

  const tropas = unidadeSelecionada.tropasAtual ?? 0;

  const mesmoTime = alvo.controladoPor === minhaCor;
  const neutraOuInimiga = alvo.controladoPor === 'neutro' || alvo.controladoPor !== minhaCor;

  const capturaMax = alvo.capturaMaxima ?? alvo.captura ?? 0;

  let novoControlador = alvo.controladoPor;
  let novoValor = alvo.capturaAtual;

  if (mesmoTime && alvo.capturaAtual < capturaMax) {
    novoValor = Math.min(alvo.capturaAtual + tropas, capturaMax);
  }

  if (neutraOuInimiga) {
    const valorTemp = alvo.capturaAtual - tropas;
    if (valorTemp <= 0) {
      novoControlador = minhaCor;
      novoValor = capturaMax;
    } else {
      novoValor = valorTemp;
    }
  }

  // ⬆️ Atualiza no estado (VERSÃO ENXUTA no SAVE)
  setConstrucoesEmCampo(prev =>
    prev.map(c =>
      c.posicao.linha === linha && c.posicao.coluna === coluna
        ? {
            id: alvo.id,
            idConstrucao: alvo.idConstrucao,
            idConstrucaoMapa: alvo.idConstrucaoMapa,
            construcao: alvo.construcao,
            posicao: alvo.posicao,
            controladoPor: novoControlador,
            capturaAtual: novoValor,
            ...(alvo.suprimentosDisponiveis && {
              estoqueAtual: {
                galoes: alvo.suprimentosDisponiveis.galoes,
                caixas: alvo.suprimentosDisponiveis.caixas,
                pecas: alvo.suprimentosDisponiveis.pecas
              }
            })
          }
        : c
    )
  );

  setUnidadesEmCampo(prev =>
    prev.map(u => (u.id === unidadeSelecionada.id ? unidadeAtualizada : u))
  );

  // ✅ Finaliza captura (com delay de 100ms)
  setTimeout(() => {
    setUnidadeSelecionadaId(null);
    limparUnidadeTemporaria();
    limparAreaDeAlcance();
    setPainelUnidadeAberto(false);
    setCapturaEmAndamento(false);
    setEstadoDeSelecao('neutro');
  }, 100);
}


  // ---------------------------------------------------------------------------------------------------------------------------------------------- //
//                                             FUNÇÕES PARA ANIMAÇÕES
// ---------------------------------------------------------------------------------------------------------------------------------------------- //

  function dispararTiro(origemUnidade, destinoUnidade, nomeArma, lado = 'atacante',corDisparo = 'white' ) {
    if (!origemUnidade?.posicao || !destinoUnidade?.posicao) return;
  console.log("Nome da Arma: ",nomeArma);
    // Inverte o sprite de tiro?
    const getCentroDoHex = (linha, coluna) => {
      const x = (coluna * 52 + (linha % 2 === 0 ? 0 : 26) + 40) * zoom;
      const y = (linha * 45 + 40) * zoom; // 45 é espaçamento, 60 é altura real
      return { x, y };
    };

    const pontoOrigem = getCentroDoHex(origemUnidade.posicao.linha, origemUnidade.posicao.coluna, 1);
    const pontoDestino = getCentroDoHex(destinoUnidade.posicao.linha, destinoUnidade.posicao.coluna, 1);
    const isEsquerda = pontoDestino.x < pontoOrigem.x;

      // 🛑 BLOQUEIA armas sem efeito visual
  if (
    (typeof nomeArma === 'string' && nomeArma === 'Nenhuma') ||
    (typeof nomeArma === 'object' && nomeArma?.arma === 'Nenhuma')
  ) {
    console.log(`🚫 Ignorando disparo com arma "${nomeArma?.arma || nomeArma}"`);
    return;
  }
  
  const nome = typeof nomeArma === 'string' ? nomeArma : nomeArma?.arma ?? '';

  // Busca no armas.json pelo nome
  const dadosDaArma = armas.find(a => a.arma === nome);
  console.log("Dados da Arma: ",dadosDaArma);
  
  // Se não encontrar, loga e sai
  if (!dadosDaArma || !dadosDaArma.visual) {
    console.warn("⚠️ Arma não encontrada ou sem visual:", nome);
    return;
  }
  
  const visual = dadosDaArma.visual;
  
    const novoTiro = {
      id: `${lado}-${Date.now()}-${Math.random()}`,
      origem: origemUnidade.posicao,
      destino: destinoUnidade.posicao,
      modo: visual.modo,
      emoji: visual.emoji,
      cor: corDisparo,
      inverter: isEsquerda,
      lado
    };
  
    console.log("🧠 tirosEmExecucao", tirosEmExecucao);
    setTirosEmExecucao(prev => [...prev, novoTiro]);
  
    setTimeout(() => {
      setTirosEmExecucao(prev => prev.filter(t => t.id !== novoTiro.id));
    }, 600);
  }
  

  
  
  
// Funções auxiliares de desenho
function calcularTop(posicao) {
  const alturaHexagono = 45; // altura entre hexágonos
  return posicao.linha * alturaHexagono + 20; 
}

function calcularLeft(posicao) { 
  const larguraHexagono = 52; // largura entre hexágonos
  const offset = posicao.linha % 2 === 0 ? 0 : 26; // deslocamento de linha ímpar
  return posicao.coluna * larguraHexagono + offset + 26; // +26 pra centralizar o disparo
}


function calcularDirecao(origem, destino) {
  const dx = destino.coluna - origem.coluna;
  const dy = destino.linha - origem.linha;
  const angulo = Math.atan2(dy, dx) * (180 / Math.PI);
  return `rotate(${angulo}deg)`;
}

function gerarPathParabolicoCurvado(origem, destino, magnitude = 80) {
  const x1 = origem.x;
  const y1 = origem.y;
  const x2 = destino.x;
  const y2 = destino.y;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const normalX = -dy / dist;
  const normalY = dx / dist;

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  const invert = dx < 0 ? 1 : -1;

  const ctrlX = midX + normalX * magnitude * invert;
  const ctrlY = midY + normalY * magnitude * invert;

  return `path("M0,0 Q${ctrlX - x1},${ctrlY - y1} ${x2 - x1},${y2 - y1}")`;
}



  // ------------------------------------------------------------------------------------------------------------------------------------------------------------------
  //                                            ÁREA DE COMPONENTES
  //                                            TABULEIRO, HEX, CONSTRUÇÃO, UNIDADES
  // ------------------------------------------------------------------------------------------------------------------------------------------------------------------

  return (
    <>
     <div className="layer-setas">
        {alvoSelecionado && estadoDeSelecao !== "atacando" && (
          <SetaDeAtaque
            atacante={unidadeSelecionada}
            alvo={alvoSelecionado}
            modo={alvoSelecionado?.setupAtacante?.arma.visual?.modo ?? 'reta'}
            origem={unidadeTemporaria?.posicao ?? unidadeSelecionada.posicao}
            destino={alvoSelecionado.posicao}
            zoom={zoom}
          />
        )}
          {(estadoDeSelecao === 'fundindo' || estadoDeSelecao === 'fundindoAndando') &&
            candidatosSelecionados.map(candidato => (
              <SetaDeFusao
                key={candidato.id}
                origem={candidato.posicao}
                destino={unidadeTemporaria.posicao ?? unidadeSelecionada.posicao}
                zoom={zoom}
                modo="reto"
              />
          ))}
      </div>

      <div className="tabuleiro" style={{transform: `scale(${zoom})`, transformOrigin: 'top left',}}>
      {/* TABULEIRO COM HEXTILES*/}
      {mapa.map((linha, i) =>
        linha.map((tipo, j) => {
           const chave = `${i},${j}`;
          return (          
            <HexTile 
              key={chave} 
              tipo={tipo} 
              linha={i} 
              coluna={j}          
              estadoDeSelecao={estadoDeSelecao}   
              destacado={alcanceSet.has(`${i},${j}`)}
              corExercito={unidadesEmCampo.find(u => u.id === unidadeSelecionadaId)?.cor || "branco"}   
               corAmeaca={
                  hexesAmeaca.has(`${i},${j}`)
                    ? (() => {
                        const tipo = hexesAmeaca.get(`${i},${j}`);
                        const base = corHexRGBA(unidadeConsultada?.cor); // usa a cor da unidade ameaçadora
                        if (tipo === 'movimento') return base.replace('0.4', '0.6');
                        if (tipo === 'alcance') return base.replace('0.4', '0.8');
                        return 'rgba(255, 128, 0, 0.6)'; // combinado
                      })()
                    : null
                }
              onClick={(linha, coluna) => {
                console.log("Meu estado de Seleção Anterior: ", estadoDeSelecao);
                  if (estadoDeSelecao === "moveuParado" || estadoDeSelecao === "moveuAndando") {
                      console.log("🚫 Jogador tentou mover após ter movido. Ação ignorada.");
                      return;
                    }
                  if (destinoTemporario) return; // 🚫 Ignora clique enquanto painel estiver aberto

                  if (!unidadeSelecionada) {
                    setCoordenadaSelecionada({ linha, coluna });
                    return;
                  }
                                                   
                    const chaveDestino = `${linha},${coluna}`;
                    const caminho = caminhosValidos.get(chaveDestino);
                    const custo = custoMinimoValidos.get(chaveDestino);

                    if (!caminho) return;

                    criarUnidadeTemporaria(unidadeSelecionada, custo);
                    setDestinoTemporario({linha, coluna });
                    setCaminhoTemporario(caminho);

                    
                   moverUnidadePassoAPasso(caminho, false, () => {
                      // setEstadoDeSelecao(caminho.length > 1 ? 'moveuAndando' : 'moveuParado');
                   }); 
                  
                }}


            />
          );
        })
      )}

       {/* Disparando as bolinhas no mapa */}
        {tirosEmExecucao
        .filter(t => t.emoji !== null)
        .map(tiro => {
          const topOrigem = calcularTop(tiro.origem);
          const leftOrigem = calcularLeft(tiro.origem);
          const topDestino = calcularTop(tiro.destino);
          const leftDestino = calcularLeft(tiro.destino);
          const deltaX = leftDestino - leftOrigem;
          const deltaY = topDestino - topOrigem;
          //arco de parábola
          const dx = leftDestino - leftOrigem;
          const dy = topDestino - topOrigem;
          //const path = `path("M0,0 Q${dx / 2},${dy - 50} ${dx},${dy}")`;  // funcional anterior

          const pontoOrigem = { x: leftOrigem, y: topOrigem };
          const pontoDestino = { x: leftDestino, y: topDestino };
          const path = gerarPathParabolicoCurvado(pontoOrigem, pontoDestino);

         
          return (
            
        <div
          key={tiro.id}
          className="tiro-container"          
           style={{
            position: 'absolute',
            top: `${topOrigem}px`,
            left: `${leftOrigem}px`,
              ...(tiro.modo === 'reta'              
              ? {
                  width: '28px',
                  height: '28px',
                  transform: `translate(${deltaX}px, ${deltaY}px) ${tiro.inverter ? 'scaleX(-1)' : 'scaleX(1)'}`,
                  animation: 'voarReto 0.4s linear forwards'
                }
              : {
                  offsetPath: path,
                  offsetDistance: '0%',
                  offsetRotate: 'auto',
                  width: '28px',
                  height: '28px',
                  animation: 'voarParabolico 0.6s linear forwards',
                  transform: tiro.inverter ? 'scaleX(-1)' : 'scaleX(1)'
                }),
            pointerEvents: 'none',
            zIndex: 999
          }}
        >
          <div
            style={{
              backgroundColor: tiro.cor || 'white',
              width: '100%',
              height: '100%',
              transform: tiro.inverter ? 'scaleX(-1)' : 'scaleX(1)',
              WebkitMaskImage: `url(/img/municao/${tiro.emoji})`,
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskSize: 'contain',
              WebkitMaskPosition: 'center',
              maskImage: `url(/img/municao/${tiro.emoji})`,
              maskRepeat: 'no-repeat',
              maskSize: 'contain',
              maskPosition: 'center'
            }}
          />
          <img
            src={`/img/municao/${tiro.emoji}`}
            alt="tiro"
            style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              opacity: 0.8,
              pointerEvents: 'none',
              transform: tiro.inverter ? 'scaleX(-1)' : 'scaleX(1)'
            }}
          />
        </div>
        );
      })}

       {/* Enviando Caixinhas para Abastecer */}
          {suprimentosEmExecucao.map(sup => {
            const topOrigem = calcularTop(sup.origem);
            const leftOrigem = calcularLeft(sup.origem);
            const topDestino = calcularTop(sup.destino);
            const leftDestino = calcularLeft(sup.destino);

            const dx = leftDestino - leftOrigem;
            const dy = topDestino - topOrigem;

           const emoji = {
              galoes: '⛽',
              pecas: '🔧',
              caixas: '📦'
            }[sup.tipo] || '❓';


            return (
              <div
                key={sup.id}
                style={{
                  position: 'absolute',
                  top: `${topOrigem}px`,
                  left: `${leftOrigem}px`,
                  fontSize: '18px',
                  animation: 'voarReto 0.5s ease-out forwards',
                  transform: `translate(${dx}px, ${dy}px)`,
                  pointerEvents: 'none',
                  zIndex: 999
                }}
              >
                {emoji}
              </div>
            );
          })}


{/* ------------------------------------------------------------------------------------------------------------------------------------------------------------------
  //        🧱🧱🧱🧱                       🧱🧱🧱🧱             CONSTRUÇÕES EM CAMPO            🧱🧱🧱🧱            🧱🧱🧱🧱
  // ------------------------------------------------------------------------------------------------------------------------------------------------------------------ */}
        {construcoesEmCampo.map((c, idx) => {
          const construcaoCompleta = obterConstrucaoCompleta(
            c.id,
            construcoes,
            mapaCompleto.construcoes,
            construcoesEmCampo
          );

          if (!construcaoCompleta) return null;

          return (
            <Construcao 
                key={`c-${construcaoCompleta.posicao.linha},${construcaoCompleta.posicao.coluna}`} 
                // ⬇️ aqui está o pulo do gato
                tipo={
                  construcaoCompleta.construcao ||   // nome vindo do save / mapa (ex: "HQ")
                  construcaoCompleta.modelo   ||     // fallback se blueprint usar "modelo"
                  construcaoCompleta.nome           // fallback extra se vier como "nome"
                }
                linha={construcaoCompleta.posicao.linha}
                coluna={construcaoCompleta.posicao.coluna}
                cor={construcaoCompleta.controladoPor}
                construcao={construcaoCompleta}
                onClick={(linha, coluna) => {
                console.log("Meu estado de Seleção Anterior: ", estadoDeSelecao);
                if (estadoDeSelecao === "moveuParado" || estadoDeSelecao === "moveuAndando") {
                  console.log("🚫 Jogador tentou mover para outra construção após ter movido. Ação ignorada.");
                  return;
                }

                if (estadoDeSelecao === 'neutro') {
                  setConstrucaoSelecionada(construcaoCompleta); // 🟢 Usa diretamente a construção mesclada
                  setTerrenoSelecionado(null);
                  setCoordenadaSelecionada({ linha, coluna });
                  return;
                }

                if (
                  unidadeSelecionada &&
                  ['selecionado', 'movimentando', 'moveuParado', 'moveuAndando'].includes(estadoDeSelecao)
                ) {
                  const chaveDestino = `${linha},${coluna}`;
                  const caminho = caminhosValidos.get(chaveDestino);
                  const custo = custoMinimoValidos.get(chaveDestino);

                  if (!caminho) return;

                  criarUnidadeTemporaria(unidadeSelecionada, custo);
                  setDestinoTemporario({ linha, coluna });
                  setCaminhoTemporario(caminho);

                  moverUnidadePassoAPasso(caminho, false);
                }
              }}
            />
          );
        })}


{/* ------------------------------------------------------------------------------------------------------------------------------------------------------------------
  //        🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖            UNIDADES EM CAMPO            🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖🪖
  // ------------------------------------------------------------------------------------------------------------------------------------------------------------------ */}    

      {unidadesEmCampo
        .filter(unidade => unidade.visivel !== false) // <- filtra embarcados e ocultos
        //.filter(unidade => unidade.visivelPara === undefined || unidade.visivelPara === "todos" || unidade.visivelPara === jogadorDaVez)
      .map((unidade, index) => (   
        // UNIDADES EM CAMPO
        <Unidade 
          key={`u-${unidade.id}`}
          unidade={obterUnidadeCompleta(unidade.id, unidades, unidadesEmCampo, armas)}
          unidadeBlueprint={unidades.find(u => u.id === unidade.idUnidade)}
          unidadesEmCampo={unidadesEmCampo}
          armas={armas}
          cor={unidade.cor}
          jogadorDaVez={jogadorDaVez}
          posicaoInicial={unidade.posicao}
          clicado={unidadeSelecionadaId === unidade.id} 
          posicao={
            (unidadesClone.find(clone => clone.id === unidade.id)?.posicao)
            ?? (unidade.id === unidadeSelecionadaId && unidadeTemporaria
              ? unidadeTemporaria.posicao
              : unidade.posicao)
          }
          inverter={
            unidadesClone.find(clone => clone.id === unidade.id)?.inverter
            ?? (unidade.id === unidadeSelecionadaId && unidadeTemporaria
              ? unidadeTemporaria.inverter
              : unidade.inverter)
          }
  
          onClick={() => {
              console.log("Cliquei na Unidade");
              tocarSom('/sounds/click.mp3');

               // 🚫 Se já começou a movimentar, não pode clicar em unidade até terminar Mover/Cancelar
              if (destinoTemporario) {               
                console.log("Unidade está andando...");
                return;
              } 

              // Proteção: se já estou com uma unidade minha selecionada, não posso clicar em outra
              if (
                unidadeSelecionadaId &&
                unidadeSelecionadaId !== unidade.id &&
                estadoDeSelecao !== 'neutro'
              ) {
                console.log("🔒 Já estou com outra unidade selecionada. Ignorando clique.");
                return;
              }

              // Retorna TRUE se a cor da unidade for a cor de quem está joando
              const minhaUnidade = unidade.cor === jogadorDaVez;
              if (!minhaUnidade) {
                if (estadoDeSelecao !== 'neutro') return; // ⛔ Só pode inspecionar inimigo no neutro
                // 🔎 Se for inimigo ou unidade de outro jogador:
                
                setUnidadeSelecionadaId(null); // 🔵 Ninguém selecionado para mover
                setUnidadeConsultadaId(unidade.id); // 🔍 Unidade em modo consulta
                setPainelUnidadeAberto(true);
                limparAreaDeAlcance();
                limparUnidadeTemporaria();
                setEstadoDeSelecao('neutro');
                console.log("Cliquei no Oponente");

                /*console.log("🧪 Unidade inimiga clicada:", unidade);
                console.log("🧪 Armas embarcadas:", unidade.armasEmbarcadas);
                console.log("🧪 Modelo da unidade:", unidades.find(m => m.id === unidade.idUnidade));*/

                const area = calcularAreaDeAmeaca(
                  unidade,          // unidade inimiga em campo
                  mapa,             // matriz de terrenos
                  terrenos,         // modelos de terreno
                  unidadesEmCampo,  // <-- 4º: unidades em campo
                  unidades,         // <-- 5º: blueprint de unidades
                  construcoes,      // <-- 6º: blueprint de construções
                  construcoesEmCampo, // 7º: construções em campo
                  mapaCompleto,     // 8º: mapa completo
                  armas             // 9º: tabela de armas
                );
                setHexesAmeaca(area);
                 console.log("🔴 Área de ameaça calculada:", Array.from(area.entries()));
                return; // ⛔ PARA AQUI, não faz nada além de abrir painel
              }

              // limpa a ameaça se a unidade for sua
              limparAreaDeAlcance();

              if (estadoDeSelecao === 'neutro') {
                // 🎯 Estado inicial: jogador clicou numa unidade para ativar
                console.log("Unidade Ativada");
                setDirigindo(true); // agora você pode usar setas
                // Proteção: se a unidade já agiu, só abre o Painel pra consulta
                  if (unidade.jaAgiu) {
                  // ✅ Se a unidade já agiu, apenas abre o painel para consulta
                  setPainelUnidadeAberto(true);
                  setUnidadeSelecionadaId(null);
                  setUnidadeConsultadaId(unidade.id);

                  // Só limpa movimentação, NÃO limpa a unidadeSelecionadaId
                  limparUnidadeTemporaria();
                  limparAreaDeAlcance();
                  setEstadoDeSelecao('neutro'); // ← libera o clique livre de novo
                  console.log("Unidade já Agiu");

                  return;
                  }

                  // Seleciona a unidade
                  setUnidadeSelecionadaId(unidade.id);
                  criarCaminhoComArea(unidade);
                  criarUnidadeTemporaria(unidade);
                  setPainelUnidadeAberto(true);
                  setEstadoDeSelecao('selecionado');
                
              } else if ((estadoDeSelecao === 'selecionando' || estadoDeSelecao === 'selecionado') && unidadeSelecionadaId === unidade.id) {
                console.log("🎯 Jogador clicou na MESMA unidade depois de selecionar");
                // Prepara o painel de Mover/Cancelar/Trocar mesmo sem andar
                moverNoMesmoLugar(unidade);
                
              }
            }}
          />
      ))}
      
    </div>

{/*/ ---------------------------------------------------------------------------------------------------------------------------------------------- //
//                                                     PAINES HUDS DIVERSOS
// ---------------------------------------------------------------------------------------------------------------------------------------------- /*/}

    {/* Mini MAPA*/}
    {minimapaVisivel && (
      <PainelMiniMapa 
        mapa={mapa} 
        onClicarHex={(linha, coluna) => centralizarCamera(linha, coluna)} 
        zoom={zoom}
        unidadesEmCampo={unidadesEmCampo}
        jogadorDaVez={jogadorDaVez}
        onClose={() => {setMinimapaVisivel(false)}}
       />
    )}
    
    {/* Painel de Terreno (HUD) */}
    <PainelTerreno
        terreno={terrenoSelecionado}        
        coordenada={coordenadaSelecionada}
        onClose={() => {setTerrenoSelecionado(null);setCoordenadaSelecionada(null);}}
        
    />

    {/* Painel das Construções (HUD) */}
    <PainelConstrucao
        construcao={construcaoSelecionada}
        coordenada={coordenadaSelecionada}
        unidades={unidades}
        jogadorInfo={jogadores.find(j => j.cor === jogadorDaVez)}
        onComprarUnidade={comprarUnidade}
        onClose={() => {setConstrucaoSelecionada(null);setCoordenadaSelecionada(null);}}
        
      />

    {/* Painel de Controle (HUD) */}
    {painelControleVisivel && (
      <PainelControle
        finalizarTurno={finalizarTurno}
        baixarSavegame={baixarSavegame}
        jogadorDaVez={jogadorDaVez}
        unidadesEmCampo={unidadesEmCampo}
        zoom={zoom}               
        setZoom={setZoom}   
        onClose={() => setPainelControleVisivel(false)}  
        jogadorInfo={jogadores.find(j => j.cor === jogadorDaVez)}
        salvarPartida={salvarPartidaNoLocalStorage}
        setUnidadesEmCampo={setUnidadesEmCampo}
        unidades={unidades}
        armas={armas}
        /> 
       )}

      {/* Painel de Unidades (HUD) */} 
       {painelUnidadeAberto && (unidadeSelecionada || unidadeConsultada) && (
        <PainelUnidade
         unidade={unidadeSelecionadaId && unidadeTemporaria ? unidadeTemporaria : (unidadeSelecionada || unidadeConsultada)}
          unidadeModelo={unidadeModeloSelecionada || unidadeModeloConsultada}
          movimentoTemporario={movimentoTemporario}
          combustivelTemporario={combustivelTemporario}
          unidadesEmCampo={unidadesEmCampo}
          unidades={unidades}
          jogadorDaVez={jogadorDaVez}
          fechar={() => setPainelUnidadeAberto(false)}          
          mapaCompleto={mapaCompleto}
          construcoes={construcoes}
          construcoesEmCampo={construcoesEmCampo}
          terrenos={terrenos}
          armas={armas}
        />
      )}

        {/* Painel Ações e Movimento  (HUD) */}
        {destinoTemporario && caminhoTemporario && unidadeSelecionada && !embarqueEmAndamento && !desembarqueEmAndamento && !capturaEmAndamento && !reabastecimentoEmAndamento &&
        (estadoDeSelecao === 'moveuParado' || estadoDeSelecao === 'moveuAndando'|| 
          (estadoDeSelecao === 'movimentando' && !dirigindo)) && (
            
            <PainelAcoesMovimento
              caminho={caminhoTemporario}
              destino={destinoTemporario}   
              unidade={unidadeTemporaria ?? unidadeSelecionada}   
              unidades={unidades}
              unidadesEmCampo={unidadesEmCampo}
              armas={armas}
              caminhosValidos={caminhosValidos}
              cancelarMovimento={cancelarMovimentoFinal}
              forcarMovimentoFinal={forcarMovimentoFinal}
              confirmarMovimento={confirmarMovimentoFinal}
              custoMovimento={custoMovimentoTemporario}  
              podeMirar={podeMirar}   
              podeEmbarcar={podeEmbarcar}
              iniciarEmbarque={() => setEstadoDeSelecao(estadoDeSelecao === 'moveuParado' ? 'embarcando' : 'embarcandoAndando')}
              hexOcupado={hexOcupado}
              podeDesembarcar={podeDesembarcar}
              iniciarDesembarque={() => setEstadoDeSelecao(estadoDeSelecao === 'moveuParado' ? 'desembarcando' : 'desembarcandoAndando')}
              podeCapturar={podeCapturar}
              tipoCaptura={tipoCaptura}
              iniciarCaptura={() => setEstadoDeSelecao(estadoDeSelecao === 'moveuParado' ? 'capturando' : 'capturandoAndando')}
              podeSuprir={podeSuprir}
              iniciarReabastecimento={() => setEstadoDeSelecao(estadoDeSelecao === 'moveuParado' ? 'reabastecendo' : 'reabastecendoAndando')}
              podeFundir={podeFundir}
              iniciarFusao={() => setEstadoDeSelecao(estadoDeSelecao === 'moveuParado' ? 'fundindo' : 'fundindoAndando')}
            />
          )}

          {/* Painel de Ataque*/}
          {listaAlvos.length > 0 && (estadoDeSelecao === 'mirandoParado' || estadoDeSelecao === 'mirandoMovimentando'|| estadoDeSelecao === 'atirandoParado' || estadoDeSelecao === 'atirandoMovimentando') && (
            <PainelDeAtaque
              alvos={listaAlvos}
              unidadeAtacante={unidadeTemporaria}
              onCancelar={voltarEstado}
              onAtacar={confirmarAtaqueFinal}
              focarUnidadeAlvo ={focarUnidadeAlvo}
              estadoDeSelecao={estadoDeSelecao}
              zoom={zoom}
              setEstadoDeSelecao={setEstadoDeSelecao}
              alvoSelecionado={alvoSelecionado}
              setAlvoSelecionado={setAlvoSelecionado}
            />
          )}  

          {/* Painel de Dirigir */}
          {(estadoDeSelecao === 'selecionado' || estadoDeSelecao === 'movimentando') &&
            unidadeSelecionada &&
            unidadeSelecionada.cor === jogadorDaVez &&
            !unidadeSelecionada.jaAgiu && dirigindo && (
              <PainelDirigir
                unidade={{
                    ...obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas),
                    posicao: unidadeTemporaria?.posicao
                  }}
                setEstadoDeSelecao={setEstadoDeSelecao}
                caminhoTemporario={caminhoTemporario}
                onCancelar={cancelarMovimentoFinal}              
                setDirigindo={setDirigindo}
                onMoverNoMesmoLugar={handleMoverNoMesmoLugar}
                trocarUnidade={trocarUnidade}
                hexOcupado={hexOcupado}
              />
            )}

            {/* Painel de Fim de Turno */}
            {mostrarPainelFim && (
              <PainelFimDoTurno
                mensagem={mensagemFimTurno}
                onConfirmar={callbackFimTurno}
                onCancelar={() => {
                  setMostrarPainelFim(false);
                }}
                cor={jogadorDaVez}     
              />
            )}

            {/* Painel de Início de Turno */}
            {mostrarPainelInicio && (
              <PainelInicioDoTurno
                cor={jogadorDaVez}
                mensagem={mensagemInicioTurno}
                onCancelar={() => setMostrarPainelInicio(false)}
                setExecutarQuedaAerea={setExecutarQuedaAerea}
              />
            )}




            {/* Painel Embarque */}
            {(estadoDeSelecao === 'embarcando' || estadoDeSelecao === 'embarcandoAndando') && !embarqueEmAndamento && (
              <PainelDeEmbarque
                unidade={{
                  ...obterUnidadeCompleta(unidadeSelecionada.id, unidades, unidadesEmCampo, armas),
                  posicao: unidadeTemporaria?.posicao
                }}
                destino={unidadeTemporaria?.posicao}
                transportadoresProximos={transportadoresProximos}
                embarcarNaUnidade={embarcarNaUnidade}
                setPainelUnidadeAberto={setPainelUnidadeAberto}
                cancelar={() =>  voltarEstado()}
                setEmbarqueEmAndamento={setEmbarqueEmAndamento}
              />
            )}

            {/* Painel Desembarque */}
            {(estadoDeSelecao === 'desembarcando' || estadoDeSelecao === 'desembarcandoAndando') && !desembarqueEmAndamento && (
              <PainelDeDesembarque
                  unidade={{
                    ...obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas),
                    posicao: unidadeTemporaria?.posicao
                  }}
                unidades={unidades}
                destino={unidadeTemporaria?.posicao}
                hexesDisponiveis={hexesValidosParaDesembarque}
                unidadesTransportadas={unidadesEmCampo.filter(u => unidadeSelecionada.unidadesTransportadas.includes(u.id))}
                cancelar={() => voltarEstado()}
                confirmarDesembarque={desembarcarUnidades}
                mapa={mapa}
                mapaCompleto={mapaCompleto}
                construcoesEmCampo={construcoesEmCampo}
                construcoes={construcoes}
                terrenos={terrenos}
                setDesembarqueEmAndamento={setDesembarqueEmAndamento}
                unidadesEmCampo={unidadesEmCampo}
                setUnidadesEmCampo={setUnidadesEmCampo}        
                setCombustivelTemporario={setCombustivelTemporario} 
                armas={armas}       
              />
            )}

            {(estadoDeSelecao === 'capturando' || estadoDeSelecao === 'capturandoAndando') && !embarqueEmAndamento && (
              <PainelDeCaptura
                unidade={{
                  ...obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas),
                  posicao: unidadeTemporaria?.posicao
                }}
                localAtual={unidadeTemporaria?.posicao}
                capturarConstrucao={capturarConstrucao}
                setPainelUnidadeAberto={setPainelUnidadeAberto}
                cancelar={() => voltarEstado()}
                setCapturaEmAndamento={setCapturaEmAndamento}
                construcao={obterConstrucaoCompleta(
                  construcoesEmCampo.find(c =>
                    c.posicao.linha === unidadeTemporaria?.posicao?.linha &&
                    c.posicao.coluna === unidadeTemporaria?.posicao?.coluna
                  )?.id,
                  construcoes,                   // blueprint
                  mapaCompleto.construcoes,     // mapa
                  construcoesEmCampo            // em campo
                )}
              />
            )}


            {/* Painel Reabastecimento */}
            {(estadoDeSelecao === 'reabastecendo' || estadoDeSelecao === 'reabastecendoAndando') && !reabastecimentoEmAndamento && (
              <PainelDeReabastecimento
                  unidade={{
                    ...obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas),
                    posicao: unidadeTemporaria?.posicao
                  }}
                unidades={unidades}
                unidadesEmCampo={unidadesEmCampo}
                armas={armas}
                supriveisProximos={supriveisProximos}
                reabastecerUnidade={reabastecerUnidade}
                setPainelUnidadeAberto={setPainelUnidadeAberto}
                cancelar={() =>  voltarEstado()}
                setReabastecimentoEmAndamento={setReabastecimentoEmAndamento}
              />
            )}


            {/* Painel de Fusão */} 
            {(estadoDeSelecao === 'fundindo' || estadoDeSelecao === 'fundindoAndando') && !fusaoEmAndamento && ( 
              <PainelDeFusao 
                unidade={{
                  ...obterUnidadeCompleta(unidadeTemporaria.id, unidades, unidadesEmCampo, armas),
                  posicao: unidadeTemporaria?.posicao
                }}
                fusaoCandidatos={fusaoCandidatos}
                fundirUnidades={fundirUnidades}
                setPainelUnidadeAberto={setPainelUnidadeAberto}
                candidatosSelecionados={candidatosSelecionados}
                setCandidatosSelecionados={setCandidatosSelecionados}
                cancelar={() => voltarEstado()}
                custoMinimoValidos={custoMinimoValidos}
              />
            )}


            {/* Mini Player
            {miniPlayerVisivel && (
            <MiniPlayer />
            )}
             */}

            {/* Resultado do Combate */}
            {painelResultadoVisivel && resultadoDoCombate &&(
              <PainelResultadoDoCombate
              resultado={resultadoDoCombate}              
              setup={setupCombate}
              onFechar={() => {
                setPainelResultadoVisivel(false);
              }}
            />
            )}
    </>
  );
}

export default App;
