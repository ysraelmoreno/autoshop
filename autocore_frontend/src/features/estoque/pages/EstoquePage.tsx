import { Search, Filter, Plus, Edit, Eye } from "lucide-react";
import { useState } from "react";

const veiculos = [
  { id: 1, placa: "ABC-1234", marca: "Honda", modelo: "Civic", ano: 2020, km: 45000, status: "Disponível", valor: "R$ 85.000,00", imagem: "🚗" },
  { id: 2, placa: "DEF-5678", marca: "Toyota", modelo: "Corolla", ano: 2021, km: 32000, status: "Disponível", valor: "R$ 92.000,00", imagem: "🚗" },
  { id: 3, placa: "GHI-9012", marca: "Volkswagen", modelo: "Gol", ano: 2019, km: 58000, status: "Vendido", valor: "R$ 42.000,00", imagem: "🚗" },
  { id: 4, placa: "JKL-3456", marca: "Jeep", modelo: "Compass", ano: 2022, km: 18000, status: "Reservado", valor: "R$ 135.000,00", imagem: "🚙" },
  { id: 5, placa: "MNO-7890", marca: "Ford", modelo: "Ka", ano: 2018, km: 72000, status: "Disponível", valor: "R$ 38.000,00", imagem: "🚗" },
  { id: 6, placa: "PQR-2345", marca: "Chevrolet", modelo: "Onix", ano: 2021, km: 28000, status: "Disponível", valor: "R$ 58.000,00", imagem: "🚗" },
  { id: 7, placa: "STU-6789", marca: "Hyundai", modelo: "HB20", ano: 2020, km: 41000, status: "Disponível", valor: "R$ 52.000,00", imagem: "🚗" },
  { id: 8, placa: "VWX-0123", marca: "Nissan", modelo: "Kicks", ano: 2022, km: 15000, status: "Reservado", valor: "R$ 95.000,00", imagem: "🚙" },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "Disponível": return "bg-green-100 text-green-700";
    case "Vendido": return "bg-muted text-muted-foreground";
    case "Reservado": return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
    default: return "bg-muted text-muted-foreground";
  }
};

export function EstoquePage() {
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [busca, setBusca] = useState("");
  const veiculosFiltrados = veiculos.filter((v) => {
    const matchStatus = filtroStatus === "Todos" || v.status === filtroStatus;
    const matchBusca = busca === "" || v.placa.toLowerCase().includes(busca.toLowerCase()) || v.marca.toLowerCase().includes(busca.toLowerCase()) || v.modelo.toLowerCase().includes(busca.toLowerCase());
    return matchStatus && matchBusca;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Estoque de Veículos</h1>
          <p className="text-sm text-muted-foreground mt-1">{veiculos.length} veículos cadastrados</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors text-sm font-medium">
          <Plus className="w-4 h-4" /> Adicionar Veículo
        </button>
      </div>
      <div className="bg-card rounded-lg border border-border p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input type="text" placeholder="Buscar por placa, marca ou modelo..." value={busca} onChange={(e) => setBusca(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            <select className="px-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground">
              <option>Todas as marcas</option>
            </select>
            <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} className="px-4 py-2 bg-muted border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground">
              <option>Todos</option>
              <option>Disponível</option>
              <option>Vendido</option>
              <option>Reservado</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 bg-muted border border-border rounded-lg text-sm hover:bg-accent transition-colors text-foreground">
              <Filter className="w-4 h-4" /> Mais filtros
            </button>
          </div>
        </div>
      </div>
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Veículo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Placa</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Marca/Modelo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Ano</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Quilometragem</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Valor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {veiculosFiltrados.map((veiculo) => (
                <tr key={veiculo.id} className="hover:bg-muted transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center w-12 h-12 bg-muted rounded-lg text-2xl">{veiculo.imagem}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{veiculo.placa}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{veiculo.marca} {veiculo.modelo}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{veiculo.ano}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">{veiculo.km.toLocaleString()} km</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(veiculo.status)}`}>{veiculo.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{veiculo.valor}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <button className="p-1 hover:bg-muted rounded transition-colors text-muted-foreground"><Eye className="w-4 h-4" /></button>
                      <button className="p-1 hover:bg-muted rounded transition-colors text-muted-foreground"><Edit className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
