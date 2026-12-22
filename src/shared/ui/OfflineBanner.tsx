import { useEffect, useState } from 'react';
import { useOfflineQueuePort, type ConnectivitySnapshot } from '../config/ports';
import { useTranslation } from '../i18n';
import { Icon } from './Icon';

export function OfflineBanner() {
  const offlineQueue = useOfflineQueuePort();
  const { t } = useTranslation();
  const [snapshot, setSnapshot] = useState<ConnectivitySnapshot>(() => offlineQueue.getSnapshot());

  useEffect(() => {
    setSnapshot(offlineQueue.getSnapshot());
    return offlineQueue.subscribe((nextSnapshot) => {
      setSnapshot(nextSnapshot);
    });
  }, [offlineQueue]);

  const shouldShow =
    !snapshot.isOnline || snapshot.pendingCount > 0 || !snapshot.storageAvailable;

  if (!shouldShow) {
    return null;
  }

  let messageKey: 'offline.bannerOffline' | 'offline.bannerPending' | 'offline.bannerStorageUnavailable' =
    'offline.bannerOffline';
  if (!snapshot.storageAvailable) {
    messageKey = 'offline.bannerStorageUnavailable';
  } else if (snapshot.isOnline && snapshot.pendingCount > 0) {
    messageKey = 'offline.bannerPending';
  }

  return (
    <div className="share-offline-banner" role="status" aria-live="polite">
      <div className="share-offline-banner__inner">
        <span className="share-offline-banner__icon" aria-hidden="true">
          <Icon name={snapshot.isOnline ? 'info' : 'warning'} size="sm" />
        </span>
        <p className="share-offline-banner__text">
          {t(messageKey, { count: snapshot.pendingCount })}
        </p>
        {snapshot.isOnline && snapshot.pendingCount > 0 ? (
          <button
            type="button"
            className="share-offline-banner__sync"
            disabled={snapshot.isSyncing}
            onClick={() => {
              void offlineQueue.flush();
            }}
          >
            <Icon name="refresh" size="sm" />
            <span>{snapshot.isSyncing ? t('offline.syncing') : t('offline.syncNow')}</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
