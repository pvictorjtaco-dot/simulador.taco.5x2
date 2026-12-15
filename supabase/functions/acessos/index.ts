// Cadastro de acessos e troca de senha. Só aqui existe a chave de serviço; a página nunca a vê.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const srv = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, opts);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const erro = (status: number, msg: string) => resp(status, { erro: msg });

// senha provisória sem letras que se confundem (0/O, 1/l/I)
function provisoria() {
  const L = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  while (s.length < 12) {
    const [n] = crypto.getRandomValues(new Uint8Array(1));
    if (n < L.length * 8) s += L[n % L.length];
  }
  return s.slice(0, 4) + "-" + s.slice(4, 8) + "-" + s.slice(8);
}
// "061- BUTANTÃ" e "061 - BUTANTÃ" são a mesma loja
const arruma = (t: unknown) => {
  const x = String(t ?? "").trim().replace(/\s+/g, " "), m = x.match(/^(\d{1,4})\s*-\s*(.+)$/);
  return m ? m[1].padStart(3, "0") + " - " + m[2] : x;
};
// mesma loja: mesmo código ou, sem código, mesmo nome
const chave = (n: string) => n.match(/^(\d{3,4}) - /)?.[1] ?? n.toLowerCase();
async function confere(email: string, senha: string) {
  const c = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, opts);
  const { data } = await c.auth.signInWithPassword({ email, password: senha });
  if (data.session) await c.auth.signOut({ scope: "local" });
  return !!data.session;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return erro(405, "Método não aceito.");
  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    const { data: u } = await srv.auth.getUser(token);
    if (!u?.user) return erro(401, "Entre de novo.");
    const { data: eu } = await srv.from("acessos").select("*").eq("user_id", u.user.id).maybeSingle();
    if (!eu || !eu.ativo) return erro(403, "Acesso desligado.");
    const p = await req.json();

    if (p.acao === "trocar_senha") {
      const nova = String(p.nova || "");
      if (nova.length < 8 || nova.length > 72) return erro(400, "A nova senha precisa ter de 8 a 72 caracteres.");
      if (nova === p.atual) return erro(400, "A nova senha precisa ser diferente da atual.");
      if (!(await confere(eu.email, String(p.atual || "")))) return erro(400, "A senha atual não confere.");
      const { error } = await srv.auth.admin.updateUserById(eu.user_id, { password: nova });
      if (error) return erro(400, "Senha não aceita. Tente uma mais longa.");
      const { error: e2 } = await srv.from("acessos").update({ trocar_senha: false }).eq("user_id", eu.user_id);
      if (e2) throw e2;
      return resp(200, { ok: true });
    }

    if (eu.papel !== "admin" || eu.trocar_senha) return erro(403, "Só o administrador pode fazer isso.");

    if (p.acao === "importar_lojas") {
      const nomes = (Array.isArray(p.nomes) ? p.nomes : []).map(arruma).filter((n: string) => n.length >= 2 && n.length <= 80);
      if (!nomes.length || nomes.length > 500) return erro(400, "Confira a tabela de lojas.");
      const { data: ja, error: e1 } = await srv.from("lojas").select("nome");
      if (e1) throw e1;
      const tem = new Set(ja.map((l) => chave(l.nome))), novas: { nome: string }[] = [];
      for (const n of nomes) if (!tem.has(chave(n))) { tem.add(chave(n)); novas.push({ nome: n }); }
      if (novas.length) { const { error } = await srv.from("lojas").insert(novas); if (error) throw error; }
      return resp(200, { ok: true, novas: novas.length });
    }

    if (p.acao === "criar") {
      const email = String(p.email || "").trim().toLowerCase(), nome = arruma(p.loja);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro(400, "Confira o e-mail.");
      if (nome.length < 2 || nome.length > 80) return erro(400, "Confira o nome da loja.");
      const { data: lojas, error: el } = await srv.from("lojas").select("id,nome");
      if (el) throw el;
      let loja = lojas.find((l) => chave(l.nome) === chave(nome)), nova = false;
      if (!loja) {
        const r = await srv.from("lojas").insert({ nome }).select("id,nome").single();
        if (r.error) throw r.error;
        loja = r.data; nova = true;
      }
      const desfaz = async () => { if (nova) await srv.from("lojas").delete().eq("id", loja!.id); };
      const senha = provisoria();
      const { data: c, error } = await srv.auth.admin.createUser({ email, password: senha, email_confirm: true });
      if (error || !c.user) { await desfaz(); return erro(400, "Este e-mail já tem acesso ou não foi aceito."); }
      const { error: ea } = await srv.from("acessos").insert({ user_id: c.user.id, email, loja_id: loja!.id });
      if (ea) { await srv.auth.admin.deleteUser(c.user.id); await desfaz(); throw ea; }
      return resp(200, { ok: true, senha, email, loja: loja!.nome });
    }

    if (p.acao === "nova_senha" || p.acao === "ligar" || p.acao === "desligar") {
      const { data: alvo } = await srv.from("acessos").select("*").eq("user_id", String(p.user_id || "")).maybeSingle();
      // de outro administrador, só a senha do primeiro acesso
      if (!alvo || (alvo.papel === "admin" && !(p.acao === "nova_senha" && alvo.trocar_senha))) return erro(404, "Acesso não encontrado.");
      if (p.acao === "nova_senha") {
        // geração em lote: nunca mexe em quem já criou a própria senha
        if (p.so_primeiro && !alvo.trocar_senha) return erro(409, "Já entrou. A senha não mudou.");
        const senha = provisoria();
        // trava antes de trocar: quem estiver logado deixa de ver os dados na hora
        const a = await srv.from("acessos").update({ trocar_senha: true }).eq("user_id", alvo.user_id);
        if (a.error) throw a.error;
        const b = await srv.auth.admin.updateUserById(alvo.user_id, { password: senha });
        if (b.error) throw b.error;
        return resp(200, { ok: true, senha, email: alvo.email });
      }
      const { error } = await srv.from("acessos").update({ ativo: p.acao === "ligar" }).eq("user_id", alvo.user_id);
      if (error) throw error;
      return resp(200, { ok: true });
    }
    return erro(400, "Pedido desconhecido.");
  } catch (e) {
    console.error(e instanceof Error ? e.message : JSON.stringify(e));
    return erro(500, "Não deu certo agora. Tente de novo.");
  }
});
