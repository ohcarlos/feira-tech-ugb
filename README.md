<div align="center">

# 🚀 Feira Tech UGB — Fliperama

**Um fliperama educativo que ensina, na prática, como o computador cria e anima imagens.**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Canvas API](https://img.shields.io/badge/Canvas_API-00F2FF?style=for-the-badge&logo=html5&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/API/Canvas_API)
[![License: MIT](https://img.shields.io/badge/License-MIT-25FF6E?style=for-the-badge)](LICENSE)
[![Demo](https://img.shields.io/badge/Demo-Online-25FF6E?style=for-the-badge&logo=githubpages&logoColor=white)](https://ohcarlos.github.io/feira-tech-ugb/)

</div>

---

## 📖 Sobre o projeto

Este projeto nasceu para um estande da **Feira Tech UGB**. A proposta é mostrar, de forma visual e divertida, como o computador cria e anima imagens:

1. **Cor** — o visitante escolhe uma cor em RGB e entende que cada tom é a mistura de vermelho, verde e azul.
2. **Modelos** — escolhe entre três naves 16×16 (Flecha, Cruzador e MF) ou cria a sua própria nave pixel a pixel.
3. **Animação** — a nave é redesenhada várias vezes por segundo (FPS), frame a frame, no Laboratório de Animação.
4. **Colisão** — no fliperama, o computador verifica quando retângulos se sobrepõem para detectar tiros e impactos.

Antes de jogar, o visitante passa obrigatoriamente pelo Laboratório de Animação. No final, joga um fliperama com a nave que escolheu ou criou e personalizou.

O jogo funciona **100% offline**, sem dependências, bibliotecas ou servidor. Basta abrir o `index.html`; a fonte usa fallback local quando não há internet.

---

## 🌐 Demo

Jogue agora no navegador: **https://ohcarlos.github.io/feira-tech-ugb/**

---

## 🎮 Screenshots

| Menu inicial | Hangar de naves |
| :---: | :---: |
| ![Menu](screenshots/01-menu.png) | ![Hangar](screenshots/02-hangar.png) |

| Criar nave | Laboratório de animação |
| :---: | :---: |
| ![Criar nave](screenshots/08-criar-nave.png) | ![Animação](screenshots/03-animacao.png) |

| Briefing antes da partida | Fliperama (60 segundos) |
| :---: | :---: |
| ![Briefing](screenshots/07-briefing.png) | ![Jogo](screenshots/04-jogo.png) |

| Game over | Hall da Fama |
| :---: | :---: |
| ![Game Over](screenshots/05-game-over.png) | ![Hall da Fama](screenshots/06-hall-da-fama.png) |

---

## ✨ Funcionalidades

- 🎨 **Hangar com duas abas**: criador de nave pixel a pixel (abre primeiro) e três modelos prontos (Flecha, Cruzador e MF, o coração alado).
- 🖌️ **Criador 16×16** com lápis, borracha, balde, simetria, limpar, presets e cor independente por pixel.
- 🌈 **Personalização RGB** com sliders, paleta rápida e sombreamento automático (base, brilho e sombra).
- 🔬 **Laboratório de animação obrigatório** com controle de FPS de 1 a 60 e contador de frames desenhados.
- 🕹️ **Fliperama completo** com nave personalizada, tiros, inimigos, vidas e pontuação.
- ⏱️ **Desafio de 60 segundos** com tela de comandos, contagem regressiva 3-2-1 e fim de partida por tempo ou por vidas.
- 🔫 **Um tiro por pressionamento** do ESPAÇO, sem auto-repeat ao segurar a tecla.
- 💥 **Efeitos visuais**: partículas de explosão, tremor de tela, brilho neon, estrelas de fundo e flash de dano.
- 🏆 **Hall da Fama local** com Top 10, nome único e maior pontuação por jogador, salvo no `localStorage`.
- 🖥️ **Layout otimizado** para o monitor do estande.
- ⌨️ **Teclado no jogo** e mouse nos menus, no hangar e no criador.

---

## 🧠 Conceitos ensinados

| Conceito | Como aparece no projeto |
| --- | --- |
| **Cor RGB** | Sliders R, G e B definem a cor base da nave |
| **Coordenadas** | A nave é uma matriz 16×16; cada célula tem linha e coluna |
| **Pixel** | Cada célula da matriz é desenhada individualmente no canvas e pode ser pintada no criador |
| **Simetria** | No criador, cada pixel pintado pode ser espelhado com `x' = 15 − x` |
| **Preenchimento** | O balde espalha a cor pelos pixels vizinhos que têm a mesma cor |
| **Variação de cor** | Brilho e sombra são derivados automaticamente da cor base |
| **Animação** | A cena é redesenhada a cada frame; o FPS controla a taxa |
| **Frame** | Um desenho completo da imagem em um instante |
| **Colisão AABB** | Retângulos de tiros, inimigos e nave são comparados |
| **Delta time** | O jogo usa o tempo entre frames para manter a velocidade constante |
| **Tempo de partida** | O loop controla os 60 segundos e a contagem 3-2-1 |

---

## 🕹️ Controles

### Jogo
| Ação | Teclas |
| --- | --- |
| Mover para a esquerda | `←` ou `A` |
| Mover para a direita | `→` ou `D` |
| Atirar | `ESPAÇO` (um tiro por pressionamento) |

### Hangar — Naves prontas
| Ação | Como fazer |
| --- | --- |
| Escolher modelo | Clique em Flecha, Cruzador ou MF |
| Alterar a cor da nave | Sliders R, G, B ou paleta rápida |
| Ver a animação | Botão `VER ANIMAÇÃO` |
| Jogar | Botão `JOGAR` no Laboratório de Animação (obrigatório) |
| Voltar ao menu | Botão `◀ MENU` |

### Hangar — Criar nave
| Ação | Como fazer |
| --- | --- |
| Carregar uma base | Botões `FLECHA`, `CRUZADOR`, `MF` ou `EM BRANCO` |
| Pintar | Lápis + cor do pincel em RGB |
| Apagar | Borracha ou botão direito do mouse |
| Preencher uma área | Balde |
| Espelhar o desenho | Botão `SIMETRIA: ON/OFF` |
| Limpar o canvas | Botão `LIMPAR` |
| Ir para a animação | Botão `LABORATORIO ▶` (precisa ter ao menos 1 pixel) |

### Menus e navegação
- **Mouse**: clicar nos botões, escolher modelos, pintar e editar a nave.
- **Teclado**: mover e atirar durante a partida.

---

## 🛠️ Tecnologias

- **HTML5** semântico
- **CSS3** com variáveis, grid, flexbox, animações e efeito CRT
- **JavaScript puro (ES5/ES6)** com módulos isolados em IIFEs
- **Canvas 2D** para o hangar, a animação e o jogo
- **requestAnimationFrame** e delta time no loop do jogo
- **localStorage** para o placar offline
- **Google Fonts** (Press Start 2P) com fallback para monospace

---

## 🚀 Como executar

### Opção 1 — Abrir direto
Baixe o projeto e abra o `index.html` no navegador.

### Opção 2 — Servidor local
```bash
# Com Python
python -m http.server 8080

# Ou com Node.js
npx serve .
```
Depois acesse `http://localhost:8080`.

### GitHub Pages

O projeto já está publicado em **https://ohcarlos.github.io/feira-tech-ugb/**.

Para publicar um fork, ative o GitHub Pages em **Settings → Pages**, selecione a branch `main` e a pasta `/ (root)`.

---

## 📁 Estrutura do projeto

```
feira-tech-ugb/
├── index.html            # Estrutura das 7 telas e das abas do hangar
├── style.css             # Visual arcade, neon e CRT
├── scoreboard.js         # Top 10 com nomes únicos no localStorage
├── ship-selector.js      # Hangar, criador pixel a pixel e cor RGB
├── animation-lab.js      # Demonstração de frames e FPS
├── game.js               # Loop, tiros, inimigos, colisão e efeitos
├── main.js               # Navegação e integração dos módulos
├── screenshots/          # Imagens usadas neste README
├── LICENSE               # Licença MIT
└── README.md
```

Cada módulo JavaScript é uma **IIFE** que expõe apenas sua API pública em `window` (`ShipSelector`, `AnimLab`, `Game`, `Scoreboard`), evitando conflitos de escopo.

---

## 🔮 Melhorias futuras

- Novos tipos de inimigos e padrões de ataque
- Power-ups (tiro triplo, escudo, vida extra)
- Modo cooperativo para dois jogadores
- Mais modelos de nave no hangar
- Exportar a nave escolhida ou criada como imagem PNG
- Ranking compartilhado entre máquinas (backend opcional)

---

Projeto desenvolvido para a primeira **Feira Tech UGB** apresentando a disciplina de **Computação Gráfica**.

Membros da Equipe:

Carlos Eduardo de Ataide Pedro
Gleidson da Silva Ribeiro
Laura Ferreira de Souza
Vitor Silva Lourenço
Lucas Leite Garcia Rebelo

---

## 📄 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.
