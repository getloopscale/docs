# LoopScale — Brand Assets

Fonte única de verdade para o logo LoopScale em todos os projetos do ecossistema. Sempre que precisar do logo, copie daqui — não recrie nem edite os PNGs/SVGs originais sem atualizar esta pasta.

## Rebrand 2026-06-05

Logo do "T estilizado em três blocos arredondados", entregue pelo time como 4 PNGs source na raiz do monorepo (`logo_purple.png`, `logo_black.png`, `logo_box_purple.png`, `logo_box_black.png`). Esses 4 arquivos são autoritativos — qualquer reexport sai destes masters.

## Marca primária

- **Roxo LoopScale** (`#7438F1`) — cor primária do logo após o rebrand de 2026-06-05. Amostrada pixel-a-pixel do PNG entregue pelo time. **Não substituir por `#5818F7` (LoopScale legacy), `#7C3AED` (Tailwind purple-600) ou outros tons sem nova revisão de brand.**
- **Preto** (`#000000`) — fallback monocromático. Use em READMEs neutros, impressão, ou onde a marca precisa desaparecer.
- Em fundos escuros, o roxo `#7438F1` mantém legibilidade. Se precisar de mais contraste, use a versão `currentColor` em `svg/logo-mono.svg` e estilize via CSS.

## Estrutura

```
brand/
├── source/        # Masters originais (1254×1254 ícone, 2172×724 lockup) + variantes transparentes
├── png/           # logo-{purple,black}-{16,32,48,64,128,180,192,256,384,512,1024}.png
│                  # logo-box-{purple,black}-{256,512,1024,1536,2172}.png
├── webp/          # logo-{purple,black}-{128,256,384,512,1024}.webp
├── svg/           # logo-{mono,purple,black}.svg (aproximação vetorial — ver nota abaixo)
├── favicon/       # favicon.ico (16/32/48), favicon-{16,32,48}.png, apple-touch-icon.png (180),
│                  # android-chrome-{192x192,512x512}.png
├── og/            # og-image.png (1200×630) + og-image.svg (template)
└── social/        # linkedin-banner-personal.png (1584×396),
                   # linkedin-banner-company.png (1128×191),
                   # twitter-header.png (1500×500),
                   # producthunt-gallery.png (1270×760)
```

## Banners sociais (`brand/social/`)

Quatro composições prontas para canais sociais, todas coerentes com o OG image (mesmo gradient + roxo LoopScale `#7438F1` + Inter Bold/Medium). Layout horizontal: T-icon roxo à esquerda, wordmark "LoopScale" + subtítulo "Build AI Agents and Apps faster with LoopScale." à direita.

| Asset | Tamanho | Onde usar | Notas |
|---|---|---|---|
| `linkedin-banner-personal.png` | 1584×396 | Cover de perfil pessoal no LinkedIn | Avatar (~360×360 desktop, maior no mobile) cobre canto inferior esquerdo — design respeita safe area, conteúdo principal mora à direita de x=480 |
| `linkedin-banner-company.png` | 1128×191 | Cover de página de empresa no LinkedIn | Sem overlap de avatar; canvas baixo (191px) força layout compacto sem subtítulo dominante |
| `twitter-header.png` | 1500×500 | Header de perfil X/Twitter | Crop mobile concentra a banda central — design mantém conteúdo no eixo central vertical |
| `producthunt-gallery.png` | 1270×760 | Gallery image de produto no Product Hunt | Mais espaço vertical → layout hero com respiro acima/abaixo |

Para o **Product Hunt topic/thumbnail icon** (256×256), use `png/logo-purple-256.png` direto — não duplicado em `social/`.

## Variantes

- **Icon** (`logo-{purple,black}-{size}.png`) — apenas o "T" estilizado, fundo transparente. Quadrado.
- **Lockup** (`logo-box-{purple,black}-{width}.png`) — badge horizontal com o ícone à esquerda + wordmark "LoopScale" à direita. Razão fixa 3:1. Use quando há espaço horizontal disponível (header largo, OG image, README hero).
- **Master transparent** (`source/logo-box-{purple,black}-transparent.png`) — versões com fundo recortado via floodfill (alpha matte). Origem dos PNGs de lockup em `png/`.

## Uso por contexto

| Contexto | Asset recomendado |
|---|---|
| Header/nav web (apenas ícone) | `svg/logo-purple.svg` ou `webp/logo-purple-256.webp` |
| Header/nav web (lockup) | `png/logo-box-purple-512.png` |
| Favicon (browser tab) | `favicon/favicon.ico` |
| iOS home screen | `favicon/apple-touch-icon.png` |
| Android PWA | `favicon/android-chrome-{192x192,512x512}.png` |
| Open Graph / Twitter card | `og/og-image.png` |
| README.md (ícone) | `png/logo-purple-256.png` ou `svg/logo-mono.svg` para dark/light |
| README.md (lockup) | `png/logo-box-purple-1024.png` |
| Next.js (`app/` convention) | `favicon/favicon.ico` → `app/favicon.ico`, `favicon-32.png` → `app/icon.png`, `apple-touch-icon.png` → `app/apple-icon.png`, `og/og-image.png` → `app/opengraph-image.png` |
| Slides/print | `svg/logo-black.svg` ou `png/logo-black-1024.png` |

## SVG `currentColor`

`svg/logo-mono.svg` usa `fill="currentColor"` — herda a cor do CSS:

```html
<!-- Inline SVG adapta a dark mode -->
<div class="text-[#7438F1] dark:text-white">
  <!-- conteúdo de logo-mono.svg aqui -->
</div>
```

## Nota sobre os SVGs

Os SVGs em `svg/` são **aproximação vetorial geométrica** do novo logo (3 retângulos com cantos arredondados formando o T). São pixel-near mas não pixel-perfect quando comparados aos PNGs em alta resolução. Para qualquer uso onde fidelidade vetorial absoluta importe (impressão A3+, billboard, vinil), solicitar ao designer o arquivo `.ai` / `.fig` source e re-exportar.

Os PNGs em `png/` e `webp/` são derivados dos masters em `source/` via Lanczos resampling — esses sim são fonte de verdade para qualquer uso digital.

## Paleta oficial

| Token | Hex | Uso |
|---|---|---|
| `loopscale-purple` | `#7438F1` | Marca primária (rebrand 2026-06-05) |
| `loopscale-purple-light` | `#A78BFA` | Texto secundário em dark, hover (não-revisado pós-rebrand) |
| `loopscale-bg-dark` | `#0A0A14` | Background dark mode |
| `loopscale-bg-dark-2` | `#1A0B3A` | Gradient ponto 2 (OG image) |
| `loopscale-black` | `#000000` | Mono / fallback |

## Não faça

- Não distorça as proporções (ícone sempre 1:1; lockup sempre 3:1).
- Não troque a cor do roxo "no olho" — use `#7438F1` exato.
- Não aplique sombra/glow ao logo sem revisão.
- Não combine roxo e preto numa única peça (use um OU outro).
- Não regenere SVGs sem alinhar com o time de design (a aproximação atual pode parecer "errada" comparada ao PNG em grandes tamanhos).
- Não substitua o PNG entregue pelo time por uma reexportação local — se precisar gerar tamanhos novos, sempre saia de `source/logo-*-master.png`.
