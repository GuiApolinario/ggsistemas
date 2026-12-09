# Pasta de imagens

Todas as imagens do site ficam aqui. O modo de edição só aceita caminhos dentro
desta pasta (ex.: `projetos/meu-site-desktop-1280.webp`).

## `marca/`

| Arquivo | Onde aparece | Tamanho |
|---------|--------------|---------|
| `gg-logo.png` / `gg-logo.webp` | Rodapé; arquivo-mestre do logo completo | 235 × 142 |
| `gg-logo-nav.webp` | Barra de navegação (logo sem o slogan, que ficaria ilegível) | 148 × 72 |
| `gg-avatar.webp` | Foto de perfil da conversa no hero (monograma GG) | 132 × 132 |
| `og-cover.jpg` | Prévia ao compartilhar o link (WhatsApp, LinkedIn…) | 1200 × 630 |
| `icon-192.png`, `icon-512-monograma.png` | Ícones do `site.webmanifest` | 192 / 512 |
| `icon-512.png` | Logo nos dados estruturados (Google) | 512 × 512 |

`favicon-32.png` e `apple-touch-icon.png` ficam na raiz do site.

## `projetos/`

Capturas **reais** dos projetos, em WebP. Para cada projeto (`nome` = id usado
em `js/dados/projetos.js`):

| Arquivo | Uso | Tamanho |
|---------|-----|---------|
| `nome-desktop-1280.webp` | Imagem principal (telas grandes e galeria) | 1280 × 800 (16:10) |
| `nome-desktop-640.webp` | Mesma imagem para celular (`srcset`) | 640 × 400 |
| `nome-mobile.webp` | Tela do celular sobreposta à moldura (opcional) | 360 px de largura, proporção 390 × 844 |
| `nome-full.webp` | Página inteira: "passeio" no hover e na galeria (opcional) | 1000 px de largura |

## Dicas

- Capture a tela a 1440 × 900 (desktop) e 390 × 844 (celular).
- Comprima antes de subir (ex.: https://squoosh.app, WebP qualidade ~80) —
  mire em **menos de 120 KB** por imagem.
- Nomes de arquivo sempre em minúsculas, sem espaços nem acentos.
- Dados sensíveis de clientes (nomes, endereços, QR codes) devem ser
  desfocados antes — como na captura do LeituraIA.
