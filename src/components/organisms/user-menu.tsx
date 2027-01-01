"use client";

import { useMutation } from "@tanstack/react-query";
import { LogOutIcon, UserRoundIcon } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/atoms/spinner";
import { useSession } from "@/components/providers/session-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api-client";
import { goToLogin } from "@/lib/navigation";
import { ROLE_LABELS } from "@/lib/permissions";

export const UserMenu = () => {
  const { user } = useSession();
  const logout = useMutation({
    mutationFn: api.logout,
    onSuccess: () => goToLogin("signed-out"),
    onError: () => toast.error("You are still signed in. Signing out failed, so try again."),
  });

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 transition-colors outline-none hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-white/60 data-[state=open]:bg-white/20"
      >
        <UserRoundIcon aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate font-semibold">{user.name}</span>
          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{ROLE_LABELS[user.role]}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={logout.isPending || logout.isSuccess}
          onSelect={(event) => {
            event.preventDefault();
            logout.mutate();
          }}
        >
          {logout.isPending ? <Spinner /> : <LogOutIcon aria-hidden />}
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
