import { useForm } from "react-hook-form";
import { getFunctions, httpsCallable } from "firebase/functions";
import { useState } from "react";
import "../Actions/_Inkform.scss";
import { Material } from "../materials/types";

interface MaterialProps {
  material: Material;
}

const fields = [
  "name", "category", "type", "subtype", "icon", "notes", "custom", "preload",
] as const;

const MainForm: React.FC<MaterialProps> = ({ material }) => {
  const { register, handleSubmit } = useForm<Material>({ defaultValues: material });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (formValues: Material) => {
    setSubmitting(true);
    setError(null);
    try {
      // id is disabled, so it isn't in formValues: merge it back from props
      const json = { ...material, ...formValues };
      const fn = httpsCallable<{ json: object }, { url: string }>(
        getFunctions(),
        "createPullRequest"
      );
      const { data } = await fn({ json });
      window.open(data.url, "_blank");
    } catch (e: any) {
      setError(e?.message ?? "Failed to create pull request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ink-form">
      <form onSubmit={handleSubmit(onSubmit)}>
        <h2>Details</h2>

        <label htmlFor="id">Id</label>
        <input id="id" name="id" type="text" ref={register} disabled />

        {fields.map((f) => (
          <div key={f}>
            <label htmlFor={f}>{f[0].toUpperCase() + f.slice(1)}</label>
            <input id={f} name={f} type="text" ref={register({ required: true })} />
          </div>
        ))}

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating pull request…" : "Create pull request"}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  );
};

export default MainForm;