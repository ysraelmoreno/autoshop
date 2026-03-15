import { FileText, Download, Calendar } from "lucide-react";

const relatorios = [
  { id: 1, titulo: "Faturamento Mensal", descricao: "Relatório detalhado de receitas e despesas do mês", categoria: "Financeiro", ultimaGeracao: "01/03/2026" },
  { id: 2, titulo: "Ordens de Serviço Concluídas", descricao: "Listagem de todas as OS finalizadas no período", categoria: "Operacional", ultimaGeracao: "28/02/2026" },
  { id: 3, titulo: "Estoque de Veículos", descricao: "Inventário completo de veículos disponíveis", categoria: "Estoque", ultimaGeracao: "03/03/2026" },
  { id: 4, titulo: "Performance de Vendas", descricao: "Análise de vendas por período e vendedor", categoria: "Comercial", ultimaGeracao: "29/02/2026" },
  { id: 5, titulo: "Peças mais Utilizadas", descricao: "Ranking de peças e insumos consumidos", categoria: "Operacional", ultimaGeracao: "02/03/2026" },
];

const categorias = [
  { nome: "Financeiro", cor: "bg-blue-100 text-blue-700" },
  { nome: "Operacional", cor: "bg-green-100 text-green-700" },
  { nome: "Estoque", cor: "bg-amber-100 text-amber-700" },
  { nome: "Comercial", cor: "bg-purple-100 text-purple-700" },
  { nome: "CRM", cor: "bg-pink-100 text-pink-700" },
];

const getCategoriaCor = (categoria: string) => categorias.find((c) => c.nome === categoria)?.cor ?? "bg-muted text-muted-foreground";

export function RelatoriosPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Relatórios</h1>
        <p className="text-sm text-muted-foreground mt-1">Gere e visualize relatórios de gestão</p>
      </div>
      <div className="bg-card rounded-lg border border-border p-4">
        <div className="flex items-center gap-4">
          <select className="px-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Todas as categorias</option>
            {categorias.map((cat) => <option key={cat.nome}>{cat.nome}</option>)}
          </select>
          <div className="flex items-center gap-2 px-4 py-2 bg-muted border border-border rounded-lg text-sm">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <input type="date" className="bg-transparent focus:outline-none text-sm" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatorios.map((relatorio) => (
          <div key={relatorio.id} className="bg-card rounded-lg border border-border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-foreground mb-1">{relatorio.titulo}</h3>
                <p className="text-sm text-muted-foreground">{relatorio.descricao}</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getCategoriaCor(relatorio.categoria)}`}>{relatorio.categoria}</span>
                <span className="text-xs text-muted-foreground">{relatorio.ultimaGeracao}</span>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm font-medium">
                  <FileText className="w-4 h-4" /> Gerar
                </button>
                <button className="px-3 py-2 bg-muted border border-border rounded-lg hover:bg-muted transition-colors">
                  <Download className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-muted rounded-lg border border-border p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Relatórios Personalizados</h3>
            <p className="text-sm text-muted-foreground mb-4">Crie relatórios customizados de acordo com suas necessidades específicas</p>
            <button className="px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm font-medium">Criar Relatório Personalizado</button>
          </div>
          <FileText className="w-12 h-12 text-blue-600 opacity-50" />
        </div>
      </div>
    </div>
  );
}
