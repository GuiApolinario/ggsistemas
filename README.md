# Portfólio — Guilherme Apolinário Gonçalves

Site de portfólio profissional em **HTML, CSS e JavaScript puro** (sem build,
sem npm), pronto para publicar no **GitHub Pages**.

Desenvolvedor de sites, sistemas e automações — foco em captação de clientes.

---

## 📁 Estrutura

```
.
├── index.html          # Estrutura e conteúdo
├── style.css           # Estilos (preto + azul, mobile-first)
├── script.js           # Animações, cena 3D, login e modo de edição
├── supabase-config.js  # Chaves do backend (vazio = modo local)
├── supabase/setup.sql  # Tabela + regras de segurança para rodar no Supabase
├── content.json        # (opcional) conteúdo gerado pelo botão "Exportar"
├── .nojekyll           # Evita o Jekyll do GitHub Pages interferir
└── assets/             # Suas imagens (foto e prints dos projetos)
```

---

## 🚀 Publicando no GitHub Pages

Repositório: **https://github.com/GuiApolinario/ggsistemas**
Site publicado: **https://guiapolinario.github.io/ggsistemas/**

```bash
git add .
git commit -m "feat: portfólio"
git push -u origin main
```

Depois, no GitHub: **Settings → Pages → Source: Deploy from a branch → `main` / `root`**.
Em 1–2 minutos o site está no ar.

### Ainda falta

| Onde | O quê |
|------|-------|
| `assets/` | Adicionar `perfil.jpg` e os prints dos projetos |

---

## 🌗 Tema claro / escuro

O botão **sol ⇄ lua** fica na navbar. A escolha é gravada no `localStorage`;
enquanto o visitante não escolher, o site segue o tema do sistema operacional dele.

Um script inline no `<head>` aplica o tema **antes** da tela pintar, então não há
o "flash" branco no carregamento. As cores da cena 3D também trocam junto — no
tema claro o blending aditivo é desligado, senão o azul sumiria no fundo branco.

---

## ↔️ Scroll lateral

Duas seções usam trilho horizontal: **Serviços** e **Projetos**.

- **Desktop (≥1024px, mouse):** o GSAP prende a seção (`pin`) e desloca o trilho
  no eixo X conforme você rola — com barra de progresso embaixo.
- **Mobile / tablet / `prefers-reduced-motion`:** o pin não é criado. O trilho
  vira swipe nativo com `scroll-snap`, que é a interação natural no toque.

A troca acontece sozinha no `resize`. Se quiser aplicar em outra seção, basta
adicionar `data-hscroll` nela e a estrutura `.h-scroll__viewport > .h-track`.

> O WhatsApp **15 99736-5401** já está configurado em todos os botões
> (`https://wa.me/5515997365401`).

---

## 🖥️ Testando na sua máquina

O `script.js` é um **ES Module**, então abrir o `index.html` com dois cliques
(`file://`) **não funciona** — o navegador bloqueia módulos nesse protocolo.
Suba um servidor local:

```bash
# Python (já vem instalado na maioria das máquinas)
python -m http.server 5500

# ou Node
npx serve .
```

Depois acesse `http://localhost:5500`.
No VS Code, a extensão **Live Server** também resolve.

---

## ✏️ Modo de edição (login)

Clique no **cadeado** no canto superior direito da navbar.

- **Usuário:** `guilhermeapolinario1001@gmail.com` (ou `Z750`)
- **Senha:** `Z750`

Com o login ativo você pode:

- Clicar em qualquer texto destacado e reescrever direto na página
- Clicar na sua foto para trocar a imagem
- **Adicionar, editar e excluir** cards de projeto
- **Exportar** → baixa o `content.json`

Proteções: 5 tentativas erradas bloqueiam o login por 30s, e a sessão morre ao
fechar a aba.

---

## 🌍 Fazer as edições valerem PARA TODOS

O site tem **dois modos**. Ele escolhe sozinho, conforme o
[`supabase-config.js`](supabase-config.js) estiver preenchido ou não:

| | Modo LOCAL (atual) | Modo GLOBAL (com Supabase) |
|---|---|---|
| Login | hash SHA-256 no navegador | **Supabase Auth**, validado no servidor |
| Onde salva | `localStorage` | tabela `site_content` no banco |
| Quem vê | só você, nesse navegador | **todos os visitantes** |
| Publicar | exportar `content.json` + push | automático, na hora |

### Por que não vem pronto

O GitHub Pages serve **arquivos estáticos** — não existe servidor nem banco.
Sem um backend, "salvar para todos" é tecnicamente impossível, por melhor que
seja o código. É a mesma arquitetura usada no site do Parque Sicília.

### Como ligar o modo global (~5 min, plano gratuito)

1. Crie um projeto em [supabase.com](https://supabase.com)
2. **Settings → API** → copie *Project URL* e *anon key*
3. **Authentication → Users → Add user**: e-mail
   `guilhermeapolinario1001@gmail.com`, uma senha **forte** (não precisa ser
   `Z750`), marque *Auto Confirm User*
4. Copie o **User UID** que aparece na lista
5. Cole os três valores em [`supabase-config.js`](supabase-config.js)
6. **SQL Editor** → rode [`supabase/setup.sql`](supabase/setup.sql), trocando
   `COLE-AQUI-O-UID-DO-ADMIN` pelo UID do passo 4 (aparece 4 vezes)
7. `git push`

A partir daí, tudo que você editar aparece para qualquer visitante, na hora.

### ⚠️ Enquanto estiver em modo local

A verificação roda no navegador. É uma **trava de conveniência, não segurança**:
o hash SHA-256 fica visível no código e uma senha de 4 caracteres se quebra em
segundos. **Não use `Z750` em mais nada** e troque por uma senha forte assim que
ligar o Supabase.

Para trocar a senha do modo local: gere o SHA-256 da nova senha e substitua
`passHash` em [`script.js`](script.js) (constante `CONFIG.auth`).

---

## 🎨 Personalização rápida

Todas as cores estão em variáveis CSS no topo do [`style.css`](style.css):

```css
:root{
  --bg-900:#04060d;      /* preto de fundo   */
  --blue-cobalt:#0047ff; /* azul cobalto     */
  --blue-royal:#2563eb;  /* azul royal       */
  --blue-neon:#22d3ee;   /* azul neon (hover)*/
}
```

Skills, serviços e projetos ficam em arrays no topo do [`script.js`](script.js)
(`DEFAULT_SKILLS`, `DEFAULT_SERVICES`, `DEFAULT_PROJECTS`) — edite lá se preferir
mexer no código em vez de usar o modo de edição.

Ícones: [Boxicons](https://boxicons.com) — basta usar a classe, ex.: `bxl-docker`.

---

## 🧩 Bibliotecas (via CDN, nada para instalar)

| Biblioteca | Uso |
|------------|-----|
| [GSAP + ScrollTrigger](https://gsap.com) | Timeline do hero, scroll reveal, contadores |
| [Three.js](https://threejs.org) | Cena 3D do topo (icosaedro + partículas) |
| [anime.js](https://animejs.com) | Cascata dos badges de habilidades |
| [Motion One](https://motion.dev) | Micro-interações (botões magnéticos) |
| [Boxicons](https://boxicons.com) | Ícones |
| Google Fonts — Inter | Tipografia |

---

## ⚡ Performance e acessibilidade

- Cena 3D **pausa** quando sai da tela ou a aba perde o foco
- `devicePixelRatio` limitado a 2 e menos partículas no mobile
- Imagens com `loading="lazy"` e fallback quando o arquivo não existe
- Respeita `prefers-reduced-motion` (desliga animações e o canvas 3D)
- HTML semântico, navegação por teclado e `:focus-visible` visível

---

## 🌐 Domínio próprio (opcional)

1. Crie um arquivo `CNAME` na raiz com o domínio: `guilhermegoncalves.com.br`
2. No seu provedor de DNS, aponte um `CNAME` para `guiapolinario.github.io`
3. Em **Settings → Pages**, marque **Enforce HTTPS**

---

## 📞 Contato

- WhatsApp: [15 99736-5401](https://wa.me/5515997365401)
- E-mail: guilhermeapolinario1001@gmail.com
