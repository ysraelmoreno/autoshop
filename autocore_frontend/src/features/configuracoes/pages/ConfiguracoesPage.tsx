import { User, Building, Bell, Lock, Palette, Database, Shield, HelpCircle } from "lucide-react";

const secoes = [
  { titulo: "Perfil do Usuário", descricao: "Gerencie suas informações pessoais e preferências", icon: User, itens: ["Informações básicas", "Foto de perfil", "Alterar senha", "Preferências de notificação"] },
  { titulo: "Empresa", descricao: "Configurações da organização e filiais", icon: Building, itens: ["Dados da empresa", "Gerenciar filiais", "Logo e marca", "Informações fiscais"] },
  { titulo: "Notificações", descricao: "Configure como e quando receber alertas", icon: Bell, itens: ["Notificações por email", "Alertas do sistema", "Lembretes de OS", "Relatórios automáticos"] },
  { titulo: "Segurança", descricao: "Proteção e controle de acesso", icon: Shield, itens: ["Autenticação em dois fatores", "Sessões ativas", "Histórico de acesso", "Políticas de senha"] },
  { titulo: "Permissões", descricao: "Controle de acesso por perfil de usuário", icon: Lock, itens: ["Gerenciar usuários", "Perfis de acesso", "Permissões por módulo", "Auditoria de ações"] },
  { titulo: "Aparência", descricao: "Personalize a interface do sistema", icon: Palette, itens: ["Tema (claro/escuro)", "Cores principais", "Layout da dashboard", "Preferências de visualização"] },
  { titulo: "Integrações", descricao: "Conecte com sistemas externos", icon: Database, itens: ["API de peças", "Integração Detran", "Sistemas de pagamento", "Webhooks"] },
  { titulo: "Suporte", descricao: "Ajuda e documentação", icon: HelpCircle, itens: ["Central de ajuda", "Documentação", "Contatar suporte", "Versão do sistema"] },
];

export function ConfiguracoesPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground mt-1">Gerencie preferências e configurações do sistema</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {secoes.map((secao) => (
          <div key={secao.titulo} className="bg-card rounded-lg border border-border p-6 hover:shadow-md transition-shadow cursor-pointer">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <secao.icon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-foreground mb-1">{secao.titulo}</h3>
                <p className="text-sm text-muted-foreground mb-4">{secao.descricao}</p>
                <ul className="space-y-2">
                  {secao.itens.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-muted rounded-lg border border-border p-6">
        <h3 className="text-base font-semibold text-foreground mb-4">Informações do Sistema</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Versão</p>
            <p className="text-sm font-medium text-foreground">AutoCore v2.5.1</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Última atualização</p>
            <p className="text-sm font-medium text-foreground">15/02/2026</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Licença</p>
            <p className="text-sm font-medium text-foreground">Enterprise - Ativa</p>
          </div>
        </div>
      </div>
    </div>
  );
}
