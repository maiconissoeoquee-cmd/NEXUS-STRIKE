# NEXUS-STRIKE

FPS tático original, 3D e mobile-first. Projeto independente inspirado no ritmo de shooters táticos; não é um produto oficial de Counter-Strike.

## Estado atual

- Partida offline contra bots.
- Controle touch: joystick esquerdo, arrastar no lado direito para mirar, botão de disparo, recarga e troca de arma.
- Teclado/mouse: WASD, mouse, clique para atirar, R para recarregar, 1/2 para trocar arma.
- Rifle funcional por hitscan e faca para combate próximo.
- Cenário de fallback construído por código, para abrir mesmo sem GLBs.
- Importador GLB com caminhos configurados em \`public/assets/manifest.json\`.
- GitHub Actions gera um APK Android debug automaticamente.

## Colocar seus GLB

Envie estes arquivos para a pasta \`public/assets/\` com estes nomes:

| Seu arquivo | Nome dentro de \`public/assets/\` | Uso |
|---|---|---|
| \`de_dust2_-_cs_map.glb\` | \`de_dust2_-_cs_map.glb\` | Mapa |
| \`soldado.glb\` | \`soldado.glb\` | Modelo A dos bots |
| \`terrorista.glb\` | \`terrorista.glb\` | Modelo B dos bots |
| \`karambit.glb\` | \`karambit.glb\` | Faca em primeira pessoa |

Não precisa editar código nem o manifest. O carregador tenta abrir esses caminhos e mantém o cenário/modelos de fallback quando algum arquivo ainda não estiver presente.

No GitHub pelo celular: abra a pasta \`public/assets\`, toque em **Add file → Upload files**, escolha os GLBs e faça commit. Mantenha exatamente os nomes acima. Arquivos muito grandes podem exigir Git LFS; o limite normal de arquivo do GitHub é 100 MB.

## APK

Cada push na branch \`main\` inicia **Build Android APK**. Quando terminar:
1. Abra a aba **Actions** do repositório.
2. Entre na execução mais recente de **Build Android APK**.
3. Em **Artifacts**, baixe \`NEXUS-STRIKE-android-debug\`.
4. Extraia o ZIP e instale \`app-debug.apk\ no Android.

O APK é compilado pelo GitHub Actions; não é anexado ao commit. A primeira execução instala as dependências Android e pode levar alguns minutos.

## Rodar localmente

Requer Node.js 24 ou superior.

\`\`\`bash
npm install
npm run dev
\`\`\`

Para gerar o site:
\`\`\`bash
npm run build
\`\`\`

## Estrutura

\`\`\`
src/main.js                  jogo 3D, input, bots, armas e GLB loader
src/style.css                HUD e controles touch
public/assets/manifest.json  caminhos dos GLBs
.github/workflows/           build automatizado do APK
capacitor.config.json        configuração Android
\`\`\`

## Observações

O mapa importado é centralizado e ajustado automaticamente para caber na área jogável. GLBs com escala/orientação muito diferentes podem precisar de ajuste em \`manifest.json\`. Nesta primeira versão, bots usam movimentação e ataque locais simples; não há multiplayer online.
