import { vetorDicionariosParaCsv } from './csv';
import {
    escreverCsvNoCaminho,
    lerCsvDoCaminho,
    liberar,
    obterCelula,
    tabelaCsvParaTexto,
    textoParaTabelaCsv,
    totalColunas,
    totalLinhas,
} from './modulo-llvm';

/**
 * Tabela CSV: no node, um vetor de vetores (ou de dicionários); publicada como `opaco:csv`, o tipo da
 * realização llvm. O separador publicado é o da realização llvm (código do caractere); o node também
 * aceita, no mesmo argumento, um dicionário de opções.
 */
const argumentoTabela = (nome: string) => ({ nome, tipo: 'qualquer', tipoPublicado: 'opaco:csv' });
const argumentoSeparador = { nome: 'separador', tipo: 'qualquer', tipoPublicado: 'inteiro' };

const definicaoTextoParaObjetoCsv = {
    tipoRetorno: 'qualquer',
    tipoRetornoPublicado: 'opaco:csv',
    funcao: textoParaTabelaCsv,
    argumentosPublicados: [{ nome: 'texto', tipo: 'texto' }, { nome: 'separador', tipo: 'inteiro' }],
    argumentos: [
        {
            nome: 'texto',
            tipo: 'texto'
        },
        {
            nome: 'opcoes',
            tipo: 'qualquer'
        }
    ],
    documentacao:
        '# `csv.textoParaObjetoCsv(texto, separador)`\n\n' +
        'Converte um texto CSV em uma tabela (vetor de vetores) ou uma lista de registros (vetor de dicionários).\n\n' +
        '## Parâmetros\n\n' +
        '- `texto`: O texto CSV a ser analisado.\n' +
        '- `separador`: Código do caractere separador (44 para `,`, 59 para `;`), como na realização llvm.\n' +
        '  No node, também pode ser um dicionário com opções de análise:\n' +
        '  - `delimitador`: Caractere delimitador (padrão: `,`).\n' +
        '  - `aspas`: Caractere de aspas (padrão: `"`).\n' +
        '  - `quebraLinha`: Caractere de quebra de linha (padrão: `\\n`).\n' +
        '  - `cabecalho`: Se `verdadeiro`, retorna vetor de dicionários (padrão: `falso`).\n' +
        '  - `ignorarLinhasVazias`: Se `verdadeiro`, ignora linhas vazias (padrão: `verdadeiro`).\n\n' +
        '## Retorno\n\n' +
        'Retorna um vetor de vetores (tabela) ou um vetor de dicionários (se `cabecalho` for `verdadeiro`).\n\n' +
        '## Exemplo de Código\n\n' +
        '```delegua\n' +
        'importar tudo como csv de \'csv\'\n\n' +
        'var texto = "nome,idade\\nAna,30\\nBeto,25"\n\n' +
        '// Como tabela (vetor de vetores)\n' +
        'var tabela = csv.textoParaObjetoCsv(texto)\n' +
        'escreva(tabela) // [[\'nome\', \'idade\'], [\'Ana\', \'30\'], [\'Beto\', \'25\']]\n\n' +
        '// Como lista de registros (vetor de dicionários)\n' +
        'var registros = csv.textoParaObjetoCsv(texto, { \'cabecalho\': verdadeiro })\n' +
        'escreva(registros) // [{\'nome\': \'Ana\', \'idade\': \'30\'}, {\'nome\': \'Beto\', \'idade\': \'25\'}]\n' +
        '```'
};

const definicaoObjetoCsvParaTexto = {
    tipoRetorno: 'texto',
    funcao: tabelaCsvParaTexto,
    argumentosPublicados: [{ nome: 'tabela', tipo: 'opaco:csv' }, { nome: 'separador', tipo: 'inteiro' }],
    argumentos: [
        {
            nome: 'linhas',
            tipo: 'qualquer'
        },
        {
            nome: 'opcoes',
            tipo: 'qualquer'
        }
    ],
    documentacao:
        '# `csv.objetoCsvParaTexto(tabela, separador)`\n\n' +
        'Converte uma tabela (vetor de vetores) em um texto CSV.\n\n' +
        '## Parâmetros\n\n' +
        '- `tabela`: A tabela (vetor de vetores) a ser convertida.\n' +
        '- `separador`: Código do caractere separador (44 para `,`, 59 para `;`), como na realização llvm.\n' +
        '  No node, também pode ser um dicionário com opções de serialização:\n' +
        '  - `delimitador`: Caractere delimitador (padrão: `,`).\n' +
        '  - `aspas`: Caractere de aspas (padrão: `"`).\n' +
        '  - `quebraLinha`: Caractere de quebra de linha (padrão: `\\n`).\n\n' +
        '## Retorno\n\n' +
        'Retorna o texto CSV resultante.\n\n' +
        '## Exemplo de Código\n\n' +
        '```delegua\n' +
        'importar tudo como csv de \'csv\'\n\n' +
        'var linhas = [\n' +
        '    [\'nome\', \'idade\'],\n' +
        '    [\'Ana\', \'30\'],\n' +
        '    [\'Beto\', \'25\']\n' +
        ']\n\n' +
        'var texto = csv.objetoCsvParaTexto(linhas)\n' +
        'escreva(texto)\n' +
        '// nome,idade\n' +
        '// Ana,30\n' +
        '// Beto,25\n' +
        '```'
};

const definicaoVetorDicionariosParaCsv = {
    tipoRetorno: 'texto',
    funcao: vetorDicionariosParaCsv,
    argumentos: [
        {
            nome: 'registros',
            tipo: 'qualquer'
        },
        {
            nome: 'colunas',
            tipo: 'qualquer'
        },
        {
            nome: 'opcoes',
            tipo: 'qualquer'
        }
    ],
    documentacao:
        '# `csv.vetorDicionariosParaCsv(registros, colunas?, opcoes?)`\n\n' +
        'Converte um vetor de dicionários em um texto CSV. Gera automaticamente o cabeçalho com os nomes das colunas.\n\n' +
        '## Parâmetros\n\n' +
        '- `registros`: O vetor de dicionários a ser convertido.\n' +
        '- `colunas` (opcional): Vetor com os nomes das colunas a incluir e sua ordem. Se não informado, usa as chaves do primeiro registro.\n' +
        '- `opcoes` (opcional): Dicionário com opções de serialização.\n' +
        '  - `delimitador`: Caractere delimitador (padrão: `,`).\n' +
        '  - `aspas`: Caractere de aspas (padrão: `"`).\n' +
        '  - `quebraLinha`: Caractere de quebra de linha (padrão: `\\n`).\n\n' +
        '## Retorno\n\n' +
        'Retorna o texto CSV resultante, incluindo a linha de cabeçalho.\n\n' +
        '## Exemplo de Código\n\n' +
        '```delegua\n' +
        'importar tudo como csv de \'csv\'\n\n' +
        'var registros = [\n' +
        '    { \'nome\': \'Ana\', \'idade\': 28, \'cidade\': \'Rio de Janeiro\' },\n' +
        '    { \'nome\': \'Bruno\', \'idade\': 34, \'cidade\': \'São Paulo\' },\n' +
        '    { \'nome\': \'Carla\', \'idade\': 23, \'cidade\': \'Belo Horizonte\' }\n' +
        ']\n\n' +
        '// Usando todas as colunas\n' +
        'var texto = csv.vetorDicionariosParaCsv(registros)\n' +
        'escreva(texto)\n' +
        '// nome,idade,cidade\n' +
        '// Ana,28,Rio de Janeiro\n' +
        '// Bruno,34,São Paulo\n' +
        '// Carla,23,Belo Horizonte\n\n' +
        '// Selecionando colunas específicas\n' +
        'var texto2 = csv.vetorDicionariosParaCsv(registros, [\'cidade\', \'nome\'])\n' +
        'escreva(texto2)\n' +
        '// cidade,nome\n' +
        '// Rio de Janeiro,Ana\n' +
        '// São Paulo,Bruno\n' +
        '// Belo Horizonte,Carla\n' +
        '```'
};

export const DeleguaModuloCsv = {
    textoParaObjetoCsv: definicaoTextoParaObjetoCsv,
    objetoCsvParaTexto: definicaoObjetoCsvParaTexto,
    vetorDicionariosParaCsv: definicaoVetorDicionariosParaCsv,

    // Mesma interface da realização llvm.
    lerCsv: {
        tipoRetorno: 'qualquer',
        tipoRetornoPublicado: 'opaco:csv',
        funcao: lerCsvDoCaminho,
        argumentos: [{ nome: 'caminho', tipo: 'texto' }, argumentoSeparador],
        documentacao: 'Lê o arquivo CSV do caminho informado, ou `nulo` se ele não puder ser lido.'
    },
    escreverCsv: {
        tipoRetorno: 'vazio',
        funcao: escreverCsvNoCaminho,
        argumentos: [{ nome: 'caminho', tipo: 'texto' }, argumentoTabela('tabela'), argumentoSeparador],
        documentacao: 'Escreve a tabela no arquivo CSV do caminho informado.'
    },
    totalLinhas: {
        tipoRetorno: 'inteiro',
        funcao: totalLinhas,
        argumentos: [argumentoTabela('tabela')],
        documentacao: 'Número de linhas da tabela.'
    },
    totalColunas: {
        tipoRetorno: 'inteiro',
        funcao: totalColunas,
        argumentos: [argumentoTabela('tabela')],
        documentacao: 'Número de colunas da tabela.'
    },
    obterCelula: {
        tipoRetorno: 'texto',
        funcao: obterCelula,
        argumentos: [argumentoTabela('tabela'), { nome: 'linha', tipo: 'inteiro' }, { nome: 'coluna', tipo: 'inteiro' }],
        documentacao: 'Texto da célula na linha e coluna informadas (a partir de 0), ou `nulo` fora dos limites.'
    },
    liberar: {
        tipoRetorno: 'vazio',
        funcao: liberar,
        argumentos: [argumentoTabela('tabela')],
        documentacao: 'Libera a tabela antes do fim do seu ciclo de vida.'
    }
};
