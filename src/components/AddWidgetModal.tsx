import { useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Plus, X } from "lucide-react";
import { useFocusTrap } from "../hooks/useFocusTrap";
import { useDashboardStore } from "../store/useDashboardStore";
import type { Category } from "../types";

const NAME_LIMIT = 60;
const TEXT_LIMIT = 280;

interface AddWidgetModalProps {
  categories: Category[];
  initialCategoryId?: string;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  text?: string;
  category?: string;
}

export function AddWidgetModal({ categories, initialCategoryId, onClose }: AddWidgetModalProps) {
  const addWidget = useDashboardStore((state) => state.addWidget);

  const headingId = useId();
  const descriptionId = useId();
  const dialogRef = useFocusTrap<HTMLDivElement>(onClose);

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [categoryId, setCategoryId] = useState(
    () => categories.find((category) => category.id === initialCategoryId)?.id ?? categories[0]?.id ?? "",
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const titleRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanText = text.trim();
    const nextErrors: FormErrors = {};

    if (!cleanTitle) nextErrors.title = "Enter a name for the widget.";
    if (!cleanText) nextErrors.text = "Add some text for the widget body.";
    if (!categoryId || !categories.some((category) => category.id === categoryId)) {
      nextErrors.category = "Choose a category.";
    }

    setErrors(nextErrors);

    if (nextErrors.title) {
      titleRef.current?.focus();
      return;
    }
    if (nextErrors.text) {
      textRef.current?.focus();
      return;
    }
    if (nextErrors.category) {
      categoryRef.current?.focus();
      return;
    }

    const added = addWidget(categoryId, cleanTitle, cleanText);
    if (!added) {
      setErrors({ category: "This category is no longer available. Choose another one." });
      categoryRef.current?.focus();
      return;
    }

    onClose();
  };

  return createPortal(
    <div
      className="overlay overlay--center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        aria-describedby={descriptionId}
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-head">
          <span className="modal-icon" aria-hidden="true">
            <Plus size={21} strokeWidth={2.4} />
          </span>
          <div>
            <h2 className="modal-title" id={headingId}>
              Add widget
            </h2>
            <p className="modal-desc" id={descriptionId}>
              Add a text card to any category on your dashboard.
            </p>
          </div>
          <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close add widget form">
            <X size={18} />
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          <div className={`field${errors.title ? " has-error" : ""}`}>
            <div className="field-meta">
              <label className="field-label" htmlFor="widget-name">
                Widget name
              </label>
              <span className="field-count" aria-hidden="true">
                {title.length}/{NAME_LIMIT}
              </span>
            </div>
            <input
              ref={titleRef}
              id="widget-name"
              name="widgetName"
              className="field-input"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) setErrors((previous) => ({ ...previous, title: undefined }));
              }}
              placeholder="e.g. Open vulnerabilities"
              maxLength={NAME_LIMIT}
              autoComplete="off"
              data-autofocus
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "widget-name-error" : undefined}
            />
            {errors.title && (
              <p className="field-error" id="widget-name-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className={`field${errors.text ? " has-error" : ""}`}>
            <div className="field-meta">
              <label className="field-label" htmlFor="widget-text">
                Widget text
              </label>
              <span className="field-count" aria-hidden="true">
                {text.length}/{TEXT_LIMIT}
              </span>
            </div>
            <textarea
              ref={textRef}
              id="widget-text"
              name="widgetText"
              className="field-textarea"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (errors.text) setErrors((previous) => ({ ...previous, text: undefined }));
              }}
              placeholder="e.g. 14 open vulnerabilities need triage before the next release."
              rows={4}
              maxLength={TEXT_LIMIT}
              aria-invalid={Boolean(errors.text)}
              aria-describedby={errors.text ? "widget-text-error" : undefined}
            />
            {errors.text && (
              <p className="field-error" id="widget-text-error" role="alert">
                {errors.text}
              </p>
            )}
          </div>

          <div className={`field${errors.category ? " has-error" : ""}`}>
            <label className="field-label" htmlFor="widget-category">
              Category
            </label>
            <div className="select-wrap">
              <select
                ref={categoryRef}
                id="widget-category"
                name="category"
                className="field-select"
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  if (errors.category) setErrors((previous) => ({ ...previous, category: undefined }));
                }}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "widget-category-error" : undefined}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="select-wrap-icon" size={16} aria-hidden="true" />
            </div>
            {errors.category && (
              <p className="field-error" id="widget-category-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add widget
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
