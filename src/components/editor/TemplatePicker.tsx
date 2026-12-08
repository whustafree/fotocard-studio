import { TEMPLATES, type CardTemplate } from '../../core/model/templates'

interface TemplatePickerProps {
  onApply: (template: CardTemplate) => void
}

export function TemplatePicker({ onApply }: TemplatePickerProps) {
  return (
    <div className="template-grid">
      {TEMPLATES.map((template) => (
        <button
          key={template.id}
          type="button"
          className="template-card"
          onClick={() => onApply(template)}
        >
          <strong>{template.name}</strong>
          <span>{template.description}</span>
        </button>
      ))}
    </div>
  )
}
