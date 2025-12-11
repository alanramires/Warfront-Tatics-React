SELECT 
ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS ID,
ATKCAT.nome as Atacante_Terreno_Categoria,
CASE 
    WHEN (ATKCAT.pontos - DEFCAT.pontos) >= 2 THEN 'Vantagem'   -- Vitória
    WHEN (ATKCAT.pontos - DEFCAT.pontos) >= 0 THEN 'Vantagem'   -- Sobreviveu
    WHEN (ATKCAT.pontos - DEFCAT.pontos) = -1 THEN 'Normal'   -- Derrota parcial
    ELSE 'Desvantagem'                    -- Falhou geral
  END AS Atacante_Precisao,
DEFCAT.nome as Defensor_Terreno_Categoria,
  CASE 
    WHEN (ATKCAT.pontos - DEFCAT.pontos) >= 2 THEN 'Desvantagem'   -- Vitória
    WHEN (ATKCAT.pontos - DEFCAT.pontos) >= 0 THEN 'Normal'   -- Sobreviveu
    WHEN (ATKCAT.pontos - DEFCAT.pontos) = -1 THEN 'Normal'   -- Derrota parcial
    ELSE 'Vantagem'                      -- Falhou geral
  END AS Defensor_Precisao



FROM 
WF_Terreno_Categoria AS ATKCAT
, WF_Terreno_Categoria AS DEFCAT
ORDER BY ATKCAT.pkCategoria
FOR JSON AUTO