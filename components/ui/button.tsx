import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type SharedButtonProps = {
  children: ReactNode;
  className?: string;
  trailingIcon?: ReactNode;
};

type LinkButtonProps = SharedButtonProps & {
  href: string;
};

type NativeButtonProps = SharedButtonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

export default function Button(props: LinkButtonProps | NativeButtonProps) {
  const {
    children,
    className: classNameProp,
    trailingIcon,
  } = props;

  const content = (
    <>
      <span>{children}</span>
      {trailingIcon ? (
        <span aria-hidden="true" className="shrink-0">
          {trailingIcon}
        </span>
      ) : null}
    </>
  );

  const className = joinClasses(
    "inline-flex items-center justify-center gap-3 rounded-full border border-primary/14 bg-transparent px-5 py-3 font-label text-sm font-semibold tracking-[0.04em] text-primary transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-neutral focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary",
    classNameProp
  );

  if (isLinkButton(props)) {
    return (
      <Link href={props.href} className={className}>
        {content}
      </Link>
    );
  }

  const buttonProps = { ...props };

  delete buttonProps.children;
  delete buttonProps.className;
  delete buttonProps.trailingIcon;

  return (
    <button
      type={props.type ?? "button"}
      className={className}
      {...buttonProps}
    >
      {content}
    </button>
  );
}

function joinClasses(...classes: Array<string | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function isLinkButton(
  props: LinkButtonProps | NativeButtonProps
): props is LinkButtonProps {
  return typeof (props as LinkButtonProps).href === "string";
}
