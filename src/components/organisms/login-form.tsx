"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useState } from "react";
import { Spinner } from "@/components/atoms/spinner";
import { FormField } from "@/components/molecules/form-field";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { credentialsSchema, type Credentials } from "@/lib/credentials";
import { goToApp } from "@/lib/navigation";

export const LoginForm = ({ redirectTo }: { redirectTo: string }) => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Credentials>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: "", password: "" },
  });
  const password = useWatch({ control, name: "password", defaultValue: "" });
  const emailField = register("email");
  const passwordField = register("password");
  const login = useMutation({ mutationFn: api.login, onSuccess: () => goToApp(redirectTo) });
  const busy = login.isPending || login.isSuccess;

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit((credentials) => {
        if (!busy) login.mutate(credentials);
      })}
      className="space-y-5"
    >
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        error={errors.email?.message}
        {...emailField}
      />
      <FormField
        id="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        autoComplete="current-password"
        error={errors.password?.message}
        trailingAction={
          password ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="text-muted-foreground hover:text-foreground focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring focus-visible:outline-offset-2"
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? <EyeIcon aria-hidden /> : <EyeOffIcon aria-hidden />}
            </Button>
          ) : undefined
        }
        {...passwordField}
        onChange={(event) => {
          passwordField.onChange(event);
          if (!event.currentTarget.value) setShowPassword(false);
        }}
      />
      {login.isError && (
        <p role="alert" className="form-error">
          {login.error.message}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy && <Spinner />}
        {busy ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
};
