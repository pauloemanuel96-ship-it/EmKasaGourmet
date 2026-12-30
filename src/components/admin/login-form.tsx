"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInStaff } from "@/modules/auth/actions";
import type { LoginState } from "@/modules/auth/schemas";

const initial: LoginState = { status: "idle" };
const field =
  "border-ink-600/40 bg-paper min-h-12 rounded-(--radius-control) border px-3 text-base";

export function LoginForm() {
  const [state, action, pending] = useActionState(signInStaff, initial);

  if (state.status === "sent") {
    return (
      <p role="status" className="bg-sand-200 rounded-(--radius-control) p-4">
        {state.message}
      </p>
    );
  }

  const error = state.status === "error" ? state : null;

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-medium">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          defaultValue={error?.email}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-erro" : undefined}
          className={field}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="font-medium">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "login-erro" : undefined}
          className={field}
        />
      </div>
      {error && (
        <p id="login-erro" role="alert" className="text-danger-600 text-sm">
          {error.message}
        </p>
      )}
      <button
        type="submit"
        name="modo"
        value="senha"
        disabled={pending}
        className="bg-forest-900 text-cream-50 hover:bg-forest-700 min-h-12 rounded-(--radius-control) px-4 font-medium disabled:opacity-60"
      >
        {pending ? "Aguarde…" : "Entrar"}
      </button>
      <button
        type="submit"
        name="modo"
        value="link"
        disabled={pending}
        className="border-ink-600/40 min-h-12 rounded-(--radius-control) border px-4 font-medium disabled:opacity-60"
      >
        Receber link por e-mail
      </button>
      <Link href="/entrar" className="text-ink-600 text-sm underline">
        Criar ou trocar a senha
      </Link>
    </form>
  );
}
