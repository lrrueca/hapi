import type { FC } from 'hono/jsx';

/**
 * A single labeled form field, mirroring the `Field` used by the account
 * manage page's user drawers.
 *
 * Slice-private on purpose (slices do not import each other's
 * `_components/`): the validation-error slot is NOT rendered here — it
 * is created on demand by `account-form.js`'s `before:swap` handler, so
 * an always-present empty slot does not reserve a grid row in the
 * fieldset. Keeping the slot directly under its input makes an error
 * read as belonging to that field rather than a detached list.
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
