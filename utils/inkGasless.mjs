export const INK_SEPOLIA_CHAIN_ID = 763373;
export const INK_MAINNET_CHAIN_ID = 57073;

export const INK_CHAINS = Object.freeze({
  sepolia: Object.freeze({
    name: 'Ink Sepolia',
    chainId: INK_SEPOLIA_CHAIN_ID,
    rpcUrl: 'https://rpc-gel-sepolia.inkonchain.com',
    explorerUrl: 'https://explorer-sepolia.inkonchain.com',
  }),
  mainnet: Object.freeze({
    name: 'Ink',
    chainId: INK_MAINNET_CHAIN_ID,
    rpcUrl: 'https://rpc-gel.inkonchain.com',
    explorerUrl: 'https://explorer.inkonchain.com',
  }),
});

export function isInkGaslessEnabled(env = process.env) {
  return String(env.EXPO_PUBLIC_INK_GASLESS_ENABLED || '').trim().toLowerCase() === 'true';
}

export function resolveInkChain(env = process.env) {
  const requested = String(env.EXPO_PUBLIC_INK_CHAIN || 'sepolia').trim().toLowerCase();
  return requested === 'mainnet' ? INK_CHAINS.mainnet : INK_CHAINS.sepolia;
}

export function buildInkCheckInRequest({ userAddress, dateKey } = {}) {
  return Object.freeze({
    kind: 'check-in',
    method: 'checkInFor',
    pattern: 'ERC-2771',
    contract: 'CoinEasyInkCheckin',
    userAddress: typeof userAddress === 'string' ? userAddress : null,
    dateKey: typeof dateKey === 'string' ? dateKey : null,
    storeSafe: true,
    awardsOnChainValue: false,
  });
}

export function buildInkBadgeRequest({ userAddress, badgeId } = {}) {
  return Object.freeze({
    kind: 'soulbound-badge',
    method: 'mintBadgeFor',
    pattern: 'ERC-2771',
    contract: 'CoinEasyInkCheckin',
    userAddress: typeof userAddress === 'string' ? userAddress : null,
    badgeId: typeof badgeId === 'string' ? badgeId : null,
    soulbound: true,
    transferable: false,
    storeSafe: true,
  });
}

export function describeInkGaslessStatus({
  enabled = isInkGaslessEnabled(),
  chain = resolveInkChain(),
} = {}) {
  return Object.freeze({
    enabled,
    chainId: chain.chainId,
    chainName: chain.name,
    defaultOff: true,
    sepoliaReady: true,
    knowledgeRewardsOnChain: false,
  });
}
