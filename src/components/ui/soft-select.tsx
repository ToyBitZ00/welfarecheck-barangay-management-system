"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { SelectProps } from "./types";

type SoftOption = {
  value: string;
  label: string;
  disabled: boolean;
};

function readOptionLabel(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(readOptionLabel).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return readOptionLabel(node.props.children);
  }
  return "";
}

function collectOptions(children: ReactNode): SoftOption[] {
  const options: SoftOption[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const element = child as ReactElement<{
      value?: string | number | readonly string[];
      disabled?: boolean;
      children?: ReactNode;
    }>;
    if (element.type !== "option") return;
    options.push({
      value: String(element.props.value ?? ""),
      label: readOptionLabel(element.props.children).trim(),
      disabled: Boolean(element.props.disabled),
    });
  });

  return options;
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function subscribe() {
  return () => {};
}

export default function SoftSelect({
  children,
  className,
  defaultValue,
  value,
  onChange,
  onBlur,
  disabled,
  name,
  id,
  required,
  form,
  autoFocus,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SelectProps) {
  const options = useMemo(() => collectOptions(children), [children]);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nativeRef = useRef<HTMLSelectElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const isControlled = value !== undefined;
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const [internalValue, setInternalValue] = useState(() =>
    String(defaultValue ?? options[0]?.value ?? "")
  );
  const currentValue = isControlled ? String(value ?? "") : internalValue;
  const selected =
    options.find((option) => option.value === currentValue) ?? options[0];
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex((option) => option.value === currentValue)
    )
  );

  function indexForValue(nextValue: string) {
    return Math.max(
      0,
      options.findIndex((option) => option.value === nextValue)
    );
  }

  function openMenu() {
    setActiveIndex(indexForValue(currentValue));
    setOpen(true);
  }

  function updateMenuPosition() {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const gutter = 8;
    const maxHeight = 256;
    const spaceBelow = window.innerHeight - rect.bottom - gutter;
    const spaceAbove = rect.top - gutter;
    const openUp = spaceBelow < 160 && spaceAbove > spaceBelow;
    const height = Math.min(maxHeight, openUp ? spaceAbove : spaceBelow);

    setMenuStyle({
      position: "fixed",
      left: rect.left,
      width: Math.max(rect.width, 10.5 * 16),
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      maxHeight: height,
      zIndex: 1200,
    });
  }

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (listRef.current?.contains(target)) return;
      setOpen(false);
    }

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function onReposition() {
      updateMenuPosition();
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      const item = listRef.current?.querySelector<HTMLElement>(
        `[data-index="${activeIndex}"]`
      );
      item?.scrollIntoView({ block: "nearest" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, activeIndex]);

  function commit(next: string) {
    if (!isControlled) setInternalValue(next);
    const native = nativeRef.current;
    if (native) native.value = next;
    if (onChange && native) {
      onChange({
        target: native,
        currentTarget: native,
      } as ChangeEvent<HTMLSelectElement>);
    }
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveActive(delta: number) {
    if (!options.length) return;
    let index = activeIndex;
    for (let step = 0; step < options.length; step += 1) {
      index = (index + delta + options.length) % options.length;
      if (!options[index]?.disabled) {
        setActiveIndex(index);
        return;
      }
    }
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (!open) {
        openMenu();
        return;
      }
      if (event.key === "ArrowDown") moveActive(1);
      if (event.key === "ArrowUp") moveActive(-1);
      if (event.key === "Enter" || event.key === " ") {
        const option = options[activeIndex];
        if (option && !option.disabled) commit(option.value);
      }
    }
  }

  const menu =
    open && mounted
      ? createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            className="wc-soft-select-menu"
            style={menuStyle}
            aria-activedescendant={`${listId}-${activeIndex}`}
          >
            {options.map((option, index) => {
              const selectedOption = option.value === currentValue;
              return (
                <li
                  key={`${option.value}-${index}`}
                  id={`${listId}-${index}`}
                  role="option"
                  data-index={index}
                  aria-selected={selectedOption}
                  aria-disabled={option.disabled || undefined}
                  className={cx(
                    "wc-soft-select-option",
                    selectedOption && "is-selected",
                    index === activeIndex && "is-active",
                    option.disabled && "is-disabled"
                  )}
                  onMouseEnter={() => {
                    if (!option.disabled) setActiveIndex(index);
                  }}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    if (!option.disabled) commit(option.value);
                  }}
                >
                  {option.label}
                </li>
              );
            })}
          </ul>,
          document.body
        )
      : null;

  return (
    <div
      ref={rootRef}
      className={cx("wc-soft-select", className)}
      data-open={open ? "true" : "false"}
    >
      <select
        {...rest}
        ref={nativeRef}
        id={id}
        name={name}
        form={form}
        required={required}
        disabled={disabled}
        autoFocus={autoFocus}
        value={currentValue}
        tabIndex={-1}
        aria-hidden="true"
        className="wc-soft-select-native"
        onChange={(event) => {
          if (!isControlled) setInternalValue(event.target.value);
          onChange?.(event);
        }}
        onBlur={onBlur}
      >
        {children}
      </select>

      <button
        ref={triggerRef}
        type="button"
        className="wc-select"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={() => {
          if (disabled) return;
          if (open) setOpen(false);
          else openMenu();
        }}
        onKeyDown={onTriggerKeyDown}
        onBlur={() => {
          const native = nativeRef.current;
          if (!onBlur || !native) return;
          onBlur({
            target: native,
            currentTarget: native,
          } as Parameters<NonNullable<SelectProps["onBlur"]>>[0]);
        }}
      >
        <span className="wc-soft-select-value">
          {selected?.label || "Select…"}
        </span>
      </button>

      {menu}
    </div>
  );
}
