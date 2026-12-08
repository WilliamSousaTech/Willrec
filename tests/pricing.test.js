// Testes da tabela de preços (js/pricing.js): a mesma função roda no navegador e no servidor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    OPCOES, PRECOS, calcularFaixa, ehSobConsulta, mensagemWhatsapp, orcamentoPadrao, validarRespostas,
} from '../js/pricing.js';

const base = {
    perfil: 'Evento Pessoal', subtipo: 'Show', horas: 'Até 2h',
    local: 'Teresina, mesma região', prazo: 'Sem pressa', entregavel: 'Só o vídeo bruto',
};

// Todas as combinações válidas do quiz (perfis com preço).
function* combinacoes() {
    for (const perfil of ['Evento Pessoal', 'Freelancer/Criador de Conteúdo'])
        for (const subtipo of OPCOES.subtipo[perfil])
            for (const horas of OPCOES.horas)
                for (const local of OPCOES.local)
                    for (const prazo of OPCOES.prazo)
                        for (const entregavel of OPCOES.entregavel)
                            yield { perfil, subtipo, horas, local, prazo, entregavel };
}

test('toda combinação válida devolve faixa coerente (piso, múltiplo de 5, min < max)', () => {
    let n = 0;
    for (const r of combinacoes()) {
        const q = calcularFaixa(r);
        if (q.consulta) { assert.ok(ehSobConsulta(r)); continue; }
        n++;
        assert.ok(q.min >= PRECOS.pisoAbsoluto, JSON.stringify(r));
        assert.ok(q.max >= q.min + 20, JSON.stringify(r));
        assert.equal(q.min % 5, 0); assert.equal(q.max % 5, 0);
        assert.equal(q.faixa_preco, `R$${q.min}-${q.max}`);
    }
    assert.ok(n > 500, `poucas combinações testadas: ${n}`);
});

test('casamento com cobertura completa no dia inteiro começa em R$500', () => {
    const q = calcularFaixa({ ...base, subtipo: 'Casamento', horas: 'Dia inteiro', entregavel: 'Reels + Stories em tempo real' });
    assert.ok(q.min >= PRECOS.eventoGrande.minimo);
    assert.equal(q.pacote, 'Cobertura Completa');
});

test('casamento só com vídeo bruto segue a tabela normal', () => {
    const q = calcularFaixa({ ...base, subtipo: 'Casamento', horas: 'Dia inteiro' });
    assert.ok(q.min < PRECOS.eventoGrande.minimo);
    assert.equal(q.pacote, 'Cobertura de Evento');
});

test('urgência e distância nunca baixam o preço', () => {
    const normal = calcularFaixa(base);
    const urgente = calcularFaixa({ ...base, prazo: 'Essa semana' });
    const longe = calcularFaixa({ ...base, local: 'Fora de Teresina' });
    assert.ok(urgente.min >= normal.min && urgente.max >= normal.max);
    assert.ok(longe.min >= normal.min && longe.max >= normal.max);
});

test('mais horas nunca custa menos', () => {
    const [a, b, c] = OPCOES.horas.map((horas) => calcularFaixa({ ...base, horas }));
    assert.ok(a.min <= b.min && b.min <= c.min);
});

test('perfis sob consulta não têm preço', () => {
    for (const perfil of ['Político/Institucional', 'Comercial/Empresa']) {
        const q = calcularFaixa({ perfil });
        assert.equal(q.consulta, true); assert.equal(q.faixa_preco, 'sob consulta');
    }
    assert.equal(calcularFaixa({ perfil: 'Freelancer/Criador de Conteúdo', subtipo: 'Sim' }).pacote, 'Parceria Recorrente');
});

test('validarRespostas recusa valores fora das opções e descarta campos extras', () => {
    assert.equal(validarRespostas(null).ok, false);
    assert.equal(validarRespostas({ ...base, perfil: 'Hacker' }).ok, false);
    assert.equal(validarRespostas({ ...base, horas: '99h' }).ok, false);
    assert.equal(validarRespostas({ ...base, subtipo: '<script>' }).ok, false);
    const v = validarRespostas({ ...base, extra: 'ignorar', __proto__: { x: 1 } });
    assert.equal(v.ok, true);
    assert.deepEqual(Object.keys(v.respostas).sort(), Object.keys(base).sort());
    assert.deepEqual(validarRespostas({ perfil: 'Comercial/Empresa', horas: 'x' }), { ok: true, respostas: { perfil: 'Comercial/Empresa' } });
});

test('mensagem do WhatsApp traz o nome e a faixa', () => {
    const q = calcularFaixa(base);
    const m = mensagemWhatsapp(base, q, '  Ana  ');
    assert.match(m, /Meu nome é Ana\./);
    assert.ok(m.includes(q.faixa_preco));
    assert.doesNotMatch(mensagemWhatsapp(base, q), /Meu nome/);
});

test('orcamentoPadrao junta faixa, resumo e mensagem sem IA', () => {
    const o = orcamentoPadrao(base, 'Ana');
    assert.equal(o.source, 'regra');
    assert.ok(o.resumo.includes(o.faixa_preco) && o.mensagem_whatsapp.includes('Ana'));
});
