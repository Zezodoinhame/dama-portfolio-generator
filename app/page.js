'use client';
import { useState, useEffect } from 'react';

const BCB_API = 'https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata';

async function fetchFocusData() {
  const nextYear = new Date().getFullYear() + 1;
  const indicators = ['Selic', 'IPCA', 'PIB Total', 'Câmbio'];
  const results = {};
  for (const indicador of indicators) {
    try {
      const url = `${BCB_API}/ExpectativasMercadoAnuais?$filter=Indicador eq '${indicador}' and DataReferencia eq '${nextYear}'&$orderby=Data desc&$top=1&$format=json`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.value && data.value[0]) {
        results[indicador] = { mediana: data.value[0].Mediana, media: data.value[0].Media, data: data.value[0].Data };
      }
    } catch (e) { console.error(e); }
  }
  return results;
}

async function fetchCDI() {
  try {
    const response = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.4189/dados/ultimos/1?formato=json');
    const data = await response.json();
    return data && data[0] ? { valor: parseFloat(data[0].valor), data: data[0].data } : null;
  } catch (e) { return null; }
}

function FileDownIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
    </svg>
  );
}

function RefreshIcon({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  );
}

export default function Home() {
  const [portfolio, setPortfolio] = useState([
    { id: 1, produto: '', taxa: '', juros: 'MENSAL', tributacao: 'ISENTO', prazo: '2026', valor: '' }
  ]);
  const [clientName, setClientName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [focusData, setFocusData] = useState(null);
  const [cdiAtual, setCdiAtual] = useState(null);
  const [loadingFocus, setLoadingFocus] = useState(true);

  const jurosOptions = ['MENSAL', 'TRIMESTRAL', 'SEMESTRAL', 'ANUAL', 'BULLET'];
  const tributacaoOptions = ['ISENTO', 'REGRESSIVA'];

  useEffect(() => { loadFocusData(); }, []);

  const loadFocusData = async () => {
    setLoadingFocus(true);
    try {
      const [focus, cdi] = await Promise.all([fetchFocusData(), fetchCDI()]);
      setFocusData(focus);
      setCdiAtual(cdi);
    } catch (e) {
      setFocusData({ 'Selic': { mediana: 12.25 }, 'IPCA': { mediana: 4.20 }, 'PIB Total': { mediana: 1.80 }, 'Câmbio': { mediana: 5.50 } });
      setCdiAtual({ valor: 14.25 });
    }
    setLoadingFocus(false);
  };

  const addRow = () => {
    setPortfolio([...portfolio, { id: Date.now(), produto: '', taxa: '', juros: 'MENSAL', tributacao: 'ISENTO', prazo: '2026', valor: '' }]);
  };

  const removeRow = (id) => {
    if (portfolio.length > 1) {
      setPortfolio(portfolio.filter(p => p.id !== id));
    }
  };

  const updateRow = (id, field, value) => {
    setPortfolio(portfolio.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const parseValor = (str) => parseFloat(String(str).replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  const formatCurrency = (v) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  const totalPatrimonio = portfolio.reduce((sum, p) => sum + parseValor(p.valor), 0);
  const isentos = portfolio.filter(p => p.tributacao === 'ISENTO').reduce((sum, p) => sum + parseValor(p.valor), 0);
  const percIsento = totalPatrimonio > 0 ? Math.round((isentos / totalPatrimonio) * 100) : 0;
  const ativosValidos = portfolio.filter(p => p.produto && parseValor(p.valor) > 0);
  const isValid = ativosValidos.length > 0 && totalPatrimonio > 0;

  const selic = focusData?.['Selic']?.mediana || 12.25;
  const ipca = focusData?.['IPCA']?.mediana || 4.20;
  const pib = focusData?.['PIB Total']?.mediana || 1.80;
  const cambio = focusData?.['Câmbio']?.mediana || 5.50;
  const cdi = cdiAtual?.valor || 14.25;

  const handleGenerate = async () => {
    setGenerating(true);
    
    try {
      const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, BorderStyle, ShadingType } = await import('docx');
      
      const NAVY = '1A365D', GREEN = '38A169', ORANGE = 'DD6B20', GRAY = '4A5568', LIGHT_GRAY = '718096', SILVER = 'E2E8F0', WHITE = 'FFFFFF', RED = 'E53E3E', BLUE = '3182CE';
      
      const noBorder = { style: BorderStyle.NONE, size: 0, color: WHITE };
      const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
      const thinBorder = { style: BorderStyle.SINGLE, size: 1, color: SILVER };
      const thinBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

      const projections = [];
      let patrimonio = totalPatrimonio;
      const taxas = [selic/100 + 0.01, (selic-1)/100 + 0.01, (selic-2)/100 + 0.01, (selic-2.5)/100 + 0.01];
      for (let i = 0; i < 4; i++) {
        const inicial = patrimonio;
        const rendimento = patrimonio * taxas[i];
        patrimonio += rendimento;
        projections.push({ ano: 2026 + i, inicial, rendimento, final: patrimonio, acumulado: ((patrimonio / totalPatrimonio) - 1) * 100 });
      }

      const headerRow = new TableRow({
        children: ['Produto', 'Taxa', 'Juros', 'Tributação', 'Prazo', 'Valor'].map(text => 
          new TableCell({
            borders: thinBorders,
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 80, right: 80 },
            children: [new Paragraph({ alignment: text === 'Valor' ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text, font: 'Arial', size: 14, bold: true, color: WHITE })] })]
          })
        )
      });

      const dataRows = ativosValidos.map((p, i) => 
        new TableRow({
          children: [
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ children: [new TextRun({ text: p.produto, font: 'Arial', size: 14, bold: true, color: NAVY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.taxa, font: 'Arial', size: 14, color: GRAY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.juros, font: 'Arial', size: 14, color: GRAY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.tributacao, font: 'Arial', size: 13, bold: true, color: p.tributacao === 'ISENTO' ? GREEN : ORANGE })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: p.prazo, font: 'Arial', size: 14, color: GRAY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: formatCurrency(parseValor(p.valor)), font: 'Arial', size: 14, bold: true, color: NAVY })] })] })
          ]
        })
      );

      const totalRow = new TableRow({
        children: [
          new TableCell({ borders: thinBorders, shading: { fill: 'EDF2F7', type: ShadingType.CLEAR }, columnSpan: 5, margins: { top: 100, bottom: 100, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'TOTAL', font: 'Arial', size: 14, bold: true, color: NAVY })] })] }),
          new TableCell({ borders: thinBorders, shading: { fill: 'EDF2F7', type: ShadingType.CLEAR }, margins: { top: 100, bottom: 100, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: formatCurrency(totalPatrimonio), font: 'Georgia', size: 18, bold: true, color: GREEN })] })] })
        ]
      });

      const projHeaderRow = new TableRow({
        children: ['Ano', 'Patrimônio Inicial', 'Rendimento', 'Patrimônio Final', 'Acumulado'].map((text, i) =>
          new TableCell({
            borders: thinBorders,
            shading: { fill: NAVY, type: ShadingType.CLEAR },
            margins: { top: 100, bottom: 100, left: 80, right: 80 },
            children: [new Paragraph({ alignment: i === 0 ? AlignmentType.LEFT : AlignmentType.RIGHT, children: [new TextRun({ text, font: 'Arial', size: 13, bold: true, color: WHITE })] })]
          })
        )
      });

      const projDataRows = projections.map((p, i) =>
        new TableRow({
          children: [
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ children: [new TextRun({ text: String(p.ano), font: 'Arial', size: 14, bold: true, color: NAVY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: formatCurrency(p.inicial), font: 'Arial', size: 13, color: GRAY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: '+' + formatCurrency(p.rendimento), font: 'Arial', size: 13, color: GREEN })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: formatCurrency(p.final), font: 'Arial', size: 13, bold: true, color: NAVY })] })] }),
            new TableCell({ borders: thinBorders, shading: { fill: i % 2 === 0 ? WHITE : 'F7FAFC', type: ShadingType.CLEAR }, margins: { top: 80, bottom: 80, left: 80, right: 80 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: '+' + p.acumulado.toFixed(1) + '%', font: 'Arial', size: 13, bold: true, color: GREEN })] })] })
          ]
        })
      );

      const doc = new Document({
        sections: [{
          properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
          children: [
            // Header
            new Table({
              columnWidths: [9360],
              rows: [new TableRow({
                children: [new TableCell({
                  borders: noBorders,
                  shading: { fill: NAVY, type: ShadingType.CLEAR },
                  margins: { top: 200, bottom: 200, left: 300, right: 300 },
                  children: [
                    new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: 'DAMA Investimentos', font: 'Georgia', size: 36, bold: true, color: WHITE })] }),
                    new Paragraph({ children: [new TextRun({ text: 'Relatório de Carteira' + (clientName ? ' | ' + clientName : '') + ' | ' + new Date().toLocaleDateString('pt-BR'), font: 'Arial', size: 20, color: 'A0AEC0' })] })
                  ]
                })]
              })]
            }),
            new Paragraph({ spacing: { before: 300 }, children: [] }),

            // Cards resumo
            new Table({
              columnWidths: [2340, 2340, 2340, 2340],
              rows: [new TableRow({
                children: [
                  { l: 'Patrimônio Total', v: formatCurrency(totalPatrimonio), c: NAVY },
                  { l: 'Benefício Fiscal', v: percIsento + '% Isento', c: GREEN },
                  { l: 'CDI Atual', v: cdi.toFixed(2) + '%', c: BLUE },
                  { l: 'Selic 2026', v: selic.toFixed(2) + '%', c: BLUE }
                ].map(card => new TableCell({
                  borders: thinBorders,
                  shading: { fill: 'F7FAFC', type: ShadingType.CLEAR },
                  margins: { top: 150, bottom: 150, left: 100, right: 100 },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new TextRun({ text: card.l, font: 'Arial', size: 14, color: LIGHT_GRAY })] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: card.v, font: 'Georgia', size: 26, bold: true, color: card.c })] })
                  ]
                }))
              })]
            }),

            new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: 'Composição da Carteira', font: 'Georgia', size: 28, bold: true, color: NAVY })] }),
            new Paragraph({ spacing: { before: 100, after: 200 }, children: [new TextRun({ text: 'Detalhamento dos ativos', font: 'Arial', size: 18, color: LIGHT_GRAY })] }),

            // Tabela portfolio
            new Table({ columnWidths: [2200, 1600, 1400, 1400, 1000, 1760], rows: [headerRow, ...dataRows, totalRow] }),

            // Cenário Focus
            new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: 'Cenário Econômico - Boletim Focus', font: 'Georgia', size: 28, bold: true, color: NAVY })] }),
            new Paragraph({ spacing: { before: 100, after: 200 }, children: [new TextRun({ text: 'Expectativas do mercado | Banco Central do Brasil', font: 'Arial', size: 18, color: LIGHT_GRAY })] }),

            new Table({
              columnWidths: [2340, 2340, 2340, 2340],
              rows: [new TableRow({
                children: [
                  { l: 'Selic 2026', v: selic.toFixed(2) + '%' },
                  { l: 'IPCA 2026', v: ipca.toFixed(2) + '%' },
                  { l: 'PIB 2026', v: pib.toFixed(2) + '%' },
                  { l: 'Câmbio 2026', v: 'R$ ' + cambio.toFixed(2) }
                ].map(c => new TableCell({
                  borders: thinBorders,
                  shading: { fill: 'EBF8FF', type: ShadingType.CLEAR },
                  margins: { top: 150, bottom: 150, left: 100, right: 100 },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 50 }, children: [new TextRun({ text: c.l, font: 'Arial', size: 14, color: LIGHT_GRAY })] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: c.v, font: 'Georgia', size: 26, bold: true, color: BLUE })] })
                  ]
                }))
              })]
            }),

            // Projeções
            new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: 'Projeção Patrimonial', font: 'Georgia', size: 28, bold: true, color: NAVY })] }),
            new Paragraph({ spacing: { before: 100, after: 200 }, children: [new TextRun({ text: 'Estimativa baseada no cenário Focus', font: 'Arial', size: 18, color: LIGHT_GRAY })] }),

            new Table({ columnWidths: [1870, 1870, 1870, 1870, 1880], rows: [projHeaderRow, ...projDataRows] }),

            // Vantagens tributárias
            new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: 'Vantagens Tributárias', font: 'Georgia', size: 28, bold: true, color: NAVY })] }),
            new Table({
              columnWidths: [9360],
              rows: [new TableRow({
                children: [new TableCell({
                  borders: { top: noBorder, bottom: noBorder, right: noBorder, left: { style: BorderStyle.SINGLE, size: 16, color: GREEN } },
                  shading: { fill: 'F0FFF4', type: ShadingType.CLEAR },
                  margins: { top: 200, bottom: 200, left: 300, right: 300 },
                  children: [
                    new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text: percIsento + '% da carteira em ativos isentos de IR', font: 'Arial', size: 22, bold: true, color: GREEN })] }),
                    new Paragraph({ children: [new TextRun({ text: 'Valor isento: ' + formatCurrency(isentos) + ' de ' + formatCurrency(totalPatrimonio), font: 'Arial', size: 18, color: GRAY })] })
                  ]
                })]
              })]
            }),

            // Disclaimer
            new Paragraph({ spacing: { before: 400 }, children: [] }),
            new Table({
              columnWidths: [9360],
              rows: [new TableRow({
                children: [new TableCell({
                  borders: thinBorders,
                  shading: { fill: 'FFF5F5', type: ShadingType.CLEAR },
                  margins: { top: 150, bottom: 150, left: 200, right: 200 },
                  children: [
                    new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: 'Aviso Importante', font: 'Arial', size: 16, bold: true, color: RED })] }),
                    new Paragraph({ children: [new TextRun({ text: 'Este relatório é meramente informativo e não constitui recomendação de investimento. Rentabilidade passada não é garantia de resultados futuros.', font: 'Arial', size: 14, color: GRAY })] })
                  ]
                })]
              })]
            }),

            // Footer
            new Paragraph({ spacing: { before: 300 }, children: [] }),
            new Table({
              columnWidths: [9360],
              rows: [new TableRow({
                children: [new TableCell({
                  borders: { top: { style: BorderStyle.SINGLE, size: 1, color: SILVER }, bottom: noBorder, left: noBorder, right: noBorder },
                  margins: { top: 200 },
                  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'DAMA Investimentos | Private Banking', font: 'Arial', size: 16, color: LIGHT_GRAY })] })]
                })]
              })]
            })
          ]
        }]
      });

      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'DAMA-Relatorio-Carteira-' + (clientName ? clientName.replace(/\s+/g, '-') + '-' : '') + new Date().toISOString().split('T')[0] + '.docx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('Erro ao gerar relatório: ' + e.message);
    }
    setGenerating(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-3 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-slate-800 rounded-xl p-4 md:p-6 mb-4 shadow-xl border border-blue-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center">
              <span className="text-slate-900 font-bold text-lg">D</span>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">DAMA Investimentos</h1>
              <p className="text-slate-400 text-sm">Gerador de Relatórios | Private Banking</p>
            </div>
          </div>
        </div>

        {/* Focus Data */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden mb-4">
          <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Boletim Focus - Banco Central</h2>
              {loadingFocus && <RefreshIcon className="w-4 h-4 text-amber-400 animate-spin" />}
            </div>
            <button onClick={loadFocusData} disabled={loadingFocus} className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
              <RefreshIcon className={loadingFocus ? 'animate-spin' : ''} /> Atualizar
            </button>
          </div>
          <div className="p-3 grid grid-cols-2 md:grid-cols-5 gap-2">
            {[
              { l: 'CDI Atual', v: cdi.toFixed(2) + '%', c: 'text-white' },
              { l: 'Selic 2026', v: selic.toFixed(2) + '%', c: 'text-blue-400' },
              { l: 'IPCA 2026', v: ipca.toFixed(2) + '%', c: 'text-amber-400' },
              { l: 'PIB 2026', v: pib.toFixed(2) + '%', c: 'text-emerald-400' },
              { l: 'Câmbio 2026', v: 'R$ ' + cambio.toFixed(2), c: 'text-purple-400' }
            ].map((c, i) => (
              <div key={i} className="bg-slate-900/50 rounded-lg p-2 text-center">
                <div className="text-slate-400 text-xs">{c.l}</div>
                <div className={'text-base font-bold ' + c.c}>{loadingFocus ? '...' : c.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cliente */}
        <div className="bg-slate-800/50 rounded-xl p-4 mb-4 border border-slate-700">
          <label className="block text-slate-400 text-sm mb-2">Nome do Cliente (opcional)</label>
          <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Ex: João da Silva"
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:border-amber-500 outline-none" />
        </div>

        {/* Resumo */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {[
            { l: 'Patrimônio Total', v: formatCurrency(totalPatrimonio), c: 'text-white' },
            { l: 'Benefício Fiscal', v: percIsento + '% Isento', c: 'text-emerald-400' },
            { l: 'Ativos', v: ativosValidos.length, c: 'text-blue-400' },
            { l: 'Valor Isento', v: formatCurrency(isentos), c: 'text-emerald-400' }
          ].map((c, i) => (
            <div key={i} className="bg-slate-800/80 rounded-xl p-3 border border-slate-700">
              <div className="text-slate-400 text-xs mb-1">{c.l}</div>
              <div className={'text-lg font-bold ' + c.c}>{c.v}</div>
            </div>
          ))}
        </div>

        {/* Tabela */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden mb-4">
          <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-700">
            <h2 className="text-base font-semibold text-white">Composição da Carteira</h2>
          </div>
          
          <div className="hidden lg:grid grid-cols-12 gap-2 px-4 py-2 bg-slate-900/50 text-slate-400 text-xs font-medium border-b border-slate-700">
            <div className="col-span-3">Produto</div>
            <div className="col-span-2">Taxa</div>
            <div className="col-span-2">Juros</div>
            <div className="col-span-2">Tributação</div>
            <div className="col-span-1">Prazo</div>
            <div className="col-span-2">Valor (R$)</div>
          </div>

          <div className="divide-y divide-slate-700/50">
            {portfolio.map((item) => (
              <div key={item.id} className="p-3 hover:bg-slate-800/30">
                <div className="grid grid-cols-2 lg:grid-cols-12 gap-2 items-center">
                  <div className="col-span-2 lg:col-span-3">
                    <label className="lg:hidden text-slate-500 text-xs mb-1 block">Produto</label>
                    <input type="text" value={item.produto} onChange={(e) => updateRow(item.id, 'produto', e.target.value.toUpperCase())} placeholder="Ex: FIAGRO XYZ"
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:border-amber-500 outline-none" />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="lg:hidden text-slate-500 text-xs mb-1 block">Taxa</label>
                    <input type="text" value={item.taxa} onChange={(e) => updateRow(item.id, 'taxa', e.target.value)} placeholder="CDI+2,50%"
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:border-amber-500 outline-none" />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="lg:hidden text-slate-500 text-xs mb-1 block">Juros</label>
                    <select value={item.juros} onChange={(e) => updateRow(item.id, 'juros', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-amber-500 outline-none">
                      {jurosOptions.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <label className="lg:hidden text-slate-500 text-xs mb-1 block">Tributação</label>
                    <select value={item.tributacao} onChange={(e) => updateRow(item.id, 'tributacao', e.target.value)}
                      className={'w-full border rounded-lg px-3 py-2 text-sm font-medium outline-none ' + (item.tributacao === 'ISENTO' ? 'bg-emerald-900/50 border-emerald-600 text-emerald-400' : 'bg-orange-900/50 border-orange-600 text-orange-400')}>
                      {tributacaoOptions.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="lg:col-span-1">
                    <label className="lg:hidden text-slate-500 text-xs mb-1 block">Prazo</label>
                    <input type="text" value={item.prazo} onChange={(e) => updateRow(item.id, 'prazo', e.target.value)} placeholder="2026" maxLength={4}
                      className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:border-amber-500 outline-none text-center" />
                  </div>
                  <div className="lg:col-span-2 flex gap-2">
                    <div className="flex-1">
                      <label className="lg:hidden text-slate-500 text-xs mb-1 block">Valor</label>
                      <input type="text" value={item.valor} onChange={(e) => updateRow(item.id, 'valor', e.target.value)} placeholder="60.000"
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm placeholder-slate-500 focus:border-amber-500 outline-none text-right font-medium" />
                    </div>
                    <button onClick={() => removeRow(item.id)} disabled={portfolio.length === 1} className="p-2 text-slate-500 hover:text-red-400 disabled:opacity-30">
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="px-4 py-3 border-t border-slate-700 bg-slate-900/50 flex items-center justify-between">
            <button onClick={addRow} className="flex items-center gap-2 text-amber-400 hover:text-amber-300 text-sm font-medium">
              <PlusIcon /> Adicionar Ativo
            </button>
            <div className="text-right">
              <span className="text-slate-400 text-sm mr-3">Total:</span>
              <span className="text-xl font-bold text-emerald-400">{formatCurrency(totalPatrimonio)}</span>
            </div>
          </div>
        </div>

        {/* Botão */}
        <div className="flex justify-center">
          <button onClick={handleGenerate} disabled={!isValid || generating}
            className={'flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all ' + (isValid && !generating ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-900 shadow-lg shadow-amber-500/25 hover:scale-105' : 'bg-slate-700 text-slate-500 cursor-not-allowed')}>
            {generating ? (
              <><div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>Gerando...</>
            ) : (
              <><FileDownIcon />Baixar Relatório Word</>
            )}
          </button>
        </div>

        <div className="mt-8 text-center border-t border-slate-800 pt-4">
          <p className="text-slate-600 text-xs">DAMA Investimentos © 2025 | Dados: Banco Central do Brasil</p>
        </div>
      </div>
    </div>
  );
}
