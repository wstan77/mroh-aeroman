import type { ControlPackage } from './broadcast';

export * from './broadcast';

export type BroadcastUnsubscribe = () => void;

export type BroadcastSubscribe = (pack: ControlPackage) => void;
