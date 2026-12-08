import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

import { DeleguaModuloCsv } from '../fontes/delegua-modulo';
import {
    escreverCsvNoCaminho,
    lerCsvDoCaminho,
    obterCelula,
    tabelaCsvParaTexto,
    textoParaTabelaCsv,
    totalColunas,
    totalLinhas,
} from '../fontes';

describe('Interface da realização llvm', () => {
    it('aceita o separador como código do caractere, e ainda as opções do node', () => {
        const tabela: any = textoParaTabelaCsv(undefined, 'a;b\nc;d;e', 59);
        expect(tabela).toEqual([['a', 'b'], ['c', 'd', 'e']]);
        expect(tabelaCsvParaTexto(undefined, tabela, 44)).toBe('a,b\nc,d,e');
        expect(textoParaTabelaCsv(undefined, 'a|b', { delimitador: '|' })).toEqual([['a', 'b']]);
        expect(textoParaTabelaCsv(undefined, 'a,b')).toEqual([['a', 'b']]);
    });

    it('inspeciona a tabela como a realização llvm', () => {
        const tabela: any = textoParaTabelaCsv(undefined, 'nome,idade\nAna,30\nBeto', 44);
        expect(totalLinhas(undefined, tabela)).toBe(3);
        expect(totalColunas(undefined, tabela)).toBe(2);
        expect(obterCelula(undefined, tabela, 1, 0)).toBe('Ana');
        expect(obterCelula(undefined, tabela, 2, 1)).toBeNull();
        expect(obterCelula(undefined, tabela, 5, 0)).toBeNull();
        const registros: any = textoParaTabelaCsv(undefined, 'nome,idade\nAna,30', { cabecalho: true });
        expect(obterCelula(undefined, registros, 0, 1)).toBe('30');
        expect(totalLinhas(undefined, 'não é tabela')).toBe(0);
    });

    it('lê e escreve arquivos a partir do diretório base, com nulo em caso de falha', async () => {
        const diretorio = fs.mkdtempSync(path.join(os.tmpdir(), 'delegua-csv-'));
        try {
            const interpretador = { diretorioBase: diretorio };
            await escreverCsvNoCaminho(interpretador, 'dados.csv', [['x', 'y'], ['1', '2']], 59);
            expect(fs.readFileSync(path.join(diretorio, 'dados.csv'), 'utf8')).toBe('x;y\n1;2');
            expect(await lerCsvDoCaminho(interpretador, 'dados.csv', 59)).toEqual([['x', 'y'], ['1', '2']]);
            expect(await lerCsvDoCaminho(interpretador, 'nao-existe.csv', 44)).toBeNull();
        } finally {
            fs.rmSync(diretorio, { recursive: true, force: true });
        }
    });

    it('publica a interface da realização llvm e mantém tipos do node para o avaliador sintático', () => {
        const m: any = DeleguaModuloCsv;
        expect(m.textoParaObjetoCsv.tipoRetornoPublicado).toBe('opaco:csv');
        expect(m.textoParaObjetoCsv.argumentosPublicados).toEqual([
            { nome: 'texto', tipo: 'texto' },
            { nome: 'separador', tipo: 'inteiro' },
        ]);
        expect(m.obterCelula.argumentos[0]).toEqual({ nome: 'tabela', tipo: 'qualquer', tipoPublicado: 'opaco:csv' });
        for (const membro of Object.values<any>(m)) {
            expect(typeof membro.funcao).toBe('function');
            expect(membro.tipoRetorno).not.toMatch(/^opaco:/);
            for (const argumento of membro.argumentos) expect(argumento.tipo).not.toMatch(/^opaco:/);
        }
    });
});
