import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { NHL_PLAYERS, RARITY_META, getPlayerById } from './data/nhlCatalog';
import {
  AppTab,
  CollectedCard,
  LeaderboardEntry,
  PackDefinition,
  PackId,
  PaymentMethod,
  PayoutMethod,
  PlatformTrade,
  RarityTier,
  SavedPaymentMethods,
  TradeCardSnapshot,
  UserProfile,
  WalletTransaction,
} from './types/hockey';
import { soundFx } from './utils/soundFx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthGate } from './components/AuthGate';
import { TopNav } from './components/TopNav';
import { PackShop } from './components/PackShop';
import { RipTable } from './components/RipTable';
import { BinderView } from './components/BinderView';
import { TradeHubView } from './components/TradeHubView';
import { LeaderboardView } from './components/LeaderboardView';
import { PackCheckoutModal } from './components/PackCheckoutModal';
import { WalletModal } from './components/WalletModal';
import { ProfileModal } from './components/ProfileModal';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function sanitizeSavedMethods(saved: SavedPaymentMethods): SavedPaymentMethods {
  const clean: SavedPaymentMethods = {};
  if (saved.paypal && saved.paypal.trim()) clean.paypal = saved.paypal.trim().slice(0, 120);
  if (saved.venmo && saved.venmo.trim()) clean.venmo = saved.venmo.trim().slice(0, 120);
  if (saved.apple_pay && saved.apple_pay.trim()) {
    clean.apple_pay = saved.apple_pay.trim().slice(0, 120);
  }
  if (saved.google_pay && saved.google_pay.trim()) {
    clean.google_pay = saved.google_pay.trim().slice(0, 120);
  }
  if (saved.defaultPayment) clean.defaultPayment = saved.defaultPayment;
  if (saved.defaultPayout) clean.defaultPayout = saved.defaultPayout;
  return clean;
}

function cardToFirestorePayload(
  card: CollectedCard,
  ownerId: string,
  extra?: { fromTradeId?: string }
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    instanceId: card.instanceId,
    ownerId,
    playerId: card.playerId,
    seasonYear: card.seasonYear,
    rarity: card.rarity,
    pulledAt: card.pulledAt,
    packType: card.packType,
    value: card.value,
    locked: Boolean(card.locked),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (typeof card.serialNumber === 'number') payload.serialNumber = card.serialNumber;
  if (typeof card.serialMax === 'number') payload.serialMax = card.serialMax;
  if (extra?.fromTradeId) payload.fromTradeId = extra.fromTradeId;
  return payload;
}

function cardToTradeSnapshot(card: CollectedCard): TradeCardSnapshot {
  const snap: TradeCardSnapshot = {
    instanceId: card.instanceId,
    playerId: card.playerId,
    seasonYear: card.seasonYear,
    rarity: card.rarity,
    pulledAt: card.pulledAt,
    packType: card.packType,
    value: card.value,
  };
  if (typeof card.serialNumber === 'number') snap.serialNumber = card.serialNumber;
  if (typeof card.serialMax === 'number') snap.serialMax = card.serialMax;
  return snap;
}

function txToFirestorePayload(
  tx: WalletTransaction,
  ownerId: string
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    id: tx.id,
    ownerId,
    type: tx.type,
    method: tx.method,
    amount: Math.max(1, Math.round(tx.amount)),
    description: tx.description.slice(0, 140),
    timestamp: tx.timestamp,
    createdAt: serverTimestamp(),
  };
  if (tx.recipient && tx.recipient.trim()) {
    payload.recipient = tx.recipient.trim().slice(0, 120);
  }
  return payload;
}

function BlueLineApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cards, setCards] = useState<CollectedCard[]>([]);
  const [cardsLoaded, setCardsLoaded] = useState(false);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [trades, setTrades] = useState<PlatformTrade[]>([]);

  const [activeTab, setActiveTab] = useState<AppTab>('shop');
  const [toast, setToast] = useState<string | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    pack: PackDefinition;
    ripImmediately: boolean;
  } | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Track Firebase Auth session
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setProfile(null);
        setCards([]);
        setCardsLoaded(false);
        setTransactions([]);
        setLeaderboard([]);
        setTrades([]);
      }
    });
    return () => unsub();
  }, []);

  // Ensure Firestore profile doc exists and subscribe to user data, leaderboard, and trades
  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const uid = user.uid;
    const userRef = doc(db, 'users', uid);

    const ensureUserDocument = async () => {
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists() && !cancelled) {
          const fallbackName =
            user.displayName?.trim() ||
            user.email?.split('@')[0]?.trim() ||
            'Collector';
          const initialProfile: UserProfile = {
            uid,
            displayName: fallbackName.slice(0, 60),
            email: (user.email || 'collector@example.com').slice(0, 120),
            bankroll: 0,
            totalSpent: 0,
            rewardsEarned: 0,
            totalCashedOut: 0,
            stash: [],
            savedMethods: {},
            muted: false,
          };
          await setDoc(userRef, {
            ...initialProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    };

    ensureUserDocument();

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const nextProfile: UserProfile = {
          uid: String(data.uid || uid),
          displayName: String(data.displayName || 'Collector'),
          email: String(data.email || user.email || ''),
          bankroll: typeof data.bankroll === 'number' ? data.bankroll : 0,
          totalSpent: typeof data.totalSpent === 'number' ? data.totalSpent : 0,
          rewardsEarned: typeof data.rewardsEarned === 'number' ? data.rewardsEarned : 0,
          totalCashedOut: typeof data.totalCashedOut === 'number' ? data.totalCashedOut : 0,
          stash: Array.isArray(data.stash) ? (data.stash as PackId[]) : [],
          savedMethods: (data.savedMethods as SavedPaymentMethods) || {},
          muted: Boolean(data.muted),
        };
        soundFx.muted = nextProfile.muted;
        setProfile(nextProfile);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const cardsQuery = query(
      collection(db, 'users', uid, 'cards'),
      where('ownerId', '==', uid)
    );
    const unsubCards = onSnapshot(
      cardsQuery,
      (snap) => {
        const nextCards: CollectedCard[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              instanceId: String(data.instanceId || d.id),
              playerId: String(data.playerId),
              seasonYear: String(data.seasonYear),
              rarity: data.rarity as RarityTier,
              serialNumber:
                typeof data.serialNumber === 'number' ? data.serialNumber : undefined,
              serialMax: typeof data.serialMax === 'number' ? data.serialMax : undefined,
              pulledAt: typeof data.pulledAt === 'number' ? data.pulledAt : Date.now(),
              packType: data.packType as PackId,
              value: typeof data.value === 'number' ? data.value : 10,
              locked: Boolean(data.locked),
              tradeId: typeof data.tradeId === 'string' ? data.tradeId : undefined,
              fromTradeId: typeof data.fromTradeId === 'string' ? data.fromTradeId : undefined,
            };
          })
          .sort((a, b) => b.pulledAt - a.pulledAt);
        setCards(nextCards);
        setCardsLoaded(true);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/cards`)
    );

    const txQuery = query(
      collection(db, 'users', uid, 'transactions'),
      where('ownerId', '==', uid)
    );
    const unsubTx = onSnapshot(
      txQuery,
      (snap) => {
        const nextTx: WalletTransaction[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              ownerId: String(data.ownerId || uid),
              type: data.type as WalletTransaction['type'],
              method: data.method as PaymentMethod,
              amount: typeof data.amount === 'number' ? data.amount : 0,
              description: String(data.description || ''),
              recipient: typeof data.recipient === 'string' ? data.recipient : undefined,
              timestamp: typeof data.timestamp === 'number' ? data.timestamp : Date.now(),
            };
          })
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 60);
        setTransactions(nextTx);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/transactions`)
    );

    const unsubLeaderboard = onSnapshot(
      collection(db, 'leaderboard'),
      (snap) => {
        const entries: LeaderboardEntry[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            uid: String(data.uid || d.id),
            displayName: String(data.displayName || 'Collector'),
            collectionValue: typeof data.collectionValue === 'number' ? data.collectionValue : 0,
            totalCards: typeof data.totalCards === 'number' ? data.totalCards : 0,
            uniquePlayers: typeof data.uniquePlayers === 'number' ? data.uniquePlayers : 0,
            hitsCount: typeof data.hitsCount === 'number' ? data.hitsCount : 0,
            bestCardSummary: String(data.bestCardSummary || ''),
            bestCardValue: typeof data.bestCardValue === 'number' ? data.bestCardValue : 0,
          };
        });
        setLeaderboard(entries);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'leaderboard')
    );

    const unsubTrades = onSnapshot(
      collection(db, 'trades'),
      (snap) => {
        const list: PlatformTrade[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id || d.id),
              creatorId: String(data.creatorId || ''),
              creatorName: String(data.creatorName || 'Collector'),
              offeredCard: data.offeredCard as TradeCardSnapshot,
              requestedPlayerId: String(data.requestedPlayerId || 'ANY'),
              requestedMinRarity: (data.requestedMinRarity as RarityTier) || 'Base',
              note: typeof data.note === 'string' ? data.note : undefined,
              status: (data.status as PlatformTrade['status']) || 'open',
              acceptedByUid:
                typeof data.acceptedByUid === 'string' ? data.acceptedByUid : undefined,
              acceptedByName:
                typeof data.acceptedByName === 'string' ? data.acceptedByName : undefined,
              receivedCard: (data.receivedCard as TradeCardSnapshot) || undefined,
              timestamp: typeof data.timestamp === 'number' ? data.timestamp : Date.now(),
            };
          })
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 80);
        setTrades(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'trades')
    );

    return () => {
      cancelled = true;
      unsubProfile();
      unsubCards();
      unsubTx();
      unsubLeaderboard();
      unsubTrades();
    };
  }, [user]);

  // Keep user's public /leaderboard/{uid} entry automatically synced with their picks
  useEffect(() => {
    if (!user || !profile || !cardsLoaded) return;

    const collectionValue = cards.reduce((sum, c) => sum + c.value, 0);
    const totalCards = cards.length;
    const uniquePlayers = new Set(cards.map((c) => c.playerId)).size;
    const hitsCount = cards.filter((c) => RARITY_META[c.rarity]?.isHit).length;
    const bestCard = [...cards].sort((a, b) => b.value - a.value)[0];
    const bestCardSummary = bestCard
      ? `${getPlayerById(bestCard.playerId).name} · ${bestCard.rarity}`.slice(0, 120)
      : '';
    const bestCardValue = bestCard ? bestCard.value : 0;

    const existing = leaderboard.find((e) => e.uid === user.uid);
    const changed =
      !existing ||
      existing.displayName !== profile.displayName ||
      existing.collectionValue !== collectionValue ||
      existing.totalCards !== totalCards ||
      existing.uniquePlayers !== uniquePlayers ||
      existing.hitsCount !== hitsCount ||
      existing.bestCardSummary !== bestCardSummary ||
      existing.bestCardValue !== bestCardValue;

    if (!changed) return;

    setDoc(doc(db, 'leaderboard', user.uid), {
      uid: user.uid,
      displayName: profile.displayName.slice(0, 60),
      collectionValue,
      totalCards,
      uniquePlayers,
      hitsCount,
      bestCardSummary,
      bestCardValue,
      updatedAt: serverTimestamp(),
    }).catch((err) => handleFirestoreError(err, OperationType.WRITE, `leaderboard/${user.uid}`));
  }, [user, profile, cards, cardsLoaded, leaderboard]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const uniqueOwnedCount = useMemo(() => {
    return new Set(cards.map((c) => c.playerId)).size;
  }, [cards]);

  const existingPlayerRarities = useMemo(() => {
    return new Set(cards.map((c) => `${c.playerId}::${c.rarity}`));
  }, [cards]);

  const handleStartCheckout = (pack: PackDefinition, ripImmediately: boolean) => {
    setCheckoutTarget({ pack, ripImmediately });
  };

  const handleCompletePurchase = useCallback(
    async (
      pack: PackDefinition,
      method: PaymentMethod,
      ripImmediately: boolean,
      accountLabel?: string,
      saveToProfile?: boolean
    ) => {
      if (!user || !profile) return;
      if (method === 'wallet' && profile.bankroll < pack.price) return;
      if (profile.stash.length >= 50) {
        setToast('Pack queue reached 50-pack limit. Rip queued packs first.');
        setCheckoutTarget(null);
        return;
      }

      soundFx.playPackBuy();
      const prevTotalSpent = profile.totalSpent;
      const newTotalSpent = prevTotalSpent + pack.price;
      const unlockedMilestones =
        Math.floor(newTotalSpent / 20) - Math.floor(prevTotalSpent / 20);
      const rewardBonus = unlockedMilestones * 5;

      const nextBankroll =
        (method === 'wallet' ? profile.bankroll - pack.price : profile.bankroll) +
        rewardBonus;
      const nextStash: PackId[] = ripImmediately
        ? [pack.id, ...profile.stash]
        : [...profile.stash, pack.id];

      const nextSaved = { ...profile.savedMethods };
      if (saveToProfile && accountLabel && (method === 'paypal' || method === 'venmo')) {
        nextSaved[method] = accountLabel.trim().slice(0, 120);
        nextSaved.defaultPayment = method;
      }

      const now = Date.now();
      const purchaseTx: WalletTransaction = {
        id: makeId('tx'),
        ownerId: user.uid,
        type: 'purchase',
        method,
        amount: pack.price,
        description: `Purchased ${pack.name}`,
        recipient: accountLabel,
        timestamp: now,
      };

      const batch = writeBatch(db);
      batch.update(doc(db, 'users', user.uid), {
        bankroll: nextBankroll,
        totalSpent: newTotalSpent,
        rewardsEarned: profile.rewardsEarned + rewardBonus,
        stash: nextStash,
        savedMethods: sanitizeSavedMethods(nextSaved),
        updatedAt: serverTimestamp(),
      });
      batch.set(
        doc(db, 'users', user.uid, 'transactions', purchaseTx.id),
        txToFirestorePayload(purchaseTx, user.uid)
      );

      if (rewardBonus > 0) {
        const rewardTx: WalletTransaction = {
          id: makeId('rew'),
          ownerId: user.uid,
          type: 'reward',
          method: 'wallet',
          amount: rewardBonus,
          description: `$20 Spend Reward (+$${rewardBonus} bonus, no strings attached)`,
          timestamp: now + 1,
        };
        batch.set(
          doc(db, 'users', user.uid, 'transactions', rewardTx.id),
          txToFirestorePayload(rewardTx, user.uid)
        );
      }

      try {
        await batch.commit();
        setCheckoutTarget(null);
        if (ripImmediately) {
          setActiveTab('rip');
          if (rewardBonus > 0) {
            setToast(`+$${rewardBonus} spend reward credited to your wallet!`);
          }
        } else {
          setToast(
            rewardBonus > 0
              ? `${pack.name} queued + $${rewardBonus} spend reward added to wallet!`
              : `${pack.name} purchased and added to your Rip Table queue.`
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    },
    [user, profile]
  );

  const handleCommitPackRip = useCallback(
    async (packIndex: number, pulled: CollectedCard[]) => {
      if (!user || !profile) return;
      const nextStash = [...profile.stash];
      if (packIndex >= 0 && packIndex < nextStash.length) {
        nextStash.splice(packIndex, 1);
      }

      const batch = writeBatch(db);
      batch.update(doc(db, 'users', user.uid), {
        stash: nextStash,
        updatedAt: serverTimestamp(),
      });
      pulled.forEach((card) => {
        batch.set(
          doc(db, 'users', user.uid, 'cards', card.instanceId),
          cardToFirestorePayload(card, user.uid)
        );
      });

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/cards`);
      }
    },
    [user, profile]
  );

  const handleSellCards = useCallback(
    async (instanceIds: string[]) => {
      if (!user || !profile) return;
      const idSet = new Set(instanceIds);
      const sellable = cards.filter(
        (c) => idSet.has(c.instanceId) && !c.locked && !c.tradeId
      );
      const payout = sellable.reduce((sum, c) => sum + c.value, 0);
      if (payout <= 0 || sellable.length === 0) return;

      soundFx.playCoinChime();
      const label =
        sellable.length === 1
          ? `Sold ${getPlayerById(sellable[0].playerId).name} (${sellable[0].rarity})`
          : `Sold ${sellable.length} NHL cards`;

      const tx: WalletTransaction = {
        id: makeId('tx'),
        ownerId: user.uid,
        type: 'sale',
        method: 'wallet',
        amount: payout,
        description: label,
        timestamp: Date.now(),
      };

      const batch = writeBatch(db);
      batch.update(doc(db, 'users', user.uid), {
        bankroll: profile.bankroll + payout,
        updatedAt: serverTimestamp(),
      });
      sellable.forEach((c) => {
        batch.delete(doc(db, 'users', user.uid, 'cards', c.instanceId));
      });
      batch.set(
        doc(db, 'users', user.uid, 'transactions', tx.id),
        txToFirestorePayload(tx, user.uid)
      );

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/cards`);
      }
    },
    [user, profile, cards]
  );

  const handleCashOut = useCallback(
    async (
      amount: number,
      method: PayoutMethod,
      recipient: string,
      saveToProfile: boolean
    ) => {
      if (!user || !profile) return;
      if (amount <= 0 || amount > profile.bankroll) return;

      soundFx.playCoinChime();
      const nextSaved = { ...profile.savedMethods };
      if (saveToProfile && recipient.trim()) {
        nextSaved[method] = recipient.trim().slice(0, 120);
        nextSaved.defaultPayout = method;
      }

      const tx: WalletTransaction = {
        id: makeId('tx'),
        ownerId: user.uid,
        type: 'cashout',
        method,
        amount,
        description: 'Cash-out payout',
        recipient,
        timestamp: Date.now(),
      };

      const batch = writeBatch(db);
      batch.update(doc(db, 'users', user.uid), {
        bankroll: profile.bankroll - amount,
        totalCashedOut: profile.totalCashedOut + amount,
        savedMethods: sanitizeSavedMethods(nextSaved),
        updatedAt: serverTimestamp(),
      });
      batch.set(
        doc(db, 'users', user.uid, 'transactions', tx.id),
        txToFirestorePayload(tx, user.uid)
      );

      try {
        await batch.commit();
        setToast(`Cashed out $${amount.toLocaleString()} to ${recipient}.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    },
    [user, profile]
  );

  const handleDeposit = useCallback(
    async (
      amount: number,
      method: PayoutMethod,
      account: string,
      saveToProfile: boolean
    ) => {
      if (!user || !profile || amount <= 0) return;

      soundFx.playCoinChime();
      const nextSaved = { ...profile.savedMethods };
      if (saveToProfile && account.trim()) {
        nextSaved[method] = account.trim().slice(0, 120);
        nextSaved.defaultPayment = method;
      }

      const tx: WalletTransaction = {
        id: makeId('tx'),
        ownerId: user.uid,
        type: 'deposit',
        method,
        amount,
        description: 'Wallet deposit',
        recipient: account,
        timestamp: Date.now(),
      };

      const batch = writeBatch(db);
      batch.update(doc(db, 'users', user.uid), {
        bankroll: profile.bankroll + amount,
        savedMethods: sanitizeSavedMethods(nextSaved),
        updatedAt: serverTimestamp(),
      });
      batch.set(
        doc(db, 'users', user.uid, 'transactions', tx.id),
        txToFirestorePayload(tx, user.uid)
      );

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      }
    },
    [user, profile]
  );

  const handleToggleLock = useCallback(
    async (instanceId: string) => {
      if (!user) return;
      const target = cards.find((c) => c.instanceId === instanceId);
      if (!target || target.tradeId) return;

      try {
        await updateDoc(doc(db, 'users', user.uid, 'cards', instanceId), {
          locked: !target.locked,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/cards/${instanceId}`
        );
      }
    },
    [user, cards]
  );

  const handleTradeUp = useCallback(
    async (consumedIds: string[], forgedCard: CollectedCard) => {
      if (!user) return;
      const idSet = new Set(consumedIds);
      const consumed = cards.filter(
        (c) => idSet.has(c.instanceId) && !c.locked && !c.tradeId
      );
      if (consumed.length !== 5) return;

      const batch = writeBatch(db);
      consumed.forEach((c) => {
        batch.delete(doc(db, 'users', user.uid, 'cards', c.instanceId));
      });
      batch.set(
        doc(db, 'users', user.uid, 'cards', forgedCard.instanceId),
        cardToFirestorePayload(forgedCard, user.uid)
      );

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/cards`);
      }
    },
    [user, cards]
  );

  const handleCreateTrade = useCallback(
    async (
      offeredCard: CollectedCard,
      requestedPlayerId: string,
      requestedMinRarity: RarityTier,
      note?: string
    ) => {
      if (!user || !profile) return;
      if (offeredCard.locked || offeredCard.tradeId) {
        throw new Error('Unlock or unlist this card before posting a trade.');
      }

      const tradeId = makeId('trd');
      const tradePayload: Record<string, unknown> = {
        id: tradeId,
        creatorId: user.uid,
        creatorName: profile.displayName.slice(0, 60),
        offeredCard: cardToTradeSnapshot(offeredCard),
        requestedPlayerId,
        requestedMinRarity,
        status: 'open',
        timestamp: Date.now(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (note && note.trim()) {
        tradePayload.note = note.trim().slice(0, 120);
      }

      const batch = writeBatch(db);
      batch.set(doc(db, 'trades', tradeId), tradePayload);
      batch.update(doc(db, 'users', user.uid, 'cards', offeredCard.instanceId), {
        tradeId,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        soundFx.playPackBuy();
        setToast('Card listed on the Trading Block.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `trades/${tradeId}`);
      }
    },
    [user, profile]
  );

  const handleCancelTrade = useCallback(
    async (trade: PlatformTrade) => {
      if (!user || trade.creatorId !== user.uid || trade.status !== 'open') return;

      const batch = writeBatch(db);
      batch.update(doc(db, 'trades', trade.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'users', user.uid, 'cards', trade.offeredCard.instanceId), {
        tradeId: deleteField(),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        setToast('Trade offer cancelled and card returned to your Binder.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `trades/${trade.id}`);
      }
    },
    [user]
  );

  const handleAcceptTrade = useCallback(
    async (trade: PlatformTrade, myCard: CollectedCard) => {
      if (!user || !profile) return;
      if (trade.status !== 'open' || trade.creatorId === user.uid) return;
      if (myCard.locked || myCard.tradeId) {
        throw new Error('Selected card is locked or already in another trade.');
      }

      const mySnap = cardToTradeSnapshot(myCard);
      const newCardIdForMe = makeId('swp');
      const newCardIdForCreator = makeId('swp');
      const now = Date.now();

      const cardForMe: CollectedCard = {
        ...trade.offeredCard,
        instanceId: newCardIdForMe,
        pulledAt: now,
        locked: false,
      };

      const cardForCreator: CollectedCard = {
        ...mySnap,
        instanceId: newCardIdForCreator,
        pulledAt: now,
        locked: false,
      };

      const batch = writeBatch(db);
      batch.update(doc(db, 'trades', trade.id), {
        status: 'completed',
        acceptedByUid: user.uid,
        acceptedByName: profile.displayName.slice(0, 60),
        receivedCard: mySnap,
        updatedAt: serverTimestamp(),
      });
      batch.delete(
        doc(db, 'users', trade.creatorId, 'cards', trade.offeredCard.instanceId)
      );
      batch.set(
        doc(db, 'users', user.uid, 'cards', newCardIdForMe),
        cardToFirestorePayload(cardForMe, user.uid, { fromTradeId: trade.id })
      );
      batch.delete(doc(db, 'users', user.uid, 'cards', myCard.instanceId));
      batch.set(
        doc(db, 'users', trade.creatorId, 'cards', newCardIdForCreator),
        cardToFirestorePayload(cardForCreator, trade.creatorId, {
          fromTradeId: trade.id,
        })
      );

      try {
        await batch.commit();
        soundFx.playCardFlip(trade.offeredCard.rarity);
        setToast(
          `Trade complete! ${getPlayerById(trade.offeredCard.playerId).name} added to your Binder.`
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `trades/${trade.id}`);
      }
    },
    [user, profile]
  );

  const handleSaveProfile = useCallback(
    async (displayName: string, savedMethods: SavedPaymentMethods) => {
      if (!user) return;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: displayName.trim().slice(0, 60),
          savedMethods: sanitizeSavedMethods(savedMethods),
          updatedAt: serverTimestamp(),
        });
        setToast('Profile and saved payment/withdrawal options updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user]
  );

  const handleToggleMute = useCallback(async () => {
    if (!user || !profile) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        muted: !profile.muted,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  }, [user, profile]);

  const handleSignOut = useCallback(async () => {
    setProfileOpen(false);
    setWalletOpen(false);
    await signOut(auth);
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300 text-sm">
        <div className="text-center space-y-2">
          <div className="font-display text-3xl font-bold text-white">Blue Line</div>
          <p className="text-xs text-slate-400">Checking collector session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300 text-sm">
        <div className="text-center space-y-2">
          <div className="font-display text-3xl font-bold text-white">Blue Line</div>
          <p className="text-xs text-slate-400">Loading your collector vault...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative">
      {/* Subtle Rink Center-Ice Visual Backdrop */}
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-25"
        aria-hidden="true"
      >
        <div className="absolute top-[22%] left-1/2 -translate-x-1/2 w-[620px] h-[620px] rounded-full border border-sky-400/20" />
        <div className="absolute top-[22%] left-0 right-0 h-px bg-sky-500/20" />
        <div className="absolute top-[78%] left-0 right-0 h-px bg-rose-500/15" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <TopNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenWallet={() => setWalletOpen(true)}
          onOpenProfile={() => setProfileOpen(true)}
          userLabel={profile.displayName}
          bankroll={profile.bankroll}
          stashCount={profile.stash.length}
          uniqueOwned={uniqueOwnedCount}
          totalRoster={NHL_PLAYERS.length}
          muted={profile.muted}
          onToggleMute={handleToggleMute}
        />

        <div className="flex-1">
          {activeTab === 'shop' && (
            <PackShop
              bankroll={profile.bankroll}
              stashCount={profile.stash.length}
              totalCashedOut={profile.totalCashedOut}
              totalSpent={profile.totalSpent}
              rewardsEarned={profile.rewardsEarned}
              onStartCheckout={handleStartCheckout}
              onOpenWallet={() => setWalletOpen(true)}
              onOpenProfile={() => setProfileOpen(true)}
              onGoToRipTable={() => setActiveTab('rip')}
            />
          )}

          {activeTab === 'rip' && (
            <RipTable
              stash={profile.stash}
              existingPlayerRarities={existingPlayerRarities}
              onCommitPackRip={handleCommitPackRip}
              onSellCards={handleSellCards}
              onGoToShop={() => setActiveTab('shop')}
              onGoToBinder={() => setActiveTab('binder')}
            />
          )}

          {activeTab === 'binder' && (
            <BinderView
              cards={cards}
              onSellCards={handleSellCards}
              onToggleLock={handleToggleLock}
              onGoToShop={() => setActiveTab('shop')}
            />
          )}

          {activeTab === 'trade' && (
            <TradeHubView
              currentUid={user.uid}
              cards={cards}
              trades={trades}
              onCreateTrade={handleCreateTrade}
              onCancelTrade={handleCancelTrade}
              onAcceptTrade={handleAcceptTrade}
              onTradeUp={handleTradeUp}
              onGoToShop={() => setActiveTab('shop')}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardView
              entries={leaderboard}
              currentUid={user.uid}
              onGoToShop={() => setActiveTab('shop')}
            />
          )}
        </div>
      </div>

      <PackCheckoutModal
        pack={checkoutTarget?.pack ?? null}
        ripImmediately={checkoutTarget?.ripImmediately ?? true}
        bankroll={profile.bankroll}
        totalSpent={profile.totalSpent}
        savedMethods={profile.savedMethods}
        onClose={() => setCheckoutTarget(null)}
        onCompletePurchase={handleCompletePurchase}
      />

      <WalletModal
        open={walletOpen}
        bankroll={profile.bankroll}
        transactions={transactions}
        savedMethods={profile.savedMethods}
        onClose={() => setWalletOpen(false)}
        onCashOut={handleCashOut}
        onDeposit={handleDeposit}
      />

      <ProfileModal
        open={profileOpen}
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onSaveProfile={handleSaveProfile}
        onSignOut={handleSignOut}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#162133] border border-sky-500/40 text-xs font-medium text-slate-100 shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BlueLineApp />
    </ErrorBoundary>
  );
}
