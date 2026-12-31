const p = (s, sep = '\n') => s.trim().split(sep).map(l => l.split('|'));
// nome | símbolo | luz | sombra | conselho
export const ARCANOS = p(`
O Louco|estrela|recomeço, confiança, espontaneidade|impulso sem preparo|dê o primeiro passo, mas olhe o chão
O Mago|faisca|iniciativa, habilidade, foco|dispersão e promessa vazia|use as ferramentas que já tem
A Sacerdotisa|lua|intuição, estudo silencioso|guardar tudo para si|escute antes de decidir
A Imperatriz|flor|criatividade, cuidado, crescimento|acomodação ou excesso de zelo|cultive um pouco todo dia
O Imperador|coroa|estrutura, disciplina, limites|rigidez e cobrança|faça um plano e cumpra o essencial
O Hierofante|livro|aprendizado, mentoria, método|seguir regra sem entender|procure quem já fez o caminho
Os Enamorados|coracao|escolha, afinidade, valores|indecisão|escolha pelo que você valoriza
O Carro|roda|direção, avanço, vontade|pressa e controle|mantenha o rumo mesmo devagar
A Justiça|balanca|equilíbrio, verdade, consequência|julgar-se sem piedade|avalie com dados, não com medo
O Eremita|lanterna|recolhimento, profundidade, sabedoria|isolamento|separe tempo de silêncio, sem se fechar
A Roda da Fortuna|roda|ciclos, viradas, oportunidade|esperar a sorte decidir|esteja preparada quando a porta abrir
A Força|leao|coragem gentil, constância|autocrítica dura|paciência vence mais que pressão
O Enforcado|gota|pausa, nova perspectiva|estagnação|mude o ângulo antes de desistir
A Morte|folha|encerramento e renovação|apego ao que acabou|deixe ir o que já cumpriu o papel
A Temperança|gota|medida, integração, calma|morno demais|dose estudo, descanso e afeto
O Diabo|chave|desejo, ambição, vínculos fortes|vícios e comparação|perceba o que está te prendendo
A Torre|torre|ruptura que liberta|resistir à mudança|reconstrua sobre o que é verdadeiro
A Estrela|estrela|esperança, cura, inspiração|só sonhar|mire alto e dê um passo hoje
A Lua|lua|sensibilidade, sonhos, imaginação|ansiedade e ilusão|confira os fatos quando tudo parecer nublado
O Sol|sol|clareza, alegria, reconhecimento|excesso de confiança|comemore e compartilhe
O Julgamento|faisca|despertar, chamado, balanço|culpa|reveja o caminho e responda ao chamado
O Mundo|mundo|conclusão, plenitude, expansão|medo de fechar o ciclo|termine o que começou`).map(([nome, simbolo, luz, sombra, conselho], i) => ({ nome, simbolo, luz, sombra, conselho, astro: ['Urano · Ar', 'Mercúrio', 'Lua', 'Vênus', 'Áries', 'Touro', 'Gêmeos', 'Câncer', 'Libra', 'Virgem', 'Júpiter', 'Leão', 'Netuno · Água', 'Escorpião', 'Sagitário', 'Capricórnio', 'Marte', 'Aquário', 'Peixes', 'Sol', 'Plutão · Fogo', 'Saturno'][i] }));

// 56 Arcanos Menores: número/figura + naipe (elemento)
const NAIPES = [['Paus', 'faisca', 'ação e vontade', 'Fogo'], ['Copas', 'coracao', 'emoções e afetos', 'Água'], ['Espadas', 'balanca', 'mente, ideias e conflitos', 'Ar'], ['Ouros', 'coroa', 'matéria, corpo e recursos', 'Terra']];
const POSTOS = [['Ás', 'começo'], ['2', 'escolha e parceria'], ['3', 'crescimento'], ['4', 'estabilidade'], ['5', 'conflito e ajuste'], ['6', 'harmonia'], ['7', 'avaliação'], ['8', 'movimento e prática'], ['9', 'quase lá'], ['10', 'conclusão'], ['Valete', 'mensagem e aprendizado'], ['Cavaleiro', 'avanço'], ['Rainha', 'domínio acolhedor'], ['Rei', 'domínio firme']];
export const MENORES = NAIPES.flatMap(([naipe, simbolo, campo, elemento]) => POSTOS.map(([p, ideia]) => ({ nome: `${p} de ${naipe}`, simbolo, luz: `${ideia} em ${campo}`, sombra: `${ideia} travado em ${campo}`, astro: elemento })));
export const TARO = [...ARCANOS, ...MENORES];

export const CIGANO = p(`Cavaleiro|faisca|notícias e movimento chegando;Trevo|folha|sorte breve, aproveite;Navio|mundo|viagem, expansão;Casa|torre|segurança e família;Árvore|folha|saúde, raízes, tempo;Nuvens|gota|dúvida que passa;Serpente|chave|estratégia, atenção a armadilhas;Caixão|folha|fim de um ciclo;Buquê|flor|alegria, convite, presente;Foice|lua|corte e decisão rápida;Chicote|roda|repetição, treino, discussão;Pássaros|faisca|conversas e agitação;Criança|estrela|começo e leveza;Raposa|chave|esperteza, cuidado com atalhos;Urso|leao|força e proteção;Estrela|estrela|orientação e metas;Cegonha|roda|mudança boa;Cachorro|coracao|amizade leal;Torre|torre|instituições, tempo só;Jardim|flor|encontros e vida social;Montanha|torre|obstáculo que pede constância;Caminhos|balanca|escolha entre opções;Ratos|gota|desgaste, distrações;Coração|coracao|amor e entusiasmo;Anel|coroa|compromisso;Livro|livro|estudo, algo a descobrir;Carta|livro|mensagem, documento, resultado;Homem|sol|figura masculina importante;Mulher|lua|você ou figura feminina;Lírios|flor|maturidade e paz;Sol|sol|sucesso e energia;Lua|lua|reconhecimento e emoção;Chave|chave|solução à vista;Peixes|gota|abundância;Âncora|balanca|estabilidade, permanência;Cruz|lanterna|provação com aprendizado`, ';').map(([nome, simbolo, luz]) => ({ nome, simbolo, luz }));

export const SIMBOLOS = {
  sol: '<circle cx="24" cy="24" r="9"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6"/>',
  lua: '<path d="M30 6a19 19 0 1 0 12 28A16 16 0 0 1 30 6z"/>',
  estrela: '<path d="M24 4l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/>',
  faisca: '<path d="M18 8l4 12 12 4-12 4-4 12-4-12-10-4 10-4zM36 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  flor: '<circle cx="24" cy="24" r="5"/><path d="M24 19c-8-18 8-18 0 0M29 24c18-8 18 8 0 0M24 29c8 18-8 18 0 0M19 24c-18 8-18-8 0 0"/>',
  coroa: '<path d="M7 36l-2-24 11 10 8-15 8 15 11-10-2 24zM8 42h32"/>',
  livro: '<path d="M24 12Q14 5 4 10v28q10-4 20 3 10-7 20-3V10q-10-5-20 2zM24 12v29"/>',
  coracao: '<path d="M24 42C-10 20 12-2 24 14 36-2 58 20 24 42z"/>',
  roda: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="6"/><path d="M24 5v13M24 30v13M5 24h13M30 24h13M11 11l9 9M28 28l9 9M37 11l-9 9M20 28l-9 9"/>',
  leao: '<circle cx="24" cy="25" r="11"/><path d="M24 4l4 8 9-4-1 10 9 3-8 6 6 9-11 1-1 9-7-6-7 6-1-9-11-1 6-9-8-6 9-3-1-10 9 4zM20 23h.1M28 23h.1M20 30q4 3 8 0"/>',
  lanterna: '<path d="M16 16h16l3 22H13zM19 16q0-10 5-10t5 10M13 42h22M24 22q7 8 0 12-7-4 0-12"/>',
  balanca: '<path d="M24 7v34M12 42h24M8 13h32M8 13L3 28h12zM40 13l-7 15h12z"/>',
  gota: '<path d="M24 5q15 18 15 25a15 15 0 0 1-30 0q0-7 15-25zM17 31q1 7 8 8"/>',
  folha: '<path d="M8 40C4 16 20 6 42 6c0 24-12 36-34 34zM8 40L30 18"/>',
  chave: '<circle cx="15" cy="17" r="10"/><path d="M22 24l20 20M34 36l6-6M39 41l5-5"/>',
  torre: '<path d="M13 43V17h22v26zM13 17V7h5v5h4V7h4v5h4V7h5v10M21 43V32h6v11M6 43h36"/>',
  mundo: '<circle cx="24" cy="24" r="19"/><ellipse cx="24" cy="24" rx="9" ry="19"/><path d="M5 24h38M8 14h32M8 34h32"/>'
};
export const simbolo = n => `<svg viewBox="0 0 48 48" class="simbolo" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMBOLOS[n]}</svg>`;
