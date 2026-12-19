export const INK_SEPOLIA_CHAIN_ID = 763373;
export const INK_MAINNET_CHAIN_ID = 57073;

function clean(value) {
  return String(value || '').trim();
}

export function isInkGaslessEnabled(env = process.env) {
  return clean(env.INK_GASLESS_ENABLED).toLowerCase() === 'true';
}

export function resolveInkRelayerConfig(env = process.env) {
  const chainId = Number(clean(env.INK_CHAIN_ID) || INK_SEPOLIA_CHAIN_ID);
  return Object.freeze({
    enabled: isInkGaslessEnabled(env),
    chainId: Number.isFinite(chainId) ? chainId : INK_SEPOLIA_CHAIN_ID,
    rpcUrl: clean(env.INK_RPC_URL) || 'https://rpc-gel-sepolia.inkonchain.com',
    checkinContract: clean(env.INK_CHECKIN_CONTRACT) || null,
    forwarderContract: clean(env.INK_FORWARDER_CONTRACT) || null,
    relayerConfigured: Boolean(clean(env.INK_RELAYER_PRIVATE_KEY)),
    pattern: 'ERC-2771',
    contractName: 'CoinEasyInkCheckin',
    checkInMethod: 'checkInFor',
  });
}

export function buildInkRelayerIntent({
  kind,
  userId,
  userAddress,
  dateKey,
  badgeId,
  env = process.env,
} = {}) {
  const config = resolveInkRelayerConfig(env);
  if (!config.enabled) {
    return Object.freeze({
      accepted: false,
      reason: 'disabled',
      broadcast: false,
      config: publicInkStatus(config),
    });
  }

  const method = kind === 'soulbound-badge' ? 'mintBadgeFor' : 'checkInFor';
  const readyToBroadcast = Boolean(
    config.relayerConfigured && config.checkinContract && config.forwarderContract && userAddress,
  );

  return Object.freeze({
    accepted: true,
    reason: readyToBroadcast ? 'queued_for_relayer' : 'accepted_without_broadcast',
    broadcast: false,
    intent: Object.freeze({
      kind: kind === 'soulbound-badge' ? 'soulbound-badge' : 'check-in',
      method,
      pattern: 'ERC-2771',
      contract: 'CoinEasyInkCheckin',
      userId,
      userAddress: userAddress || null,
      dateKey: dateKey || null,
      badgeId: badgeId || null,
      chainId: config.chainId,
      soulbound: kind === 'soulbound-badge',
      awardsOnChainValue: false,
    }),
    config: publicInkStatus(config),
  });
}

export function publicInkStatus(config = resolveInkRelayerConfig()) {
  return Object.freeze({
    enabled: config.enabled,
    chainId: config.chainId,
    sepoliaReady: config.chainId === INK_SEPOLIA_CHAIN_ID,
    relayerConfigured: config.relayerConfigured,
    contractsConfigured: Boolean(config.checkinContract && config.forwarderContract),
    pattern: config.pattern,
    contractName: config.contractName,
    checkInMethod: config.checkInMethod,
    knowledgeRewardsOnChain: false,
  });
}
