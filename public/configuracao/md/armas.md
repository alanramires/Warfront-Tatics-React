{
  "id": 0, // Identificador único da arma
  "arma": "Nome da Arma",
  "função": "Função principal da arma, ex: anti infantaria",
  "apelido": [], // Lista opcional de apelidos por cor ou contexto
  "fa_base": 0, // Força de ataque base
  "alcanceMin": 1, // Alcance mínimo
  "alcanceMax": 1, // Alcance máximo
  "força": "leve", // Classificação da força: leve, media, pesada
  "alvos": [{"tipo": "exército"},{"tipo": "aeronáutica"},{"tipo": "marinha"}], // Quem a arma pode atingir
  "visual": {
    "emoji": "gun.png",
    "cor": "red",
    "modo": "reta" // ou 'parábola', 'torpedo' etc.
  },
  "dominio": ["ar","superfície","marinho"], // Onde a arma atua
  "setupOfensivoAplicadoAoOperadorSeRegraNaoEncontrada": "Ataque", // Modificador padrão se não houver regra específica
  "setupDefensivoAplicadoAoOponenteSeRegraNaoEncontrada": "Defesa", // Modificador padrão para o oponente se não houver regra específica
  "setupOperador": [
    {    
      "operador": { /* critérios do operador, ex: "categoria": "infantaria" */ },
      "alvo": [ 
        { "categoria": "infantaria", "fa_setup": "Ataque" } 
        // Descreve alvos específicos e modificadores ofensivos
      ]            
    }
  ],
  "setupDefensivoAplicadoAoOponente": [
    {    
      "operador": { /* critérios do operador */ },
      "alvoQueVaiReceberOSetupDefensivo": [
        { "categoria": "infantaria", "fd_setup": "Reforçado / Treino" }
        // Descreve alvos que recebem modificadores defensivos
      ]
    }
  ],
  "especial": "Descrição livre das características especiais ou contexto de uso da arma."
}
