export const MONAD_MAINNET = {
  chainId: 143,
  name: "Monad Mainnet",
  symbol: "MON",
  decimals: 18,
  rpcUrl: "https://rpc.monad.xyz",
  explorerUrl: "https://monadvision.com",
} as const;

export function createEip1193FetchProvider(rpcUrl: string) {
  let requestId = 0;

  return {
    request: async ({
      method,
      params,
    }: {
      method: string;
      params?: unknown[];
    }) => {
      const response = await fetch(rpcUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: ++requestId,
          method,
          params: params ?? [],
        }),
      });

      const data = (await response.json()) as {
        error?: { message: string };
        result?: unknown;
      };

      if (data.error) {
        throw new Error(data.error.message);
      }

      return data.result;
    },
  };
}
