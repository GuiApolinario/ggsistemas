/* ============================================================================
   Seção 3 — Projetos reais desenvolvidos pela GG Sistemas.
   ----------------------------------------------------------------------------
   PARA ADICIONAR UM PROJETO: copie um bloco abaixo, troque os dados e coloque
   as imagens em assets/projetos/. A seção se monta sozinha (numeração, ordem
   alternada, galeria). Também dá para incluir/editar projetos pelo modo de
   edição do site, sem mexer neste arquivo.

   Campos:
     id         identificador único (sem espaços)
     nome       nome do projeto
     tag        categoria curta (ex.: "Site de pedidos")
     resumo     uma linha abaixo do nome
     descricao  2–3 frases: o que é e o que resolve
     stack      tecnologias usadas
     acento     cor de destaque do card (a cor da marca do cliente)
     moldura    'navegador' (site) ou 'app' (programa de computador)
     url        endereço exibido na barra do navegador
     titulo     título exibido na barra do programa (moldura 'app')
     imagem     captura principal: { src (1280px), src640, alt }
     longa      captura da página inteira (passeio no hover), opcional
     celular    captura da versão para celular, opcional
     selo       destaque flutuante { valor, texto }, opcional
     link       endereço público do projeto ('' se não houver)
     galeria    imagens do botão "Ver telas": [{ src, legenda }]
   ============================================================================ */

export const PROJETOS = [
  {
    id: 'leituraia',
    nome: 'LeituraIA',
    tag: 'Inteligência artificial',
    resumo: 'Leitura inteligente de hidrômetros',
    descricao: 'Software com inteligência artificial própria que lê, em lote, as fotos dos hidrômetros de um condomínio e entrega a planilha com o consumo de cada apartamento. Roda no computador, sem internet e sem mensalidade, e tem um aplicativo Android para os leituristas enviarem as fotos.',
    stack: ['Python', 'Visão computacional', 'Rede neural própria', 'ONNX Runtime', 'PySide6', 'SQLite', 'Android'],
    acento: '#3b82f6',
    moldura: 'app',
    titulo: 'LeituraIA — Processamento',
    imagem: {
      src: 'assets/projetos/leituraia-desktop-1280.webp',
      src640: 'assets/projetos/leituraia-desktop-640.webp',
      alt: 'Tela de processamento do LeituraIA lendo a foto de um hidrômetro: 833 m³ com 99,7% de confiança'
    },
    selo: { valor: '833 m³', texto: 'lidos da foto · 99,7% de confiança' },
    link: '',
    galeria: [
      { src: 'assets/projetos/leituraia-desktop-1280.webp', legenda: 'Processamento em lote: a IA encontra o visor e lê só os dígitos pretos.' },
      { src: 'assets/projetos/leituraia-resultados.webp', legenda: 'Resultados com a confiança de cada leitura, prontos para exportar para o Excel.' },
      { src: 'assets/projetos/leituraia-ia.webp', legenda: 'Aprendizado controlado: a IA só aprende com leituras conferidas.' },
      { src: 'assets/projetos/leituraia-capa.webp', legenda: 'Arte de apresentação do LeituraIA.' }
    ]
  },
  {
    id: 'esfiharia',
    nome: 'Esfiharia Jataí',
    tag: 'Site de pedidos',
    resumo: 'Cardápio digital com pedido pelo WhatsApp',
    descricao: 'O cliente monta o pedido de esfihas e bebidas, escolhe o horário da retirada e envia tudo pronto para o WhatsApp da loja. O dono cuida de produtos, fotos e preços num painel com login, e o balcão tem um app de caixa que imprime o pedido e funciona sem internet.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Supabase', 'PWA', 'GitHub Pages'],
    acento: '#ef3b3b',
    moldura: 'navegador',
    url: 'esfihariajatai.ggsistemas.dev.br',
    imagem: {
      src: 'assets/projetos/esfiharia-desktop-1280.webp',
      src640: 'assets/projetos/esfiharia-desktop-640.webp',
      alt: 'Página inicial do site da Esfiharia Jataí com o cardápio de esfihas'
    },
    longa: 'assets/projetos/esfiharia-full.webp',
    celular: 'assets/projetos/esfiharia-mobile.webp',
    link: 'https://esfihariajatai.ggsistemas.dev.br',
    galeria: [
      { src: 'assets/projetos/esfiharia-desktop-1280.webp', legenda: 'Cardápio com busca, categorias e botão de adicionar.' },
      { src: 'assets/projetos/esfiharia-mobile.webp', legenda: 'Versão para celular, onde acontece a maioria dos pedidos.' },
      { src: 'assets/projetos/esfiharia-full.webp', legenda: 'A página inteira, de ponta a ponta.', longa: true }
    ]
  },
  {
    id: 'renato',
    nome: 'Renato Embalagens',
    tag: 'Site e pedidos online',
    resumo: 'Sacos para lixo com pedido em 3 passos',
    descricao: 'Site institucional e de vendas: o cliente escolhe os produtos, calcula o frete pelo CEP e fecha o pedido em três passos, enviado pronto para o WhatsApp. Pensado primeiro para o celular, com carrinho no estilo de aplicativo.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Frete por CEP', 'WhatsApp', 'GitHub Pages'],
    acento: '#10b981',
    moldura: 'navegador',
    url: 'renato.ggsistemas.dev.br',
    imagem: {
      src: 'assets/projetos/renato-desktop-1280.webp',
      src640: 'assets/projetos/renato-desktop-640.webp',
      alt: 'Página inicial do site da Renato Embalagens: sacos de lixo que não rasgam, entregues na sua porta'
    },
    longa: 'assets/projetos/renato-full.webp',
    celular: 'assets/projetos/renato-mobile.webp',
    link: 'https://renato.ggsistemas.dev.br',
    galeria: [
      { src: 'assets/projetos/renato-desktop-1280.webp', legenda: 'Página inicial com a oferta, frete grátis e prazo de entrega.' },
      { src: 'assets/projetos/renato-mobile.webp', legenda: 'Versão para celular com carrinho no estilo de aplicativo.' },
      { src: 'assets/projetos/renato-full.webp', legenda: 'A página inteira, de ponta a ponta.', longa: true }
    ]
  },
  {
    id: 'penochao',
    nome: 'Projeto Pé no Chão',
    tag: 'Site + sistema de gestão',
    resumo: 'Projeto social com prestação de contas transparente',
    descricao: 'Site do projeto social de Votorantim/SP com área de doações por PIX e uma aba de prestação de contas com gráficos e comprovantes. Por trás, um sistema administrativo completo: receitas, despesas, orçamento, conciliação bancária e relatórios em PDF e Excel.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind', 'Supabase', 'PostgreSQL'],
    acento: '#e11d74',
    moldura: 'navegador',
    url: 'projetopenochao.ggsistemas.dev.br',
    imagem: {
      src: 'assets/projetos/penochao-desktop-1280.webp',
      src640: 'assets/projetos/penochao-desktop-640.webp',
      alt: 'Página inicial do site do Projeto Pé no Chão: infância com pé no chão, sol e alegria'
    },
    longa: 'assets/projetos/penochao-full.webp',
    celular: 'assets/projetos/penochao-mobile.webp',
    link: 'https://projetopenochao.ggsistemas.dev.br',
    galeria: [
      { src: 'assets/projetos/penochao-desktop-1280.webp', legenda: 'Página inicial com a identidade visual do projeto.' },
      { src: 'assets/projetos/penochao-mobile.webp', legenda: 'Versão para celular.' },
      { src: 'assets/projetos/penochao-full.webp', legenda: 'A página inteira, de ponta a ponta.', longa: true }
    ]
  }
];
