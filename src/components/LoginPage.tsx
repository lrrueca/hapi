import type { FC } from 'hono/jsx';

interface LoginPageProps {
    error?: string;
}

export const LoginPage: FC<LoginPageProps> = ({ error }) => (
    <div class="flex h-dvh">
        <div class="m-auto">
            <div class="flex h-16 items-center justify-center gap-2">
                <img
                    src="/Selecta_2003.svg"
                    alt="App Logo"
                    width="36"
                />
                <h1 class="text-2xl">Hapi</h1>
            </div>
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-[clamp(280px,80vw,360px)] border p-4">
                <legend class="fieldset-legend">Login</legend>

                {error && (
                    <div class="alert alert-error mb-3 text-sm">
                        {error}
                    </div>
                )}

                <form method="post" action="/login">
                    <label for="username" class="label">
                        Username
                    </label>
                    <input
                        id="username"
                        name="username"
                        type="text"
                        class="input w-full"
                        placeholder="Username"
                        autocomplete="username"
                        required
                    />

                    <label for="password" class="label">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        class="input w-full"
                        placeholder="Password"
                        autocomplete="current-password"
                        required
                    />

                    <button
                        type="submit"
                        class="btn btn-neutral mt-4 w-full"
                    >
                        Login
                    </button>
                </form>
            </fieldset>
        </div>
    </div>
);