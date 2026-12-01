import type { ComponentProps, ReactNode } from "react";

export type ButtonProps = ComponentProps<"button">;
export type InputProps = ComponentProps<"input">;
export type SelectProps = ComponentProps<"select">;
export type TextareaProps = ComponentProps<"textarea">;
export type CheckboxProps = Omit<InputProps, "type">;
export type BadgeProps = ComponentProps<"span">;
export type TableProps = ComponentProps<"table">;
export type TableHeadProps = ComponentProps<"thead">;
export type TableBodyProps = ComponentProps<"tbody">;
export type TableRowProps = ComponentProps<"tr">;
export type TableHeaderCellProps = ComponentProps<"th">;
export type TableCellProps = ComponentProps<"td">;

export type FormFieldProps = {
  children: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  label: ReactNode;
  className?: string;
};

export type PageHeaderProps = {
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  title: ReactNode;
  titleClassName?: string;
};

export type EmptyStateProps = {
  children: ReactNode;
  className?: string;
};

export type ModalProps = {
  children: ReactNode;
  className?: string;
  open: boolean;
};

export type ConfirmDialogProps = ButtonProps & { confirmation: string };
