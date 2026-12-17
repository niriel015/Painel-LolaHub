import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  localGetSessionUser,
  localRequestPasswordReset,
  localResetPassword,
  localSignIn,
  localSignOut,
  localSignUp,
  localUpdateProfile,
} from "@/services/localBackend";
import {
  clearBrowserRemember,
  isSupabaseConfigured,
  shouldDiscardPersistedSession,
  supabase,
  supabaseGetSessionUser,
  supabaseRequestPasswordReset,
  supabaseSignIn,
  supabaseSignOut,
  supabaseSignUp,
  supabaseUpdatePassword,
  supabaseUpdateProfile,
} from "@/services/supabaseBackend";
import type { AppUser, AuthMode, ProfileInput } from "@/services/types";
import {
  validateAvatarUrl,
  validateBio,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validation";

type SignUpInput = { username: string; email: string; password: string };
type SignUpResult = { user: AppUser | null; needsEmailConfirmation: boolean };

type AuthContextValue = {
  mode: AuthMode;
  user: AppUser | null;
  initializing: boolean;
  /** true entre o clique no link de recuperação e a definição da nova senha. */
  passwordRecovery: boolean;
  signUp: (input: SignUpInput) => Promise<SignUpResult>;
  signIn: (identifier: string, password: string, remember: boolean) => Promise<AppUser>;
  signOut: () => Promise<void>;
  updateProfile: (input: ProfileInput) => Promise<AppUser>;
  requestPasswordReset: (identifier: string) => Promise<{ hint?: string }>;
  resetPasswordLocal: (identifier: string, newPassword: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  clearPasswordRecovery: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  return context;
}

const MODE: AuthMode = isSupabaseConfigured && supabase ? "supabase" : "local";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(false);

  /* --------------------------------------------------- sessão inicial + eventos */
  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        if (MODE === "supabase" && supabase) {
          if (shouldDiscardPersistedSession()) {
            await supabase.auth.signOut();
            clearBrowserRemember();
            return null;
          }
          return await supabaseGetSessionUser();
        }
        return await localGetSessionUser();
      } catch {
        return null;
      }
    };

    loadSession()
      .then((restored) => {
        if (active) setUser(restored);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    const subscription =
      MODE === "supabase" && supabase
        ? supabase.auth.onAuthStateChange((event, session) => {
            // O callback não pode aguardar chamadas do cliente Supabase.
            window.setTimeout(() => {
              if (!active) return;
              if (event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
              if (event === "SIGNED_OUT") {
                setUser(null);
                return;
              }
              if (!session?.user) return;
              if (event === "PASSWORD_RECOVERY" || event === "INITIAL_SESSION") return;
              void supabaseGetSessionUser()
                .then((profile) => {
                  if (active && profile) setUser(profile);
                })
                .catch(() => undefined);
            }, 0);
          })
        : null;

    return () => {
      active = false;
      subscription?.data.subscription.unsubscribe();
    };
  }, []);

  /* --------------------------------------------------------------- operações */

  const signUp = useCallback(async (input: SignUpInput): Promise<SignUpResult> => {
    const usernameError = validateUsername(input.username);
    if (usernameError) throw new Error(usernameError);
    const emailError = validateEmail(input.email);
    if (emailError) throw new Error(emailError);
    const passwordError = validatePassword(input.password);
    if (passwordError) throw new Error(passwordError);

    if (MODE === "supabase") {
      const result = await supabaseSignUp(input);
      if (result.user) setUser(result.user);
      return result;
    }

    const created = await localSignUp(input);
    setUser(created);
    return { user: created, needsEmailConfirmation: false };
  }, []);

  const signIn = useCallback(
    async (identifier: string, password: string, remember: boolean): Promise<AppUser> => {
      const signedIn =
        MODE === "supabase"
          ? await supabaseSignIn(identifier, password, remember)
          : await localSignIn(identifier, password, remember);
      setUser(signedIn);
      return signedIn;
    },
    [],
  );

  const signOut = useCallback(async () => {
    try {
      if (MODE === "supabase") {
        await supabaseSignOut();
        clearBrowserRemember();
      } else {
        await localSignOut();
      }
    } finally {
      setUser(null);
      setPasswordRecovery(false);
    }
  }, []);

  const updateProfile = useCallback(
    async (input: ProfileInput): Promise<AppUser> => {
      if (!user) throw new Error("Entre na sua conta para editar o perfil.");
      const displayNameError = validateDisplayName(input.displayName);
      if (displayNameError) throw new Error(displayNameError);
      const bioError = validateBio(input.bio ?? "");
      if (bioError) throw new Error(bioError);
      const avatarError = validateAvatarUrl(input.avatarUrl ?? "");
      if (avatarError) throw new Error(avatarError);

      const updated =
        MODE === "supabase"
          ? await supabaseUpdateProfile(user, input)
          : await localUpdateProfile(user.id, input);
      setUser(updated);
      return updated;
    },
    [user],
  );

  const requestPasswordReset = useCallback(
    async (identifier: string): Promise<{ hint?: string }> => {
      if (MODE === "supabase") {
        await supabaseRequestPasswordReset(identifier);
        return {};
      }
      return localRequestPasswordReset(identifier);
    },
    [],
  );

  const resetPasswordLocal = useCallback(
    async (identifier: string, newPassword: string): Promise<void> => {
      if (MODE !== "local") throw new Error("Use o link enviado por e-mail para redefinir a senha.");
      await localResetPassword(identifier, newPassword);
    },
    [],
  );

  const updatePassword = useCallback(async (newPassword: string): Promise<void> => {
    if (MODE !== "supabase") throw new Error("A redefinição por link só está disponível com o Supabase.");
    await supabaseUpdatePassword(newPassword);
    setPasswordRecovery(false);
  }, []);

  const clearPasswordRecovery = useCallback(() => setPasswordRecovery(false), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      mode: MODE,
      user,
      initializing,
      passwordRecovery,
      signUp,
      signIn,
      signOut,
      updateProfile,
      requestPasswordReset,
      resetPasswordLocal,
      updatePassword,
      clearPasswordRecovery,
    }),
    [
      user,
      initializing,
      passwordRecovery,
      signUp,
      signIn,
      signOut,
      updateProfile,
      requestPasswordReset,
      resetPasswordLocal,
      updatePassword,
      clearPasswordRecovery,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
