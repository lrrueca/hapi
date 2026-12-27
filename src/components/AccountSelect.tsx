import type { FC } from 'hono/jsx';

interface AccountSelectProps {
  accounts: Account[];
}

const typeLabels: Record<string, string> = {
  distributor: 'Distributor',
  dealer: 'Dealer',
  hapistore: 'Hapistore',
  'direct-store': 'Direct Store',
};

export const AccountSelect: FC<AccountSelectProps> = ({ accounts }) => {
  return (
    <div class="flex h-dvh items-center justify-center bg-base-200" x-data>
      <div class="w-[clamp(280px,80vw,480px)]">
        <div class="mb-6 text-center">
          <div class="mb-2 flex items-center justify-center gap-2">
            <img
              src="/Selecta_2003.svg"
              alt="App Logo"
              width="32"
            />
            <h1 class="text-2xl font-bold">Hapi</h1>
          </div>
          <p class="text-base-content/70">
            Select an account to continue
          </p>
        </div>

        <div class="flex flex-col gap-3">
          {accounts.map((account) => (
            <form
              method="post"
              action="/login/select-account"
              x-on:submit="$store.cart.clear()"
            >
              <input
                type="hidden"
                name="accountId"
                value={account.id}
              />
              <button
                type="submit"
                class="btn w-full justify-start gap-3"
              >
                <div class="flex flex-col items-start">
                  <span class="font-semibold">
                    {account.name}
                  </span>
                  <span class="text-sm opacity-70">
                    {typeLabels[account.type] ??
                      account.type}{' '}
                    — {account.addressLine1}
                  </span>
                </div>
              </button>
            </form>
          ))}
        </div>
      </div>
      <script src="/alpine.persist.min.js" defer></script>
      <script src="/cart.js" defer></script>
      <script src="/alpine.min.js" defer></script>
    </div>
  );
};
