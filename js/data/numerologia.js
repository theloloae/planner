// Numerologia pitagórica. Cada número mostra a conta, para dar para conferir.
const soma = s => [...String(s)].reduce((a, c) => a + (+c || 0), 0);
export const reduzir = (n, mestres = true) => { while (n > 9 && !(mestres && (n === 11 || n === 22 || n === 33))) n = soma(n); return n; };
export const arcano = n => { while (n > 22) n = soma(n); return n % 22; }; // 22 = O Louco (0)
const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
const limpa = s => s.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
const valor = l => (LETRAS.indexOf(l) % 9) + 1;
const nomeNum = (nome, filtro) => reduzir([...limpa(nome)].filter(filtro).reduce((a, l) => a + valor(l), 0));

export function mapa(nasc, nome, ano = 2027) {
  const [a, m, d] = nasc.split('-').map(Number);
  const rd = reduzir(d), rm = reduzir(m), ra = reduzir(a);
  const caminho = reduzir(rd + rm + ra);
  const digitos = soma(`${d}${m}${a}`);
  const anual = soma(`${d}${m}${ano}`);
  const pessoal = reduzir(anual, false);
  const [s1, s2, s3] = [reduzir(d, false), reduzir(m, false), reduzir(a, false)];
  const p1 = reduzir(s2 + s1), p2 = reduzir(s1 + s3), p3 = reduzir(p1 + p2), p4 = reduzir(s2 + s3);
  const c1 = Math.abs(s2 - s1), c2 = Math.abs(s1 - s3);
  const fim1 = 36 - reduzir(caminho, false);
  const idade = ano - a;
  const fases = [[0, fim1], [fim1 + 1, fim1 + 9], [fim1 + 10, fim1 + 18], [fim1 + 19, 120]]
    .map(([de, ate], i) => ({ de, ate, pinaculo: [p1, p2, p3, p4][i], desafio: [c1, c2, Math.abs(c1 - c2), Math.abs(s2 - s3)][i], atual: idade >= de && idade <= ate }));
  const letras = filtro => [...limpa(nome)].filter(filtro).reduce((t, l) => t + valor(l), 0);
  const tarologico = {
    personalidade: arcano(letras(l => !'aeiou'.includes(l))), alma: arcano(letras(l => 'aeiou'.includes(l))), destino: arcano(letras(() => true)),
    sombra: arcano(Math.abs(d - m) || d),
    contas: { personalidade: `consoantes do nome = ${letras(l => !'aeiou'.includes(l))}`, alma: `vogais do nome = ${letras(l => 'aeiou'.includes(l))}`, destino: `todas as letras = ${letras(() => true)}`, sombra: `dia − mês = ${Math.abs(d - m)}` },
    mensais: Array.from({ length: 12 }, (_, i) => arcano(arcano(anual) + i + 1)),
    doDia: (mes, diaMes) => arcano(arcano(anual) + mes + diaMes)
  };
  return {
    ...tarologico,
    idade, caminho, contaCaminho: `dia ${rd} + mês ${rm} + ano ${ra} = ${rd + rm + ra}`,
    arcanoPessoal: arcano(digitos), contaPessoal: `soma dos algarismos da data = ${digitos}`,
    arcanoAnual: arcano(anual), contaAnual: `algarismos de ${d}/${m}/${ano} = ${anual}`, anoPessoal: pessoal,
    aniversario: reduzir(d), atitude: reduzir(d + m),
    expressao: nomeNum(nome, () => true), alma: nomeNum(nome, l => 'aeiou'.includes(l)), personalidade: nomeNum(nome, l => !'aeiou'.includes(l)),
    ciclos: [['Formação (mês)', rm], ['Realização (dia)', rd], ['Colheita (ano)', ra]],
    fases, meses: Array.from({ length: 12 }, (_, i) => reduzir(pessoal + i + 1, false))
  };
}
export const NUMEROS = {
  0: ['escolha livre', 'o desafio muda conforme o momento'],
  1: ['iniciativa e autonomia', 'começar sem esperar aprovação'],
  2: ['parceria e sensibilidade', 'pedir ajuda e ter paciência'],
  3: ['expressão e criatividade', 'não se espalhar em mil ideias'],
  4: ['construção e método', 'constância sem rigidez'],
  5: ['liberdade e mudança', 'manter o foco entre novidades'],
  6: ['cuidado e responsabilidade', 'não carregar o que é dos outros'],
  7: ['estudo e análise', 'confiar sem precisar saber tudo'],
  8: ['realização e gestão', 'medir valor além do resultado'],
  9: ['visão ampla e generosidade', 'saber encerrar ciclos'],
  11: ['inspiração e intuição', 'transformar ansiedade em propósito'],
  22: ['construir algo grande', 'dividir o grande em etapas'],
  33: ['servir e ensinar', 'cuidar de si primeiro']
};
export function vinculo(x, y) {
  const g = n => [[1, 5, 7], [2, 4, 8], [3, 6, 9]].findIndex(t => t.includes(reduzir(n, false)));
  if (x === y) return ['Espelho', 'Vocês funcionam de um jeito parecido. A força é a compreensão; o cuidado é repetir os mesmos pontos cegos.'];
  if (g(x) === g(y)) return ['Afinidade', 'Ritmos que combinam. Aproveitem para construir rotinas e planos juntos.'];
  if ((reduzir(x, false) + reduzir(y, false)) % 2) return ['Complemento', 'Um traz o que falta no outro. Combinem expectativas em voz alta.'];
  return ['Aprendizado', 'Jeitos diferentes de ver as coisas. Escutar antes de responder faz muita diferença.'];
}
