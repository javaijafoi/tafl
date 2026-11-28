# Pico Tafl

Hnefatafl (11×11) e Tablut (9×9) em pixel art viking, com IA em três níveis, 100% no navegador (um único `index.html`, sem build).

**Jogue:** https://tafl.javaijafoi.dev

## Regras

- Atacantes (vermelhos) jogam primeiro e querem capturar o rei; defensores (azuis + rei dourado) querem levar o rei a um canto.
- Todas as peças andam como a torre do xadrez. Captura por custódia (prender entre duas peças). Cantos e trono vazio são hostis; só o rei para neles. O rei captura.
- Rei capturado por 4 lados (3 na borda). Três repetições da mesma posição = empate.

## IA

Minimax com poda alfa-beta e busca iterativa por tempo. Aprendiz (rasa, com erros), Guerreiro (profundidade 2), Jarl (até profundidade 5 em ~1,6 s). Avaliação: material, linhas livres do rei, rotas até os cantos, atacantes junto ao rei e guardando cantos.

## Rodar / testar

Abra `index.html`. Testes: `node test-regras.js` (regras de captura, cantos, trono, rei e tempo da IA) e `node test-ia.js` (IA contra IA). A IA roda num Web Worker, então a tela não trava enquanto ela pensa. Cinco temas (`?tema=fiorde|pedra|gelo|fogo|mar`).

## Mais do Peter

Veja o portfólio em https://javaijafoi.dev.
