import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Save,
  ShieldAlert,
} from "lucide-react";
import { Field, FormAlert, Select, TextArea, TextInput } from "@/components/FormControls";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { StatePanel } from "@/components/StatePanel";
import { useToast } from "@/components/Toast";
import { useAuth } from "@/context/AuthContext";
import { useProjects } from "@/context/ProjectsContext";
import { CATEGORIES } from "@/data/projects";
import { routeHref, type NavigateFn } from "@/lib/navigation";
import {
  LIMITS,
  validateProjectForm,
  type FieldErrorMap,
  type ProjectFormValues,
} from "@/lib/validation";

const EMPTY_FORM: ProjectFormValues = {
  title: "",
  description: "",
  category: "",
  coverUrl: "",
  linkUrl: "",
};

const STEPS = [
  "Cole o link https:// do projeto ou do script (por exemplo, https://lolahub.pages.dev/Lola.txt).",
  "Dê um nome, escreva uma descrição e escolha a categoria.",
  "Opcionalmente, informe o link de uma imagem de capa. Sem ela, usamos uma arte do hub.",
];

/**
 * Publicação e edição de projetos. O formulário só guarda os dados e envia ao
 * serviço; o card é criado automaticamente no catálogo (inclusive na página
 * pública) e o script é gerado a partir do link validado.
 */
export function PublishProjectPage({
  onNavigate,
  editId,
}: {
  onNavigate: NavigateFn;
  editId?: string;
}) {
  const { user } = useAuth();
  const { allProjects, loading, createProject, updateProject } = useProjects();
  const { notify } = useToast();

  const isEditing = Boolean(editId);
  const editingProject = editId
    ? allProjects.find((project) => project.id === editId)
    : undefined;

  const [values, setValues] = useState<ProjectFormValues>(() =>
    editingProject
      ? {
          title: editingProject.title,
          description: editingProject.description,
          category: editingProject.category,
          coverUrl: editingProject.cover,
          linkUrl: editingProject.url ?? "",
        }
      : EMPTY_FORM,
  );
  const [prefilled, setPrefilled] = useState(!isEditing || Boolean(editingProject));
  const [errors, setErrors] = useState<FieldErrorMap>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Ao abrir direto pelo link de edição, o catálogo da comunidade pode chegar
  // depois do primeiro render: preenche o formulário quando os dados chegam.
  useEffect(() => {
    if (!isEditing || prefilled || !editingProject) return;
    setValues({
      title: editingProject.title,
      description: editingProject.description,
      category: editingProject.category,
      coverUrl: editingProject.cover,
      linkUrl: editingProject.url ?? "",
    });
    setPrefilled(true);
  }, [isEditing, prefilled, editingProject]);

  function setField(field: keyof ProjectFormValues, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !user) return;

    const { errors: validationErrors, input } = validateProjectForm(values);
    setErrors(validationErrors);
    setFormError(null);
    if (!input) return;

    setBusy(true);
    try {
      if (isEditing && editId) {
        await updateProject(editId, input);
        notify("Projeto atualizado. O card público já mostra as novas informações.", "success");
      } else {
        await createProject(input);
        notify("Projeto publicado! Ele já aparece na página pública de projetos.", "success");
      }
      onNavigate("meus-projetos");
    } catch (cause) {
      setFormError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o projeto. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }

  /* ----------------------------------------------- estados de edição */

  if (isEditing) {
    if (!editingProject) {
      if (loading) {
        return (
          <StatePanel
            icon={Loader2}
            title="Carregando o projeto…"
            description="Buscando os dados para edição."
          />
        );
      }
      return (
        <StatePanel
          icon={ShieldAlert}
          title="Projeto não encontrado"
          description="O projeto que você tentou editar não existe mais ou foi excluído."
        >
          <a href={routeHref("meus-projetos")} className="btn-primary btn-sm">
            Ir para Meus projetos
          </a>
        </StatePanel>
      );
    }

    if (!user || editingProject.authorId !== user.id) {
      return (
        <StatePanel
          icon={ShieldAlert}
          title="Você não pode editar este projeto"
          description="Cada pessoa só pode editar ou excluir os projetos que publicou. Se o projeto for seu, entre com a conta certa."
        >
          <a href={routeHref("meus-projetos")} className="btn-primary btn-sm">
            Ir para Meus projetos
          </a>
        </StatePanel>
      );
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 pt-28 pb-24 sm:px-8 sm:pt-36 lg:pt-40">
      <SectionHeading
        eyebrow={isEditing ? "Editar projeto" : "Publicar projeto"}
        title={
          isEditing ? (
            <>
              Editar <span className="text-gradient">projeto</span>
            </>
          ) : (
            <>
              Publique o seu <span className="text-gradient">projeto</span>
            </>
          )
        }
        lead={
          isEditing
            ? "Atualize as informações do projeto. As mudanças aparecem imediatamente no card público."
            : "Um link é tudo o que você precisa. O card entra automaticamente no catálogo público, com o seu nome, a data e o botão Copiar script."
        }
      />

      <div className="mt-9 grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-6">
        <Reveal>
          <form
            noValidate
            onSubmit={handleSubmit}
            className="panel relative flex flex-col gap-5 overflow-hidden p-6 sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.14),transparent_70%)]"
            />

            {formError ? (
              <div className="relative">
                <FormAlert>{formError}</FormAlert>
              </div>
            ) : null}

            <Field
              id="publicar-titulo"
              label="Nome do projeto"
              error={errors.title}
              hint="De 3 a 70 caracteres. É o título que aparece no card."
              className="relative"
            >
              <TextInput
                id="publicar-titulo"
                name="title"
                icon={FileText}
                type="text"
                autoComplete="off"
                placeholder="Ex.: Meu painel de automação"
                value={values.title}
                onChange={(event) => setField("title", event.target.value)}
                invalid={Boolean(errors.title)}
                disabled={busy}
                maxLength={LIMITS.titleMax}
              />
            </Field>

            <Field
              id="publicar-descricao"
              label="Descrição"
              error={errors.description}
              hint={`${values.description.length}/${LIMITS.descriptionMax} caracteres. Explique o que o projeto faz e como usar.`}
              className="relative"
            >
              <TextArea
                id="publicar-descricao"
                name="description"
                rows={5}
                placeholder="Ex.: Painel que reúne atalhos e automações para os seus universos, com botões configuráveis e tema azul."
                value={values.description}
                onChange={(event) => setField("description", event.target.value)}
                invalid={Boolean(errors.description)}
                disabled={busy}
                maxLength={LIMITS.descriptionMax}
              />
            </Field>

            <Field
              id="publicar-categoria"
              label="Categoria"
              error={errors.category}
              className="relative"
            >
              <Select
                id="publicar-categoria"
                name="category"
                value={values.category}
                onChange={(event) => setField("category", event.target.value)}
                invalid={Boolean(errors.category)}
                disabled={busy}
              >
                <option value="">Selecione uma categoria</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              id="publicar-capa"
              label="Link da imagem de capa"
              error={errors.coverUrl}
              hint="Opcional. Use um link https:// direto para a imagem. Sem capa, mostramos uma arte do Lola Hub."
              className="relative"
            >
              <TextInput
                id="publicar-capa"
                name="coverUrl"
                icon={ImageIcon}
                type="url"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://exemplo.com/capa.jpg"
                value={values.coverUrl}
                onChange={(event) => setField("coverUrl", event.target.value)}
                invalid={Boolean(errors.coverUrl)}
                disabled={busy}
                maxLength={LIMITS.urlMax}
              />
            </Field>

            <Field
              id="publicar-link"
              label="Link do projeto ou script"
              error={errors.linkUrl}
              hint="Cole o endereço HTTPS do script, como https://lolahub.pages.dev/Lola.txt. É ele que o botão Copiar script usa."
              className="relative"
            >
              <TextInput
                id="publicar-link"
                name="linkUrl"
                icon={Link2}
                type="url"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="https://lolahub.pages.dev/Lola.txt"
                value={values.linkUrl}
                onChange={(event) => setField("linkUrl", event.target.value)}
                invalid={Boolean(errors.linkUrl)}
                disabled={busy}
                maxLength={LIMITS.urlMax}
              />
            </Field>

            <div className="relative flex flex-col-reverse gap-2.5 border-t border-white/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-end">
              <a href={routeHref("meus-projetos")} className="btn-ghost btn-sm">
                <ArrowLeft size={15} aria-hidden="true" />
                Cancelar
              </a>
              <button type="submit" disabled={busy} className="btn-primary btn-sm">
                {busy ? (
                  <>
                    <Loader2 size={15} aria-hidden="true" className="animate-spin" />
                    Salvando…
                  </>
                ) : isEditing ? (
                  <>
                    <Save size={15} aria-hidden="true" />
                    Salvar alterações
                  </>
                ) : (
                  <>
                    <Plus size={15} aria-hidden="true" />
                    Publicar projeto
                  </>
                )}
              </button>
            </div>
          </form>
        </Reveal>

        <Reveal delay={90} className="h-full">
          <aside className="panel relative flex h-full flex-col overflow-hidden p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.16),transparent_70%)]"
            />

            <p className="eyebrow relative">Como funciona</p>
            <h2 className="relative mt-4 font-display text-[1.3rem] leading-tight font-semibold tracking-[-0.02em] text-white">
              Um link vira um card.
            </h2>

            <ol className="relative mt-5 flex flex-col gap-3.5 text-[13px] leading-relaxed text-slate-300/80">
              {STEPS.map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="mt-0.5 font-mono text-[11px] text-cyan-300/70">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 rounded-2xl border border-cyan-300/[0.12] bg-cyan-400/[0.05] px-4 py-3.5 text-[12.5px] leading-relaxed text-slate-300/80">
              O card entra na hora na página pública, no mesmo padrão visual dos outros projetos.
              O botão Copiar script copia a linha{" "}
              <code className="font-mono text-[11.5px] text-cyan-100">
                loadstring(game:HttpGet(...))()
              </code>{" "}
              com o seu link. Nada é executado no navegador.
            </div>

            <p className="relative mt-5 border-t border-white/[0.07] pt-4 text-[11.5px] leading-relaxed text-slate-400">
              Por segurança, só aceitamos links https:// de domínios públicos. Endereços locais ou
              com esquemas como javascript: e data: são recusados.
            </p>
          </aside>
        </Reveal>
      </div>
    </div>
  );
}
