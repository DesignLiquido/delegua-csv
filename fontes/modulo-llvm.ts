import { objetoCsvParaTexto, RegistroCsv, TabelaCsv, textoParaObjetoCsv } from './csv';
import { OpcoesCsvInterface } from './opcoes-csv-interface';

/**
 * Funções do módulo `csv` com a interface da realização llvm, em que a tabela é um objeto opaco
 * (`opaco:csv`) e o separador é o código do caractere (44 para `,`, 59 para `;`).
 *
 * No node, a "tabela opaca" é a própria tabela do JavaScript (vetor de vetores de textos, ou de
 * dicionários quando lida com `cabecalho`): programas que a acessam diretamente continuam funcionando.
 */

/** Separador da realização llvm (código do caractere), ou as opções do node (dicionário). */
export type SeparadorOuOpcoesCsv = number | string | OpcoesCsvInterface | undefined | null;

/** Opções do node a partir do código do caractere separador, de um texto separador ou de opções. */
export function opcoesDeSeparador(separadorOuOpcoes: SeparadorOuOpcoesCsv): OpcoesCsvInterface | undefined {
    if (typeof separadorOuOpcoes === 'number') {
        return { delimitador: String.fromCharCode(separadorOuOpcoes) };
    }
    if (typeof separadorOuOpcoes === 'string') {
        return { delimitador: separadorOuOpcoes };
    }
    return separadorOuOpcoes ?? undefined;
}

/** Linha da tabela como vetor de células: registros (dicionários) dão seus valores, na ordem das chaves. */
function celulasDaLinha(linha: unknown): unknown[] {
    if (Array.isArray(linha)) return linha;
    if (linha !== null && typeof linha === 'object') return Object.values(linha as RegistroCsv);
    return [];
}

/** Converte texto CSV em tabela. */
export function textoParaTabelaCsv(interpretador: any, texto: string, separador?: SeparadorOuOpcoesCsv) {
    return textoParaObjetoCsv(interpretador, texto, opcoesDeSeparador(separador));
}

/** Converte a tabela em texto CSV. */
export function tabelaCsvParaTexto(interpretador: any, tabela: TabelaCsv, separador?: SeparadorOuOpcoesCsv): string {
    return objetoCsvParaTexto(interpretador, tabela, opcoesDeSeparador(separador));
}

/** Número de linhas da tabela. */
export function totalLinhas(_: any, tabela: unknown): number {
    return Array.isArray(tabela) ? tabela.length : 0;
}

/** Número de colunas da tabela: o da linha com mais células, como na realização llvm. */
export function totalColunas(_: any, tabela: unknown): number {
    return Array.isArray(tabela) ? tabela.reduce((maior, linha) => Math.max(maior, celulasDaLinha(linha).length), 0) : 0;
}

/** Texto da célula na linha e coluna informadas (a partir de 0), ou `nulo` fora dos limites. */
export function obterCelula(_: any, tabela: unknown, linha: number, coluna: number): string | null {
    if (!Array.isArray(tabela) || !Number.isInteger(linha) || linha < 0 || linha >= tabela.length) return null;
    const celulas = celulasDaLinha(tabela[linha]);
    if (!Number.isInteger(coluna) || coluna < 0 || coluna >= celulas.length) return null;
    const celula = celulas[coluna];
    return celula === null || celula === undefined ? null : String(celula);
}

/** No node, a memória da tabela é liberada pelo coletor de lixo: nada a fazer. */
export function liberar(_: any, _tabela: unknown): void {}

/** Caminho resolvido a partir do diretório base do interpretador, quando relativo. */
function resolverCaminho(interpretador: { diretorioBase?: string } | undefined, caminho: string): string {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const caminhos = require('path');
    return caminhos.resolve(interpretador?.diretorioBase ?? process.cwd(), caminho);
}

/** Lê o arquivo CSV do caminho informado, ou `nulo` se ele não puder ser lido. */
export async function lerCsvDoCaminho(
    interpretador: { diretorioBase?: string } | undefined,
    caminho: string,
    separador?: SeparadorOuOpcoesCsv
) {
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const conteudo: string = await require('fs').promises.readFile(resolverCaminho(interpretador, caminho), 'utf8');
        return textoParaObjetoCsv(interpretador, conteudo, opcoesDeSeparador(separador));
    } catch {
        return null;
    }
}

/** Escreve a tabela no arquivo CSV do caminho informado. */
export async function escreverCsvNoCaminho(
    interpretador: { diretorioBase?: string } | undefined,
    caminho: string,
    tabela: TabelaCsv,
    separador?: SeparadorOuOpcoesCsv
): Promise<void> {
    const conteudo = objetoCsvParaTexto(interpretador, tabela, opcoesDeSeparador(separador));
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    await require('fs').promises.writeFile(resolverCaminho(interpretador, caminho), conteudo, 'utf8');
}
