import type { FC } from 'hono/jsx';

/**
 * A single labeled form field.
 *
 * The validation-error slot is NOT rendered here: it is created on demand by
 * `ensureErrorSlot` in the `before:swap` handler, because an always-present
 * empty slot reserves a grid row in the fieldset and adds dead space between
 * the legend and the inputs. Keeping the slot directly under its input is what
 * makes an error read as belonging to that field rather than a detached list.
 */
interface FieldProps {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder: string;
  /** Prefilled value. Omit (or pass undefined) for an empty field. */
  value?: string;
  required?: boolean;
  minlength?: number;
  maxlength?: number;
  pattern?: string;
  title?: string;
  /**
   * Hints the browser's autofill engine about the field's meaning.
   *
   * Without this Chrome warns that a required field it recognises by name
   * (`name`, `tel`, street address) has no `autocomplete` token, and it may
   * skip or mis-guess the fill. Custom business codes carry no standard token,
   * so they use `off` to keep the browser from mistaking them for a personal
   * detail such as a name or email.
   */
  autocomplete?: string;
  children?: unknown;
}

export const Field: FC<FieldProps> = ({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  value,
  required,
  minlength,
  maxlength,
  pattern,
  title,
  autocomplete,
  children,
}) => (
  <div class="w-full">
    <label for={id}>{label}</label>
    {type === 'select' ? (
      <select
        id={id}
        name={name}
        class="select w-full"
        value={value}
        required={required}
        autocomplete={autocomplete}
      >
        {children}
      </select>
    ) : (
      <input
        id={id}
        name={name}
        type={type}
        class="input w-full"
        placeholder={placeholder}
        value={value}
        required={required}
        minlength={minlength}
        maxlength={maxlength}
        pattern={pattern}
        title={title}
        autocomplete={autocomplete}
      />
    )}
  </div>
);
