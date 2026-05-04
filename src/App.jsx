import { useState, useEffect } from "react";

// ── Dados iniciais ──────────────────────────────────────────────────────────
const CATEGORIAS = ["Telefones", "Acessórios", "Manutenção", "Importados"];

const PRODUTOS_INICIAIS = [
  { id: 1, nome: "iPhone 15 Pro", categoria: "Telefones", preco: 7499, estoque: 8, estoqueMin: 3, imei: true },
  { id: 2, nome: "Samsung Galaxy S24", categoria: "Telefones", preco: 4299, estoque: 12, estoqueMin: 3, imei: true },
  { id: 3, nome: "Capinha iPhone 15", categoria: "Acessórios", preco: 49, estoque: 45, estoqueMin: 10, imei: false },
  { id: 4, nome: "Carregador 65W USB-C", categoria: "Acessórios", preco: 129, estoque: 2, estoqueMin: 5, imei: false },
  { id: 5, nome: "Perfume Importado 212", categoria: "Importados", preco: 389, estoque: 7, estoqueMin: 3, imei: false },
  { id: 6, nome: "Película de Vidro", categoria: "Acessórios", preco: 35, estoque: 60, estoqueMin: 15, imei: false },
  { id: 7, nome: "Fone Bluetooth JBL", categoria: "Acessórios", preco: 299, estoque: 0, estoqueMin: 4, imei: false },
  { id: 8, nome: "Perfume Sauvage Dior", categoria: "Importados", preco: 620, estoque: 4, estoqueMin: 2, imei: false },
];

const OS_INICIAIS = [
  { id: 1, cliente: "João Silva", telefone: "(11) 99999-1234", aparelho: "iPhone 12", defeito: "Tela quebrada", status: "Em andamento", valor: 350, data: "2025-04-28" },
  { id: 2, cliente: "Maria Souza", telefone: "(11) 98888-5678", aparelho: "Samsung A54", defeito: "Bateria viciada", status: "Aguardando peça", valor: 180, data: "2025-04-30" },
  { id: 3, cliente: "Pedro Lima", telefone: "(11) 97777-9012", aparelho: "Moto G82", defeito: "Não liga", status: "Concluída", valor: 120, data: "2025-04-25" },
];

const VENDAS_INICIAIS = [
  { id: 1, data: "2025-05-01", itens: [{ nome: "Samsung Galaxy S24", qty: 1, preco: 4299 }], total: 4299, pagamento: "Cartão" },
  { id: 2, data: "2025-05-01", itens: [{ nome: "Capinha iPhone 15", qty: 2, preco: 49 }, { nome: "Película de Vidro", qty: 1, preco: 35 }], total: 133, pagamento: "Pix" },
  { id: 3, data: "2025-05-02", itens: [{ nome: "Perfume Importado 212", qty: 1, preco: 389 }], total: 389, pagamento: "Dinheiro" },
  { id: 4, data: "2025-05-02", itens: [{ nome: "Carregador 65W USB-C", qty: 1, preco: 129 }], total: 129, pagamento: "Pix" },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const statusColor = (s) => ({ "Em andamento": "#f59e0b", "Aguardando peça": "#6366f1", "Concluída": "#10b981", "Cancelada": "#ef4444" }[s] || "#94a3b8");
const estoqueStatus = (p) => p.estoque === 0 ? "zero" : p.estoque <= p.estoqueMin ? "baixo" : "ok";

// ── Componentes base ─────────────────────────────────────────────────────────
const Badge = ({ cor, children }) => (
  <span style={{ background: cor + "22", color: cor, border: `1px solid ${cor}44`, borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{children}</span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: "#1e293b", borderRadius: 14, border: "1px solid #334155", padding: 20, ...style }}>{children}</div>
);

const Btn = ({ onClick, children, variant = "primary", style = {}, disabled = false }) => {
  const base = { border: "none", borderRadius: 8, padding: "8px 18px", fontWeight: 600, fontSize: 14, cursor: disabled ? "not-allowed" : "pointer", transition: "all .15s", opacity: disabled ? .5 : 1, ...style };
  const vars = { primary: { background: "#6366f1", color: "#fff" }, ghost: { background: "#334155", color: "#94a3b8" }, danger: { background: "#ef444422", color: "#ef4444", border: "1px solid #ef444444" }, success: { background: "#10b98122", color: "#10b981", border: "1px solid #10b98144" } };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...vars[variant] }}>{children}</button>;
};

const Input = ({ label, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>{label}</label>}
    <input {...props} style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, outline: "none", ...props.style }} />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>{label}</label>}
    <select {...props} style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "8px 12px", color: "#f1f5f9", fontSize: 14, outline: "none", ...props.style }}>{children}</select>
  </div>
);

// ── MODAL ────────────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
  <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", width: "min(95vw,520px)", maxHeight: "90vh", overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 22px", borderBottom: "1px solid #334155" }}>
        <span style={{ fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>{title}</span>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 20, cursor: "pointer" }}>✕</button>
      </div>
      <div style={{ padding: 22 }}>{children}</div>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════════════════════
// TELAS
// ══════════════════════════════════════════════════════════════════════════════

// ── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ produtos, os, vendas }) {
  const totalVendas = vendas.reduce((s, v) => s + v.total, 0);
  const produtosBaixo = produtos.filter(p => estoqueStatus(p) !== "ok").length;
  const osPendentes = os.filter(o => o.status !== "Concluída" && o.status !== "Cancelada").length;
  const totalOS = os.filter(o => o.status === "Concluída").reduce((s, o) => s + o.valor, 0);

  const kpis = [
    { label: "Vendas (mês)", value: fmt(totalVendas), icon: "💰", cor: "#6366f1" },
    { label: "Produtos c/ alerta", value: produtosBaixo, icon: "⚠️", cor: "#f59e0b" },
    { label: "OS Abertas", value: osPendentes, icon: "🔧", cor: "#10b981" },
    { label: "Receita OS", value: fmt(totalOS), icon: "🛠️", cor: "#06b6d4" },
  ];

  const alertas = produtos.filter(p => estoqueStatus(p) !== "ok");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22, color: "#f1f5f9" }}>Dashboard</h2>
        <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 14 }}>Visão geral da loja</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14 }}>
        {kpis.map(k => (
          <Card key={k.label}>
            <div style={{ fontSize: 28 }}>{k.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: k.cor, marginTop: 8 }}>{k.value}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>{k.label}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontWeight: 700, marginBottom: 14, color: "#f1f5f9" }}>⚠️ Alertas de Estoque</div>
          {alertas.length === 0 ? <p style={{ color: "#64748b", fontSize: 14 }}>Estoque OK em todos os produtos</p> : alertas.map(p => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #334155" }}>
              <span style={{ fontSize: 14, color: "#cbd5e1" }}>{p.nome}</span>
              <Badge cor={p.estoque === 0 ? "#ef4444" : "#f59e0b"}>{p.estoque === 0 ? "Sem estoque" : `${p.estoque} un.`}</Badge>
            </div>
          ))}
        </Card>

        <Card>
          <div style={{ fontWeight: 700, marginBottom: 14, color: "#f1f5f9" }}>🔧 Ordens de Serviço Abertas</div>
          {os.filter(o => o.status !== "Concluída").map(o => (
            <div key={o.id} style={{ padding: "8px 0", borderBottom: "1px solid #334155" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 14, color: "#cbd5e1", fontWeight: 600 }}>{o.cliente}</span>
                <Badge cor={statusColor(o.status)}>{o.status}</Badge>
              </div>
              <span style={{ fontSize: 12, color: "#64748b" }}>{o.aparelho} · {o.defeito}</span>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <div style={{ fontWeight: 700, marginBottom: 14, color: "#f1f5f9" }}>🛒 Últimas Vendas</div>
        {vendas.slice(-4).reverse().map(v => (
          <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #334155" }}>
            <div>
              <div style={{ fontSize: 14, color: "#cbd5e1" }}>{v.itens.map(i => i.nome).join(", ")}</div>
              <div style={{ fontSize: 12, color: "#64748b" }}>{v.data} · {v.pagamento}</div>
            </div>
            <span style={{ fontWeight: 700, color: "#10b981" }}>{fmt(v.total)}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── Estoque ──────────────────────────────────────────────────────────────────
function Estoque({ produtos, setProdutos }) {
  const [busca, setBusca] = useState("");
  const [catFiltro, setCatFiltro] = useState("Todos");
  const [modal, setModal] = useState(null); // null | "novo" | produto
  const [form, setForm] = useState({ nome: "", categoria: "Telefones", preco: "", estoque: "", estoqueMin: "", imei: false });
  const [ajuste, setAjuste] = useState({ id: null, quantidade: "", tipo: "entrada" });

  const filtrados = produtos.filter(p =>
    (catFiltro === "Todos" || p.categoria === catFiltro) &&
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  const salvarProduto = () => {
    if (!form.nome || !form.preco || form.estoque === "") return;
    if (modal === "novo") {
      setProdutos(ps => [...ps, { ...form, id: Date.now(), preco: +form.preco, estoque: +form.estoque, estoqueMin: +form.estoqueMin || 0 }]);
    } else {
      setProdutos(ps => ps.map(p => p.id === modal.id ? { ...p, ...form, preco: +form.preco, estoque: +form.estoque, estoqueMin: +form.estoqueMin || 0 } : p));
    }
    setModal(null);
  };

  const aplicarAjuste = () => {
    const qtd = +ajuste.quantidade;
    if (!qtd) return;
    setProdutos(ps => ps.map(p => {
      if (p.id !== ajuste.id) return p;
      const novo = ajuste.tipo === "entrada" ? p.estoque + qtd : Math.max(0, p.estoque - qtd);
      return { ...p, estoque: novo };
    }));
    setAjuste({ id: null, quantidade: "", tipo: "entrada" });
  };

  const abrirNovo = () => { setForm({ nome: "", categoria: "Telefones", preco: "", estoque: "", estoqueMin: "", imei: false }); setModal("novo"); };
  const abrirEditar = (p) => { setForm({ ...p, preco: String(p.preco), estoque: String(p.estoque), estoqueMin: String(p.estoqueMin) }); setModal(p); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, color: "#f1f5f9" }}>Controle de Estoque</h2>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 14 }}>{produtos.length} produtos cadastrados</p>
        </div>
        <Btn onClick={abrirNovo}>+ Novo Produto</Btn>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="🔍 Buscar produto..." style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "8px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", flex: 1, minWidth: 180 }} />
        {["Todos", ...CATEGORIAS].map(c => (
          <button key={c} onClick={() => setCatFiltro(c)} style={{ borderRadius: 8, border: "none", padding: "8px 16px", fontWeight: 600, fontSize: 13, cursor: "pointer", background: catFiltro === c ? "#6366f1" : "#1e293b", color: catFiltro === c ? "#fff" : "#94a3b8" }}>{c}</button>
        ))}
      </div>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#0f172a" }}>
              {["Produto", "Categoria", "Preço", "Estoque", "Mín.", "Status", "Ações"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "#64748b", fontWeight: 700, letterSpacing: .5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.map(p => {
              const st = estoqueStatus(p);
              return (
                <tr key={p.id} style={{ borderTop: "1px solid #334155" }}>
                  <td style={{ padding: "12px 16px", color: "#f1f5f9", fontSize: 14, fontWeight: 600 }}>{p.nome}</td>
                  <td style={{ padding: "12px 16px" }}><Badge cor="#6366f1">{p.categoria}</Badge></td>
                  <td style={{ padding: "12px 16px", color: "#10b981", fontWeight: 700 }}>{fmt(p.preco)}</td>
                  <td style={{ padding: "12px 16px", color: "#f1f5f9", fontWeight: 700 }}>{p.estoque}</td>
                  <td style={{ padding: "12px 16px", color: "#64748b" }}>{p.estoqueMin}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <Badge cor={st === "ok" ? "#10b981" : st === "baixo" ? "#f59e0b" : "#ef4444"}>
                      {st === "ok" ? "OK" : st === "baixo" ? "Baixo" : "Zerado"}
                    </Badge>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn variant="ghost" onClick={() => abrirEditar(p)} style={{ padding: "5px 12px", fontSize: 12 }}>Editar</Btn>
                      <Btn variant="success" onClick={() => setAjuste({ id: p.id, quantidade: "", tipo: "entrada" })} style={{ padding: "5px 12px", fontSize: 12 }}>Ajustar</Btn>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Modal produto */}
      {modal !== null && (
        <Modal title={modal === "novo" ? "Novo Produto" : "Editar Produto"} onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Nome do produto" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="Ex: iPhone 15 Pro" />
            <Select label="Categoria" value={form.categoria} onChange={e => setForm(f => ({ ...f, categoria: e.target.value }))}>
              {CATEGORIAS.map(c => <option key={c}>{c}</option>)}
            </Select>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <Input label="Preço (R$)" type="number" value={form.preco} onChange={e => setForm(f => ({ ...f, preco: e.target.value }))} />
              <Input label="Estoque" type="number" value={form.estoque} onChange={e => setForm(f => ({ ...f, estoque: e.target.value }))} />
              <Input label="Estoque mínimo" type="number" value={form.estoqueMin} onChange={e => setForm(f => ({ ...f, estoqueMin: e.target.value }))} />
            </div>
            <label style={{ display: "flex", gap: 8, alignItems: "center", color: "#cbd5e1", fontSize: 14, cursor: "pointer" }}>
              <input type="checkbox" checked={form.imei} onChange={e => setForm(f => ({ ...f, imei: e.target.checked }))} /> Controlar IMEI (telefone)
            </label>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
              <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
              <Btn onClick={salvarProduto}>Salvar</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal ajuste */}
      {ajuste.id && (
        <Modal title="Ajustar Estoque" onClose={() => setAjuste({ id: null, quantidade: "", tipo: "entrada" })}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Select label="Tipo de ajuste" value={ajuste.tipo} onChange={e => setAjuste(a => ({ ...a, tipo: e.target.value }))}>
              <option value="entrada">Entrada (compra/recebimento)</option>
              <option value="saida">Saída (venda/perda)</option>
            </Select>
            <Input label="Quantidade" type="number" value={ajuste.quantidade} onChange={e => setAjuste(a => ({ ...a, quantidade: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setAjuste({ id: null, quantidade: "", tipo: "entrada" })}>Cancelar</Btn>
              <Btn onClick={aplicarAjuste}>Confirmar</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Ordens de Serviço ────────────────────────────────────────────────────────
function OrdemServico({ os, setOS }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ cliente: "", telefone: "", aparelho: "", defeito: "", valor: "", status: "Em andamento", data: new Date().toISOString().split("T")[0] });

  const salvar = () => {
    if (!form.cliente || !form.aparelho || !form.defeito) return;
    setOS(oss => [...oss, { ...form, id: Date.now(), valor: +form.valor }]);
    setModal(false);
  };

  const mudarStatus = (id, status) => setOS(oss => oss.map(o => o.id === id ? { ...o, status } : o));

  const STATUSES = ["Em andamento", "Aguardando peça", "Concluída", "Cancelada"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, color: "#f1f5f9" }}>Ordens de Serviço</h2>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 14 }}>{os.length} ordens cadastradas</p>
        </div>
        <Btn onClick={() => { setForm({ cliente: "", telefone: "", aparelho: "", defeito: "", valor: "", status: "Em andamento", data: new Date().toISOString().split("T")[0] }); setModal(true); }}>+ Nova OS</Btn>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {os.map(o => (
          <Card key={o.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#f1f5f9" }}>OS #{o.id} · {o.cliente}</div>
                <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 2 }}>{o.telefone} · {o.data}</div>
                <div style={{ color: "#cbd5e1", fontSize: 14, marginTop: 6 }}><strong>Aparelho:</strong> {o.aparelho}</div>
                <div style={{ color: "#cbd5e1", fontSize: 14 }}><strong>Defeito:</strong> {o.defeito}</div>
                <div style={{ color: "#10b981", fontWeight: 700, marginTop: 4 }}>{fmt(o.valor)}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
                <Badge cor={statusColor(o.status)}>{o.status}</Badge>
                <Select value={o.status} onChange={e => mudarStatus(o.id, e.target.value)} style={{ fontSize: 12, padding: "5px 10px" }}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </Select>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {modal && (
        <Modal title="Nova Ordem de Serviço" onClose={() => setModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Input label="Nome do cliente" value={form.cliente} onChange={e => setForm(f => ({ ...f, cliente: e.target.value }))} />
              <Input label="Telefone" value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} />
            </div>
            <Input label="Aparelho" value={form.aparelho} onChange={e => setForm(f => ({ ...f, aparelho: e.target.value }))} placeholder="Ex: iPhone 12 128GB" />
            <Input label="Defeito relatado" value={form.defeito} onChange={e => setForm(f => ({ ...f, defeito: e.target.value }))} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Input label="Valor do serviço (R$)" type="number" value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} />
              <Input label="Data entrada" type="date" value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
              <Btn onClick={salvar}>Abrir OS</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── PDV / Vendas ─────────────────────────────────────────────────────────────
function PDV({ produtos, setProdutos, vendas, setVendas }) {
  const [carrinho, setCarrinho] = useState([]);
  const [busca, setBusca] = useState("");
  const [pagamento, setPagamento] = useState("Pix");
  const [sucesso, setSucesso] = useState(false);

  const resultados = busca.length > 1 ? produtos.filter(p => p.nome.toLowerCase().includes(busca.toLowerCase()) && p.estoque > 0) : [];

  const addCarrinho = (p) => {
    setCarrinho(c => {
      const ex = c.find(i => i.id === p.id);
      if (ex) return c.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...c, { ...p, qty: 1 }];
    });
    setBusca("");
  };

  const remover = (id) => setCarrinho(c => c.filter(i => i.id !== id));
  const total = carrinho.reduce((s, i) => s + i.preco * i.qty, 0);

  const finalizar = () => {
    if (carrinho.length === 0) return;
    const venda = { id: Date.now(), data: new Date().toISOString().split("T")[0], itens: carrinho.map(i => ({ nome: i.nome, qty: i.qty, preco: i.preco })), total, pagamento };
    setVendas(v => [...v, venda]);
    setProdutos(ps => ps.map(p => { const item = carrinho.find(i => i.id === p.id); return item ? { ...p, estoque: p.estoque - item.qty } : p; }));
    setCarrinho([]);
    setSucesso(true);
    setTimeout(() => setSucesso(false), 2500);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <h2 style={{ margin: 0, fontSize: 22, color: "#f1f5f9" }}>PDV — Frente de Caixa</h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ position: "relative" }}>
            <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="🔍 Buscar produto para adicionar..." style={{ width: "100%", background: "#0f172a", border: "1px solid #6366f1", borderRadius: 10, padding: "12px 16px", color: "#f1f5f9", fontSize: 15, outline: "none", boxSizing: "border-box" }} />
            {resultados.length > 0 && (
              <div style={{ position: "absolute", top: "110%", left: 0, right: 0, background: "#1e293b", border: "1px solid #334155", borderRadius: 10, zIndex: 50, overflow: "hidden" }}>
                {resultados.map(p => (
                  <div key={p.id} onClick={() => addCarrinho(p)} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #334155", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#f1f5f9" }}>{p.nome}</span>
                    <span style={{ color: "#10b981", fontWeight: 700 }}>{fmt(p.preco)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Card>
            <div style={{ fontWeight: 700, marginBottom: 12, color: "#f1f5f9" }}>Itens no carrinho</div>
            {carrinho.length === 0 ? <p style={{ color: "#64748b", fontSize: 14 }}>Nenhum item adicionado</p> : carrinho.map(i => (
              <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #334155" }}>
                <div>
                  <div style={{ color: "#f1f5f9", fontSize: 14, fontWeight: 600 }}>{i.nome}</div>
                  <div style={{ color: "#64748b", fontSize: 12 }}>{i.qty} × {fmt(i.preco)}</div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ color: "#10b981", fontWeight: 700 }}>{fmt(i.qty * i.preco)}</span>
                  <button onClick={() => remover(i.id)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16 }}>✕</button>
                </div>
              </div>
            ))}
          </Card>
        </div>

        <Card style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontWeight: 700, color: "#f1f5f9", fontSize: 16 }}>Resumo da Venda</div>
          <div style={{ background: "#0f172a", borderRadius: 10, padding: 16, textAlign: "center" }}>
            <div style={{ color: "#64748b", fontSize: 13 }}>Total</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#10b981" }}>{fmt(total)}</div>
          </div>
          <Select label="Forma de pagamento" value={pagamento} onChange={e => setPagamento(e.target.value)}>
            {["Pix", "Dinheiro", "Cartão Débito", "Cartão Crédito", "Crediário"].map(p => <option key={p}>{p}</option>)}
          </Select>
          <div style={{ marginTop: "auto" }}>
            {sucesso && <div style={{ background: "#10b98122", border: "1px solid #10b98144", borderRadius: 8, padding: 10, textAlign: "center", color: "#10b981", fontWeight: 700, marginBottom: 10 }}>✅ Venda finalizada!</div>}
            <Btn onClick={finalizar} disabled={carrinho.length === 0} style={{ width: "100%", padding: "14px", fontSize: 16 }}>Finalizar Venda</Btn>
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ fontWeight: 700, marginBottom: 14, color: "#f1f5f9" }}>Histórico de Vendas</div>
        {vendas.slice().reverse().map(v => (
          <div key={v.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #334155" }}>
            <div>
              <div style={{ color: "#cbd5e1", fontSize: 14 }}>{v.itens.map(i => `${i.qty}× ${i.nome}`).join(", ")}</div>
              <div style={{ color: "#64748b", fontSize: 12 }}>{v.data} · {v.pagamento}</div>
            </div>
            <span style={{ fontWeight: 700, color: "#10b981" }}>{fmt(v.total)}</span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ── Clientes ──────────────────────────────────────────────────────────────────
function Clientes() {
  const [clientes, setClientes] = useState([
    { id: 1, nome: "João Silva", telefone: "(11) 99999-1234", email: "joao@email.com", compras: 3, total: 4799 },
    { id: 2, nome: "Maria Souza", telefone: "(11) 98888-5678", email: "maria@email.com", compras: 1, total: 180 },
    { id: 3, nome: "Pedro Lima", telefone: "(11) 97777-9012", email: "pedro@email.com", compras: 5, total: 2340 },
  ]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", email: "" });

  const salvar = () => {
    if (!form.nome) return;
    setClientes(cs => [...cs, { ...form, id: Date.now(), compras: 0, total: 0 }]);
    setModal(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: 22, color: "#f1f5f9" }}>Clientes</h2>
        <Btn onClick={() => { setForm({ nome: "", telefone: "", email: "" }); setModal(true); }}>+ Novo Cliente</Btn>
      </div>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#0f172a" }}>
              {["Nome", "Telefone", "E-mail", "Compras", "Total gasto"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, color: "#64748b", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {clientes.map(c => (
              <tr key={c.id} style={{ borderTop: "1px solid #334155" }}>
                <td style={{ padding: "12px 16px", color: "#f1f5f9", fontWeight: 600 }}>{c.nome}</td>
                <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{c.telefone}</td>
                <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{c.email}</td>
                <td style={{ padding: "12px 16px", color: "#f1f5f9" }}>{c.compras}</td>
                <td style={{ padding: "12px 16px", color: "#10b981", fontWeight: 700 }}>{fmt(c.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {modal && (
        <Modal title="Novo Cliente" onClose={() => setModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Nome completo" value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} />
            <Input label="Telefone" value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} />
            <Input label="E-mail" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setModal(false)}>Cancelar</Btn>
              <Btn onClick={salvar}>Salvar</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// APP PRINCIPAL
// ══════════════════════════════════════════════════════════════════════════════
const MENUS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "estoque", label: "Estoque", icon: "📦" },
  { id: "pdv", label: "PDV / Vendas", icon: "🛒" },
  { id: "os", label: "Ordens de Serviço", icon: "🔧" },
  { id: "clientes", label: "Clientes", icon: "👥" },
];

export default function App() {
  const [tela, setTela] = useState("dashboard");
  const [produtos, setProdutos] = useState(PRODUTOS_INICIAIS);
  const [os, setOS] = useState(OS_INICIAIS);
  const [vendas, setVendas] = useState(VENDAS_INICIAIS);
  const [menuAberto, setMenuAberto] = useState(false);

  const alertasCount = produtos.filter(p => estoqueStatus(p) !== "ok").length;

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0f172a", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#f1f5f9", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: "#0a0f1e", borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "22px 18px", borderBottom: "1px solid #1e293b" }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#6366f1" }}>📱 TechStore</div>
          <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>Sistema de Gestão</div>
        </div>
        <nav style={{ flex: 1, padding: "12px 10px" }}>
          {MENUS.map(m => (
            <button key={m.id} onClick={() => setTela(m.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", background: tela === m.id ? "#6366f122" : "none", color: tela === m.id ? "#6366f1" : "#64748b", fontWeight: tela === m.id ? 700 : 500, fontSize: 14, cursor: "pointer", marginBottom: 2, textAlign: "left", transition: "all .15s" }}>
              <span>{m.icon}</span>
              <span style={{ flex: 1 }}>{m.label}</span>
              {m.id === "estoque" && alertasCount > 0 && <span style={{ background: "#ef4444", color: "#fff", borderRadius: 99, fontSize: 11, fontWeight: 700, padding: "1px 6px" }}>{alertasCount}</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: "14px 18px", borderTop: "1px solid #1e293b", fontSize: 11, color: "#475569" }}>
          v1.0 · Todos os dados são locais
        </div>
      </div>

      {/* Conteúdo */}
      <main style={{ flex: 1, overflowY: "auto", padding: 28 }}>
        {tela === "dashboard" && <Dashboard produtos={produtos} os={os} vendas={vendas} />}
        {tela === "estoque" && <Estoque produtos={produtos} setProdutos={setProdutos} />}
        {tela === "pdv" && <PDV produtos={produtos} setProdutos={setProdutos} vendas={vendas} setVendas={setVendas} />}
        {tela === "os" && <OrdemServico os={os} setOS={setOS} />}
        {tela === "clientes" && <Clientes />}
      </main>
    </div>
  );
}
