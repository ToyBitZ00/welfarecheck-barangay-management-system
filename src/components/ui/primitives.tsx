import SoftSelect from "./soft-select";
import type {
  BadgeProps,
  ButtonProps,
  CheckboxProps,
  EmptyStateProps,
  FormFieldProps,
  InputProps,
  ModalProps,
  PageHeaderProps,
  SelectProps,
  TableBodyProps,
  TableCellProps,
  TableHeadProps,
  TableHeaderCellProps,
  TableProps,
  TableRowProps,
  TextareaProps,
} from "./types";

export function Button(props: ButtonProps) {
  return <button {...props} />;
}

export function Input(props: InputProps) {
  return <input {...props} />;
}

export function Select(props: SelectProps) {
  return <SoftSelect {...props} />;
}

export function Textarea(props: TextareaProps) {
  return <textarea {...props} />;
}

export function Checkbox({
  className,
  ...props
}: CheckboxProps) {
  return <input {...props} type="checkbox" className={className} />;
}

export function Badge({
  children,
  ...props
}: BadgeProps) {
  return <span {...props}>{children}</span>;
}

export function Table(props: TableProps) {
  return <table {...props} />;
}

export function TableHead(props: TableHeadProps) {
  return <thead {...props} />;
}

export function TableBody(props: TableBodyProps) {
  return <tbody {...props} />;
}

export function TableRow(props: TableRowProps) {
  return <tr {...props} />;
}

export function TableHeaderCell(props: TableHeaderCellProps) {
  return <th {...props} />;
}

export function TableCell(props: TableCellProps) {
  return <td {...props} />;
}

export function FormField({
  children,
  error,
  htmlFor,
  label,
  className,
}: FormFieldProps) {
  return (
    <label htmlFor={htmlFor} className={className}>
      {label}
      {children}
      {error && (
        <span role="alert" className="text-sm text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

export function PageHeader({
  actions,
  children,
  className,
  title,
  titleClassName,
}: PageHeaderProps) {
  return (
    <>
      <h1 className={titleClassName ?? className}>{title}</h1>
      {actions}
      {children}
    </>
  );
}

export function EmptyState({
  children,
  className,
}: EmptyStateProps) {
  return <p className={className}>{children}</p>;
}

export function Modal({
  children,
  className,
  open,
}: ModalProps) {
  return (
    <dialog open={open} className={className}>
      {children}
    </dialog>
  );
}

